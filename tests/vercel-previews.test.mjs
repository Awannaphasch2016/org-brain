// Vercel previews and production (iteration 3, PR-8; owner's decisions Q-4,
// Q-5, Q-6): the Vercel project is created when the build is about to start,
// cards link the preview of the commit being decided, and production deploys
// only on the release gate's Approve. All against a fake Vercel API.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";
import {
  IGNORE_COMMAND,
  deployProduction,
  ensureVercelProject,
  findDeployment,
  hostsUatOnVercel,
  previewFinder,
  projectLocation,
  vercelClient,
  vercelConfig,
  vercelOnApproval,
  vercelProjectName,
} from "../lib/vercel-previews.mjs";

const HEAD = "8135f3824190950c9c9ea2029fea3f2466e77516";
const MERGE = "b62a8858bcfa244cef0c7f01cd3651fd5391df14";
const ENV = { GITHUB_REPOSITORY: "o/r" };

function fakeVercel({ projects = {}, deployments = [] } = {}) {
  const calls = [];
  const vercel = async (method, path, body) => {
    calls.push({ method, path, body });
    const project = path.match(/^\/v9\/projects\/([^/?]+)$/);
    if (method === "GET" && project) {
      const found = projects[decodeURIComponent(project[1])];
      if (!found) {
        const error = new Error("not found");
        error.status = 404;
        throw error;
      }
      return found;
    }
    if (method === "POST" && path === "/v11/projects") {
      projects[body.name] = { id: `prj_${body.name}`, name: body.name };
      return projects[body.name];
    }
    if (method === "GET" && path.startsWith("/v6/deployments")) return { deployments };
    if (method === "POST" && path === "/v13/deployments") return { id: "dpl_1", url: "iso-demo-abc123.vercel.app" };
    return { ok: true };
  };
  return { calls, vercel, projects };
}

test("nothing runs without the platform's Vercel token", () => {
  assert.equal(vercelConfig({}), null);
  assert.deepEqual(vercelConfig({ FACTORY_VERCEL_TOKEN: " t ", FACTORY_VERCEL_TEAM_ID: "team_1" }), { token: "t", teamId: "team_1" });
  assert.equal(vercelProjectName("Task_Tracker-1506"), "iso-task-tracker-1506");
  assert.deepEqual(projectLocation("demo", ENV), { repo: "o/r", rootDirectory: "projects/demo" });
});

test("the client sends the token and team, and reports Vercel's error", async () => {
  const seen = [];
  const vercel = vercelClient({ token: "tok", teamId: "team_1", fetchImpl: async (url, init) => {
    seen.push({ url, init });
    return url.includes("/missing") ? { ok: false, status: 404, text: async () => JSON.stringify({ error: { code: "not_found", message: "Project not found" } }) } : { ok: true, status: 200, text: async () => "{\"id\":\"x\"}" };
  } });
  assert.deepEqual(await vercel("GET", "/v9/projects/iso-demo"), { id: "x" });
  assert.equal(seen[0].url, "https://api.vercel.com/v9/projects/iso-demo?teamId=team_1");
  assert.equal(seen[0].init.headers.authorization, "Bearer tok");
  await assert.rejects(vercel("GET", "/v9/projects/missing"), (error) => error.status === 404 && /not_found Project not found/.test(error.message) && !/tok/.test(error.message));
});

test("the Vercel project is created once, linked to the project's folder, with the production guard", async () => {
  const { calls, vercel } = fakeVercel();
  const stored = [];
  const first = await ensureVercelProject(vercel, { projectId: "demo", location: projectLocation("demo", ENV), database: async (setVariables) => { await setVariables([{ key: "DATABASE_URL" }]); stored.push("set"); return { summary: "A Neon database was created." }; } });
  assert.equal(first.created, true);
  assert.deepEqual(first.database, { status: "connected", summary: "A Neon database was created.", created: false });
  const create = calls.find((call) => call.path === "/v11/projects");
  assert.deepEqual(create.body, { name: "iso-demo", gitRepository: { type: "github", repo: "o/r" }, rootDirectory: "projects/demo", commandForIgnoringBuildStep: IGNORE_COMMAND });
  const variables = calls.find((call) => call.path.startsWith("/v10/projects/prj_iso-demo/env"));
  assert.equal(variables.path, "/v10/projects/prj_iso-demo/env?upsert=true");
  assert.deepEqual(variables.body, [{ key: "DATABASE_URL" }]);
  const failed = await ensureVercelProject(vercel, { projectId: "demo", location: projectLocation("demo", ENV), database: async () => { throw new Error("Neon POST /projects failed: 422"); } });
  assert.deepEqual(failed.database, { status: "failed", summary: "Neon POST /projects failed: 422" }, "an existing project retries the database step, and a failure is reported");
  const again = await ensureVercelProject(vercel, { projectId: "demo", location: projectLocation("demo", ENV) });
  assert.equal(again.created, false);
  assert.equal(calls.filter((call) => call.path === "/v11/projects").length, 1);
});

