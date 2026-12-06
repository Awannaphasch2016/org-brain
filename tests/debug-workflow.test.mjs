// CD-037 (owner, 2026-12-04): the Debug workflow starts Implementation on its
// own, in a new project seeded from an existing project's state when its
// feature plan was approved. No earlier phase runs, and no approval is made up.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { debugRunNotice, parseDebugCommand, prepareDebugProject, startDebugRun } from "../lib/debug-workflow.mjs";
import { GithubClient } from "../lib/github.mjs";
import { routeFor } from "../lib/orchestrator.mjs";
import { loadApprovedDocument } from "../lib/project-files.mjs";
import { forgetProjectHomes, projectClient, seededProjectYaml } from "../lib/project-home.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { definitionOf, definitionYaml } from "../lib/workflows.mjs";
import { IDENTITY } from "./gate-harness.mjs";

const ENV = { GITHUB_PROJECTS_OWNER: "Karant-ai", GITHUB_PROJECTS_INSTALLATION_ID: "189125793", GITHUB_APP_ID: "1", GITHUB_APP_PRIVATE_KEY: "key" };
const USER = "U0CFRUV378D";
const TOR_MERGE = "b".repeat(40);
const PLAN_MERGE = "c".repeat(40);
const SEED = "d".repeat(40);
const mint = async () => ({ token: "projects-token", botLogin: IDENTITY.botLogin });
const quick = { env: ENV, mint, sleep: async () => undefined };

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}
function blobSha(content) {
  const bytes = Buffer.from(content);
  return createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
}
function http(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, statusText: "x", async text() { return JSON.stringify(body); } };
}

const TOR = "# Terms of reference for demo\n";
const PLAN = "# Feature issues for demo\n";
function baseline(mergeCommit, text) {
  return ["  baseline:", `    mergeCommit: ${mergeCommit}`, `    approvedBy: ${USER}`, "    approvedAt: 2026-12-01T00:00:00.000Z", `    sha256: ${sha256(text)}`];
}
function sourceYaml({ planned = true, later = false } = {}) {
  return [
    "id: demo",
    "title: Demo",
    "authorization:",
    "  allowedSlackUserIds:",
    `    - ${USER}`,
    "tor:",
    "  status: approved",
    "  path: docs/tor.md",
    "  pullRequest: 3",
    ...baseline(TOR_MERGE, TOR),
    "planning:",
    `  status: ${planned ? "approved" : "none"}`,
    "  path: docs/feature-issues.md",
    `  pullRequest: ${planned ? 7 : "null"}`,
    ...(planned ? baseline(PLAN_MERGE, PLAN) : ["  baseline:", "    mergeCommit: null", "    approvedBy: null", "    approvedAt: null", "    sha256: null"]),
    "implementation:",
    `  status: ${later ? "approved" : "none"}`,
    "",
  ].join("\n");
}