// CD-067: the previews of every project open without a Vercel sign-in.
test("previews open without a Vercel sign-in: a new project is made public, a protected one is repaired, a failure is reported", async () => {
  const { calls, vercel, projects } = fakeVercel();
  const first = await ensureVercelProject(vercel, { projectId: "demo", location: projectLocation("demo", ENV) });
  assert.deepEqual(first.access, { status: "made-public" });
  const patches = calls.filter((call) => call.method === "PATCH");
  assert.deepEqual(patches, [{ method: "PATCH", path: "/v9/projects/prj_iso-demo", body: { ssoProtection: null, passwordProtection: null } }]);
  projects["iso-demo"].ssoProtection = null;
  projects["iso-demo"].passwordProtection = null;
  const open = await ensureVercelProject(vercel, { projectId: "demo", location: projectLocation("demo", ENV) });
  assert.deepEqual(open.access, { status: "public" });
  assert.equal(calls.filter((call) => call.method === "PATCH").length, 1, "a public project is left alone");
  projects["iso-demo"].ssoProtection = { deploymentType: "all_except_custom_domains" };
  const repaired = await ensureVercelProject(vercel, { projectId: "demo", location: projectLocation("demo", ENV) });
  assert.deepEqual(repaired.access, { status: "made-public" }, "a project made before this, still protected, is switched off");
  const refusing = async (method, path, body) => {
    if (method === "PATCH") { const error = new Error("Vercel PATCH /v9/projects/prj_iso-demo failed: 403 forbidden"); error.status = 403; throw error; }
    return vercel(method, path, body);
  };
  const failed = await ensureVercelProject(refusing, { projectId: "demo", location: projectLocation("demo", ENV) });
  assert.deepEqual(failed.access, { status: "failed", summary: "Vercel PATCH /v9/projects/prj_iso-demo failed: 403 forbidden" });
  assert.equal(failed.created, false, "the project itself is still found");
});

function ignoreExit(env) {
  // The guard's production branch, run in a real shell. Previews reach the
  // git diff, which needs a repository; production never does.
  try {
    execFileSync("sh", ["-c", IGNORE_COMMAND], { env: { PATH: process.env.PATH, ...env }, stdio: "ignore" });
    return 0;
  } catch (error) {
    return error.status;
  }
}

test("the ignored-build step lets only the approved commit build production", () => {
  assert.equal(ignoreExit({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_SHA: MERGE, ISO_RELEASED_SHA: MERGE }), 1, "the approved commit builds");
  assert.equal(ignoreExit({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_SHA: HEAD, ISO_RELEASED_SHA: MERGE }), 0, "another commit on main is skipped");
  assert.equal(ignoreExit({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_SHA: HEAD }), 0, "nothing released yet: skipped");
});

test("the card links the ready preview of the commit being decided, or says why there is none", async () => {
  const ready = fakeVercel({ deployments: [{ uid: "d1", url: "iso-demo-git-impl.vercel.app", readyState: "READY", meta: { githubCommitSha: HEAD } }] });
  const find = previewFinder({ vercel: ready.vercel });
  assert.deepEqual(await find({ projectId: "demo", stage: "uat", pr: 191, headSha: HEAD }), { url: "https://iso-demo-git-impl.vercel.app", label: "Open the preview" });
  assert.equal(await find({ projectId: "demo", stage: "srs", pr: 9, headSha: HEAD }), null, "documents have no preview");
  const building = previewFinder({ vercel: fakeVercel({ deployments: [{ uid: "d1", url: "x.vercel.app", readyState: "BUILDING", meta: { githubCommitSha: HEAD } }] }).vercel });
  assert.match((await building({ projectId: "demo", stage: "implementation", pr: 1, headSha: HEAD })).note, /still building/);
  const none = previewFinder({ vercel: fakeVercel().vercel });
  assert.match((await none({ projectId: "demo", stage: "testing", pr: 1, headSha: HEAD })).note, /not built yet/);
  const broken = previewFinder({ vercel: async () => { throw new Error("down"); }, log: () => undefined });
  assert.equal(await broken({ projectId: "demo", stage: "uat", pr: 1, headSha: HEAD }), null);

  const posts = [];
  const card = renderGateCard({ projectId: "demo", stage: "uat", repo: "o/r", pr: 191, headSha: HEAD });
  await deliverPhaseOutput({ cards: [card], post: async (payload) => posts.push(payload), review: null, findPreview: find });
  assert.match(posts[0].blocks.find((block) => block.block_id === "gate:links").text.text, /<https:\/\/iso-demo-git-impl\.vercel\.app\|Open the preview>$/);
  const noted = [];
  await deliverPhaseOutput({ cards: [card], post: async (payload) => noted.push(payload), review: null, findPreview: none });
  assert.ok(noted[0].blocks.some((block) => block.type === "context" && /not built yet/.test(block.elements[0].text)));
});

test("a deployment is found by its commit", async () => {
  const { vercel, calls } = fakeVercel({ deployments: [{ uid: "a", url: "a.vercel.app", state: "ERROR", meta: { githubCommitSha: "x" } }, { uid: "b", url: "b.vercel.app", readyState: "READY", meta: { githubCommitSha: HEAD } }] });
  assert.deepEqual(await findDeployment(vercel, { projectId: "demo", sha: HEAD }), { url: "https://b.vercel.app", state: "READY", ready: true, failed: false, canceled: false, id: "b" });
  assert.match(calls[0].path, /^\/v6\/deployments\?projectId=iso-demo&limit=50$/);
});

// Issue #435: Vercel's ignored-build step skipped two Build commits that
// changed nothing in the project (CANCELED), and their cards said "the
// Vercel build failed for this commit".
test("a commit Vercel did not build is not called a failed build; the branch's newest preview stands in", async () => {
  const ref = { githubCommitRef: "impl/demo/1" };
  const skipped = { uid: "s", url: "s.vercel.app", readyState: "CANCELED", meta: { githubCommitSha: HEAD, ...ref } };
  const other = { uid: "o", url: "o.vercel.app", readyState: "READY", meta: { githubCommitSha: "c".repeat(40), githubCommitRef: "impl/other/1" } };
  const older = { uid: "p", url: "p.vercel.app", readyState: "READY", meta: { githubCommitSha: "614f5ad".padEnd(40, "0"), ...ref } };
  const earlierSkip = { uid: "e", url: "e.vercel.app", readyState: "CANCELED", meta: { githubCommitSha: "d".repeat(40), ...ref } };
  const target = { projectId: "demo", stage: "implementation", pr: 25, headSha: HEAD };

  // Newest first, as Vercel lists them: another branch's and another skipped commit are passed over.
  const found = await previewFinder({ vercel: fakeVercel({ deployments: [skipped, other, earlierSkip, older] }).vercel })(target);
  assert.equal(found.url, "https://p.vercel.app");
  assert.equal(found.label, "Open the preview");
  assert.equal(found.note, "Preview: Vercel did not build this commit (it skips a commit that changes nothing in the project). The preview linked is the newest of this branch, built from commit `614f5ad`.");
  assert.doesNotMatch(found.note, /failed/);

  const brokenBefore = await previewFinder({ vercel: fakeVercel({ deployments: [skipped, { ...older, readyState: "ERROR" }] }).vercel })(target);
  assert.equal(brokenBefore.url, undefined);
  assert.match(brokenBefore.note, /did not build this commit .*, and the newest build of this branch, from commit `614f5ad`, failed\.$/);
  const alone = await previewFinder({ vercel: fakeVercel({ deployments: [skipped] }).vercel })(target);
  assert.match(alone.note, /, and no earlier build of this branch was found\.$/);
  // A build that failed is still called one.
  const failed = await previewFinder({ vercel: fakeVercel({ deployments: [{ ...skipped, readyState: "ERROR" }] }).vercel })(target);
  assert.deepEqual(failed, { note: "Preview: the Vercel build failed for this commit." });

  // The card gets both the link and the note that says which commit it shows.
  const posts = [];
  const card = renderGateCard({ projectId: "demo", stage: "implementation", repo: "o/r", pr: 25, headSha: HEAD });
  await deliverPhaseOutput({ cards: [card], post: async (payload) => posts.push(payload), review: null, findPreview: async () => found });
  assert.match(posts[0].blocks.find((block) => block.block_id === "gate:links").text.text, /<https:\/\/p\.vercel\.app\|Open the preview>/);
  assert.ok(posts[0].blocks.some((block) => block.type === "context" && /built from commit `614f5ad`/.test(block.elements[0].text)));
});