// The platform's repository and any number of project repositories, in memory.
function github({ now = sourceYaml({ later: true }), atSeed = sourceYaml() } = {}) {
  // What main holds now (the project has moved on) and what the seed commit held.
  const main = { "projects/demo/project.yaml": now, "projects/demo/docs/tor.md": TOR, "projects/demo/docs/feature-issues.md": PLAN, "projects/demo/src/app.js": "built later\n" };
  const seed = { "projects/demo/project.yaml": atSeed, "projects/demo/docs/tor.md": TOR, "projects/demo/docs/feature-issues.md": PLAN };
  const blobs = new Map([...Object.values(main), ...Object.values(seed)].map((content) => [blobSha(content), content]));
  const homes = new Map();
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const parsed = new URL(url);
    const { pathname } = parsed;
    const ref = parsed.searchParams.get("ref");
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push(`${method} ${pathname}`);
    if (pathname.startsWith("/repos/o/r")) {
      const rest = pathname.slice("/repos/o/r".length);
      if (rest === "") return http({ default_branch: "main" });
      if (rest === "/issues/7/comments") return http([{ id: 1, user: { login: IDENTITY.botLogin }, body: ["```json", JSON.stringify({ schema: 1, kind: "factory-recording-opened", idempotencyKey: "k", recordingPr: 8 }), "```"].join("\n") }]);
      if (rest === "/pulls/8") return http({ number: 8, state: "closed", merged: true, merge_commit_sha: SEED, head: { sha: "e".repeat(40), ref: "x" }, base: { sha: "f".repeat(40) } });
      if (/^\/pulls\/8\/(reviews|comments)$/.test(rest)) return http([]);
      if (rest.startsWith("/contents/")) {
        // Documents are read at their merge commits too; they never changed.
        const tree = ref === SEED ? seed : main;
        const content = tree[rest.slice("/contents/".length)];
        return content == null ? http({ message: "Not Found" }, 404) : http({ encoding: "base64", content: Buffer.from(content).toString("base64") });
      }
      if (rest.startsWith("/git/trees/")) {
        const tree = rest.includes(SEED) ? seed : main;
        return http({ tree: Object.entries(tree).map(([path, content]) => ({ path, type: "blob", mode: "100644", sha: blobSha(content) })) });
      }
      if (rest.startsWith("/git/blobs/")) return http({ encoding: "base64", content: Buffer.from(blobs.get(rest.slice("/git/blobs/".length))).toString("base64") });
    }
    if (method === "POST" && pathname === "/orgs/Karant-ai/repos") {
      if (homes.has(body.name)) return http({ message: "name already exists on this account" }, 422);
      homes.set(body.name, { head: "1".repeat(40), files: { "README.md": "x\n" }, blobs: new Map(), trees: new Map(), commits: new Map() });
      return http({ name: body.name }, 201);
    }
    const match = pathname.match(/^\/repos\/Karant-ai\/([^/]+)(.*)$/);
    if (match) {
      const home = homes.get(match[1]);
      const rest = match[2];
      if (!home) return http({ message: "Not Found" }, 404);
      if (rest === "") return http({ default_branch: "main" });
      if (rest.startsWith("/contents/")) {
        // The platform's commits do not exist in a project's repository.
        if ([TOR_MERGE, PLAN_MERGE, SEED].includes(ref)) return http({ message: "No commit found" }, 404);
        const content = home.files[rest.slice("/contents/".length)];
        return content == null ? http({ message: "Not Found" }, 404) : http({ encoding: "base64", content: Buffer.from(content).toString("base64") });
      }
      if (rest === "/git/ref/heads/main") return http({ object: { sha: home.head } });
      if (method === "POST" && rest === "/git/blobs") {
        const content = Buffer.from(body.content, body.encoding === "base64" ? "base64" : "utf8").toString("utf8");
        home.blobs.set(blobSha(content), content);
        return http({ sha: blobSha(content) }, 201);
      }
      if (method === "POST" && rest === "/git/trees") {
        const sha = `a${home.trees.size}`.padEnd(40, "0");
        home.trees.set(sha, body.tree);
        return http({ sha }, 201);
      }
      if (method === "POST" && rest === "/git/commits") {
        const sha = `9${home.commits.size}`.padEnd(40, "0");
        home.commits.set(sha, body);
        return http({ sha }, 201);
      }
      if (method === "PATCH" && rest === "/git/refs/heads/main") {
        home.head = body.sha;
        home.files = Object.fromEntries(home.trees.get(home.commits.get(body.sha).tree).map((entry) => [entry.path, home.blobs.get(entry.sha)]));
        return http({});
      }
      if (rest.startsWith("/git/trees/")) return http({ tree: Object.entries(home.files).map(([path, content]) => ({ path, type: "blob", mode: "100644", sha: blobSha(content) })) });
    }
    return http({ message: `unhandled ${method} ${pathname}` }, 500);
  };
  const client = new GithubClient({ fetchImpl, token: "origin-token", owner: "o", repo: "r", identity: IDENTITY });
  return { client, homes, calls, main };
}

test("the command names the phase and the source project", () => {
  assert.deepEqual(parseDebugCommand("debug implementation from task-tracker-lite-1675"), { phases: ["implementation"], source: "task-tracker-lite-1675" });
  assert.deepEqual(parseDebugCommand("<@U0BOT> Debug Build from `demo`."), { phases: ["implementation"], source: "demo" });
  assert.deepEqual(parseDebugCommand("debug testing from demo"), { phases: ["testing"], source: "demo" }, "refused later, with the reason");
  assert.equal(parseDebugCommand("please debug the login page"), null);
  assert.equal(parseDebugCommand("Here is our TOR for a new project"), null);
});

test("a debug project is the source as it was when its plan was approved, under a new id", async () => {
  forgetProjectHomes();
  const { client, homes, main } = github();
  const run = await prepareDebugProject(client, { source: "demo", phases: ["implementation"], ...quick });
  assert.equal(run.projectId, "demo-debug-1");
  assert.equal(run.repo, "Karant-ai/demo-debug-1");
  assert.equal(run.commit, SEED);
  assert.deepEqual({ created: run.created, files: run.files, checked: run.checked }, { created: true, files: 3, checked: ["tor", "planning"] });
  const files = homes.get("demo-debug-1").files;
  // The state at the plan's approval: nothing the source built later.
  assert.deepEqual(Object.keys(files).sort(), ["projects/demo-debug-1/docs/feature-issues.md", "projects/demo-debug-1/docs/tor.md", "projects/demo-debug-1/project.yaml"]);
  // Documents are byte for byte the source's, so their fingerprints hold.
  assert.equal(files["projects/demo-debug-1/docs/feature-issues.md"], PLAN);
  const project = parseSimpleYaml(files["projects/demo-debug-1/project.yaml"]);
  assert.equal(project.id, "demo-debug-1");
  assert.equal(project.planning.baseline.mergeCommit, PLAN_MERGE, "the approval is the source's real one");
  assert.equal(project.implementation.status, "none");
  assert.equal(project.workflowDefinition, "debug");
  assert.deepEqual(project.seed, { project: "demo", commit: SEED });
  // Its workflow starts at Implementation and ends there.
  assert.equal(routeFor(project).agent, "implementation");
  assert.deepEqual(definitionOf(project).phases.map((phase) => phase.id), ["implementation"]);
  // Nothing was written to the source project.
  assert.equal(main["projects/demo/project.yaml"], sourceYaml({ later: true }));

  // A second run gets its own project.
  const second = await prepareDebugProject(client, { source: "demo", phases: ["implementation"], ...quick });
  assert.equal(second.projectId, "demo-debug-2");
});

test("the debug project is found by the lookup, and its approvals are verified against the source project's record", async () => {
  forgetProjectHomes();
  const { client, main } = github();
  await prepareDebugProject(client, { source: "demo", phases: ["implementation"], ...quick });
  const home = await projectClient(client, { projectId: "demo-debug-1" }, { env: ENV, mint });
  assert.equal(`${home.owner}/${home.repo}`, "Karant-ai/demo-debug-1");
  const loaded = await loadApprovedDocument(home, { projectId: "demo-debug-1", block: "planning", userId: USER, allowedUserIds: [USER], headRef: "main" });
  assert.equal(loaded.stop, false, loaded.reason);
  assert.equal(loaded.documentText, PLAN);
  // When the source's record of that approval changes, the load is refused.
  main["projects/demo/project.yaml"] = sourceYaml({ later: true }).replace(sha256(PLAN), "0".repeat(64));
  const refused = await loadApprovedDocument(home, { projectId: "demo-debug-1", block: "planning", userId: USER, allowedUserIds: [USER], headRef: "main" });
  assert.equal(refused.reason, "planning-hash-mismatch");
  // A name with no project behind it is not a project.
  assert.equal(await projectClient(client, { projectId: "demo-debug-9" }, { env: ENV, mint }), client);
});

test("a repository that an earlier attempt left empty is used again", async () => {
  forgetProjectHomes();
  const { client, homes } = github();
  homes.set("demo-debug-1", { head: "1".repeat(40), files: { "README.md": "x\n" }, blobs: new Map(), trees: new Map(), commits: new Map() });
  const run = await prepareDebugProject(client, { source: "demo", phases: ["implementation"], ...quick });
  assert.equal(run.projectId, "demo-debug-1");
  assert.equal(run.created, false);
  assert.equal(run.imported, true);
});

test("a run is refused, with the reason, when it cannot be seeded", async () => {
  forgetProjectHomes();
  const unplanned = github({ now: sourceYaml({ planned: false }) });
  await assert.rejects(() => prepareDebugProject(unplanned.client, { source: "demo", phases: ["implementation"], ...quick }), /demo cannot seed implementation: its planning step is not approved/);
  const { client, homes } = github();
  await assert.rejects(() => prepareDebugProject(client, { source: "nope", phases: ["implementation"], ...quick }), /there is no project nope/);
  await assert.rejects(() => prepareDebugProject(client, { source: "demo", phases: ["testing"], ...quick }), /cannot run testing yet/);
  await assert.rejects(() => prepareDebugProject(client, { source: "demo", phases: ["implementation"], env: {}, mint }), /GITHUB_PROJECTS_OWNER/);
  assert.equal(homes.size, 0, "nothing was created");
});