test("release Approve records the approved commit and deploys it to production", async () => {
  const { vercel, calls } = fakeVercel({ projects: { "iso-demo": { id: "prj_1", name: "iso-demo" } } });
  const result = await deployProduction(vercel, { projectId: "demo", location: projectLocation("demo", ENV), sha: MERGE });
  assert.deepEqual(calls[0], { method: "POST", path: "/v10/projects/iso-demo/env?upsert=true", body: { key: "ISO_RELEASED_SHA", value: MERGE, type: "plain", target: ["production"] } });
  assert.deepEqual(calls[1].body, { name: "iso-demo", project: "iso-demo", target: "production", gitSource: { type: "github", org: "o", repo: "r", ref: "main", sha: MERGE } });
  assert.equal(result.productionUrl, "https://iso-demo.vercel.app");
});

test("after Approve: the plan sets up the Vercel project when UAT is on Vercel; the release deploys production", async () => {
  const architecture = "## Technology decisions\n\n| Decision | Choice | Decided by |\n| --- | --- | --- |\n| UAT hosting | Vercel preview deployment | U0CFRUV378D 2026-11-30 |\n| Release hosting | Vercel production deployment | U0CFRUV378D 2026-11-30 |\n";
  const { vercel, calls } = fakeVercel();
  const reads = [];
  const onApproved = vercelOnApproval({ vercel, createClient: async () => ({}), readText: async (client, path, ref) => (reads.push({ path, ref }), architecture), env: ENV });
  assert.match(await onApproved({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE }), /^Vercel project iso-demo is set up for demo\./);
  assert.deepEqual(reads, [{ path: "projects/demo/docs/architecture.md", ref: MERGE }]);
  assert.equal(await onApproved({ decision: { stage: "srs", projectId: "demo" }, mergeCommit: MERGE }), null, "other gates do nothing");
  assert.match(await onApproved({ decision: { stage: "release", projectId: "demo" }, mergeCommit: MERGE }), /^Production deployment started for demo: https:\/\/iso-demo\.vercel\.app/);
  assert.ok(calls.some((call) => call.path === "/v13/deployments"));

  const elsewhere = vercelOnApproval({ vercel: fakeVercel().vercel, createClient: async () => ({}), readText: async () => architecture.replace("Vercel preview deployment", "Render"), env: ENV });
  assert.equal(await elsewhere({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE }), null, "UAT not on Vercel: nothing is created");
  const noProject = vercelOnApproval({ vercel: fakeVercel().vercel, createClient: async () => ({}), readText: async () => architecture, env: ENV });
  assert.match(await noProject({ decision: { stage: "release", projectId: "demo" }, mergeCommit: MERGE }), /has no Vercel project, so nothing was deployed/, "no Vercel project: no production deploy");
  // UAT on Vercel, release elsewhere: the release is never deployed to Vercel.
  const split = fakeVercel({ projects: { "iso-demo": { id: "prj_1", name: "iso-demo" } } });
  const releaseElsewhere = vercelOnApproval({ vercel: split.vercel, createClient: async () => ({}), readText: async () => architecture.replace("Vercel production deployment", "The customer's own servers"), env: ENV });
  assert.equal(await releaseElsewhere({ decision: { stage: "release", projectId: "demo" }, mergeCommit: MERGE }), null);
  assert.equal(split.calls.some((call) => call.path === "/v13/deployments"), false);
  assert.equal(hostsUatOnVercel("no table"), false);
});