test("with an organisation, the debug project is made through its GitHub connection and recorded", async () => {
  forgetProjectHomes();
  const { client, homes } = github();
  const recorded = [];
  const asked = [];
  // CD-041: no projects organisation in the settings; the organisation's connection names it.
  const home = {
    organization: { name: "Org" },
    github: { account: "Karant-ai", installation_ref: "42" },
    owns: async (id) => id === "demo",
    unrecorded: async (id) => id !== "demo-debug-1",
    record: async (id, repo) => recorded.push([id, repo]),
  };
  const io = { env: { GITHUB_APP_ID: "1", GITHUB_APP_PRIVATE_KEY: "key" }, mint: async ({ installationId }) => (asked.push(installationId), { token: "t", botLogin: IDENTITY.botLogin }), sleep: async () => undefined };
  const run = await prepareDebugProject(client, { source: "demo", phases: ["implementation"], home, ...io });
  // demo-debug-1 is another project's id already, so the next one is used.
  assert.equal(run.projectId, "demo-debug-2");
  assert.equal(run.repo, "Karant-ai/demo-debug-2");
  assert.ok(homes.has("demo-debug-2"));
  assert.deepEqual(asked, ["42"]);
  assert.deepEqual(recorded, [["demo-debug-2", "Karant-ai/demo-debug-2"]]);
  await assert.rejects(() => prepareDebugProject(client, { source: "demo", phases: ["implementation"], home: { ...home, owns: async () => false }, ...io }), /Org has no project demo/);
});

test("the seeded project.yaml drops the source's repository, definition and seed entries", () => {
  const definition = definitionYaml({ key: "debug", seed: { project: "demo", commit: SEED } });
  const moved = `${sourceYaml()}workflowDefinition: iso\nrepository:\n  owner: Karant-ai\n  name: demo\n`;
  const seeded = seededProjectYaml(moved, { projectId: "demo-debug-1", definition });
  const project = parseSimpleYaml(seeded);
  assert.equal(project.id, "demo-debug-1");
  assert.equal(project.repository, undefined);
  assert.equal(project.workflowDefinition, "debug");
  assert.equal(project.seed.project, "demo");
  assert.equal(project.tor.baseline.mergeCommit, TOR_MERGE);
  assert.throws(() => seededProjectYaml("title: x\n", { projectId: "a", definition }), /no id/);
});

test("the run starts like an ISO build: repository, issues, hosting, then the agent", async () => {
  const order = [];
  const home = { owner: "Karant-ai", repo: "demo-debug-1" };
  const started = await startDebugRun({
    origin: {},
    source: "demo",
    phases: ["implementation"],
    threadTs: "1.0",
    prepare: async (origin, input) => {
      order.push(`seed ${input.source}`);
      return { projectId: "demo-debug-1", source: "demo", commit: SEED, phases: ["implementation"], client: home, repo: "Karant-ai/demo-debug-1", url: "https://github.com/Karant-ai/demo-debug-1", branch: "main", created: true, files: 20, checked: ["tor"] };
    },
    startBuild: async (client, input) => {
      order.push(`issues in ${client.owner}/${client.repo} for ${input.projectId}`);
    },
    afterSeed: async (run) => {
      order.push(`hosting for ${run.projectId}`);
      return "Hosting for `demo-debug-1`: UAT on Vercel.";
    },
    startAgent: async ({ agent, message }) => {
      order.push(`agent ${agent}: ${message}`);
      return { agent, sessionId: "s1" };
    },
    taskMessage: ({ agent, projectId, threadTs }) => `Project ${projectId}. Slack thread ${threadTs}. ${agent}`,
  });
  assert.deepEqual(order, ["seed demo", "issues in Karant-ai/demo-debug-1 for demo-debug-1", "hosting for demo-debug-1", "agent implementation: Project demo-debug-1. Slack thread 1.0. implementation"]);
  assert.equal(started.agent, "implementation");
  assert.equal(started.invoked.sessionId, "s1");
  assert.equal(started.notices.length, 2);
  assert.equal(started.notices[0].text, debugRunNotice(started.run).text);
  assert.match(started.notices[0].text, /^Debug run `demo-debug-1`: Build only\.\nSeeded from `demo` as it was when its feature plan was approved \(commit `ddddddd`\): 20 files copied; every approved document matches its recorded fingerprint\. No earlier step is run again\.\nRepository created: <https:\/\/github\.com\/Karant-ai\/demo-debug-1\|Karant-ai\/demo-debug-1>\. This run's code, issues, pull requests, and approvals are there\. Nothing is written to `demo`\.$/);
});
