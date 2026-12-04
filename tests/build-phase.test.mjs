import assert from "node:assert/strict";
import test from "node:test";
import { assessIssueCommit, buildRunBranch, commitBuiltIssue, ensureBuildIssues, findBuildIssues, issueMarker, openBuildPullRequest, parsePlan, startBuildRun } from "../lib/build.mjs";
import { documentPathFor, ensureBaselineFields } from "../lib/documents.mjs";
import { GithubClient } from "../lib/github.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";

const ARCH = "### C-001\nSource: FR-001\n### C-002\nSource: FR-002\n";
const SRS = "### FR-001\nCreate tasks.\n### FR-002\nUpdate status.\n";
const ISSUES = `## ISS-001

Title: Create tasks
Source: C-001
Requirements: FR-001
Depends: none
Acceptance: A task can be created.

## ISS-002

Title: Update status
Source: C-002
Requirements: FR-002
Depends: ISS-001
Acceptance: A task's status changes.
`;

function fakeGithub() {
  const state = { issues: [], commits: [], refs: { main: "base0" }, pulls: [] };
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const { pathname, searchParams } = new URL(url);
    const body = init.body ? JSON.parse(init.body) : undefined;
    if (method === "GET" && pathname === "/repos/o/r/issues") return json(searchParams.get("page") === "1" ? state.issues : []);
    if (method === "POST" && pathname === "/repos/o/r/issues") {
      const issue = { number: 50 + state.issues.length, html_url: "u", ...body };
      state.issues.push(issue);
      return json(issue);
    }
    const ref = pathname.match(/\/git\/ref\/heads\/(.+)$/)?.[1];
    if (method === "GET" && ref) {
      const name = decodeURIComponent(ref);
      return state.refs[name] ? json({ object: { sha: state.refs[name] } }) : json({ message: "Not Found" }, 404);
    }
    if (method === "POST" && pathname.endsWith("/git/refs")) {
      state.refs[body.ref.replace("refs/heads/", "")] = body.sha;
      return json({ ref: body.ref, object: { sha: body.sha } });
    }
    if (method === "PATCH" && pathname.includes("/git/refs/heads/")) {
      state.refs[decodeURIComponent(pathname.split("/git/refs/heads/")[1])] = body.sha;
      return json({ object: { sha: body.sha } });
    }
    if (method === "GET" && pathname.includes("/git/commits/")) return json({ sha: pathname.split("/").pop(), tree: { sha: "tree" } });
    if (method === "POST" && pathname.endsWith("/git/blobs")) return json({ sha: "blob" });
    if (method === "POST" && pathname.endsWith("/git/trees")) return json({ sha: "tree2" });
    if (method === "POST" && pathname.endsWith("/git/commits")) {
      const sha = `c${state.commits.length + 1}`;
      state.commits.push({ sha, message: body.message, parents: body.parents });
      return json({ sha });
    }
    if (method === "GET" && pathname.includes("/compare/")) {
      return json({ commits: state.commits.map((commit) => ({ commit: { message: commit.message } })) });
    }
    // File reads: state.contents maps "<ref>:<path>" to text; anything else is absent.
    if (method === "GET" && pathname.includes("/contents/")) {
      const path = decodeURIComponent(pathname.split("/contents/")[1]);
      const text = state.contents?.[`${new URL(url).searchParams.get("ref")}:${path}`];
      return text == null ? json({ message: "Not Found" }, 404) : json({ encoding: "base64", content: Buffer.from(text).toString("base64"), type: "file" });
    }
    if (method === "GET" && pathname === "/repos/o/r/pulls") return json(state.openPulls ?? []);
    if (method === "PATCH" && /\/pulls\/\d+$/.test(pathname)) {
      (state.pullUpdates ??= []).push({ number: Number(pathname.split("/").pop()), ...body });
      return json({ number: Number(pathname.split("/").pop()) });
    }
    if (method === "POST" && pathname.endsWith("/pulls")) {
      state.pulls.push(body);
      return json({ html_url: "https://github.com/o/r/pull/120", number: 120, head: { sha: state.refs[body.head] } });
    }
    return json({ message: `unhandled ${method} ${pathname}` }, 500);
  };
  return { state, client: new GithubClient({ fetchImpl, token: "t", owner: "o", repo: "r" }) };
}

const plan = parsePlan(ISSUES, ARCH, SRS);
const files = [{ path: "projects/demo/src/tasks.mjs", content: "export {};\n" }, { path: "projects/demo/tests/tasks.test.mjs", content: "\n" }];

test("each feature issue becomes one GitHub issue, once", async () => {
  assert.equal(plan.ok, true, plan.errors.join("\n"));
  const github = fakeGithub();
  const first = await ensureBuildIssues(github.client, { projectId: "demo", issues: plan.issues, planPullRequest: 110 });
  assert.deepEqual(first.map((issue) => issue.created), [true, true]);
  assert.ok(github.state.issues[0].body.includes(issueMarker("demo", "ISS-001")));
  assert.match(github.state.issues[0].title, /^ISS-001: Create tasks$/);
  const again = await ensureBuildIssues(github.client, { projectId: "demo", issues: plan.issues });
  assert.deepEqual(again.map((issue) => issue.created), [false, false]);
  assert.equal(github.state.issues.length, 2);
});

test("issues are built once each, in dependency order, as stacked commits", async () => {
  assert.equal(assessIssueCommit({ plan, built: [], issueId: "ISS-002" }).reason, "ISS-002 depends on ISS-001, which is not built yet");
  assert.match(assessIssueCommit({ plan, built: ["ISS-001"], issueId: "ISS-001" }).reason, /already built/);
  assert.match(assessIssueCommit({ plan, built: [], issueId: "ISS-009" }).reason, /not in the approved/);

  const github = fakeGithub();
  const input = { projectId: "demo", baseBranch: "main", branch: "impl/demo/20261130T000000Z", plan, testsOk: true, files };
  const one = await commitBuiltIssue(github.client, { ...input, issueId: "ISS-001" });
  const two = await commitBuiltIssue(github.client, { ...input, issueId: "ISS-002" });
  assert.deepEqual(two.built, ["ISS-001", "ISS-002"]);
  assert.deepEqual(github.state.commits.map((commit) => commit.parents[0]), ["base0", one.sha], "the second commit stacks on the first");
  assert.match(github.state.commits[0].message, /^ISS-001: Create tasks/);
  await assert.rejects(() => commitBuiltIssue(github.client, { ...input, issueId: "ISS-001", testsOk: true }), /already built/);
  await assert.rejects(() => commitBuiltIssue(fakeGithub().client, { ...input, issueId: "ISS-001", testsOk: false }), /tests are failing/);
  await assert.rejects(() => commitBuiltIssue(fakeGithub().client, { ...input, issueId: "ISS-001", files: [{ path: "projects/demo/docs/tor.md", content: "x" }] }), /frozen TOR/);
  await assert.rejects(() => commitBuiltIssue(fakeGithub().client, { ...input, branch: "main", issueId: "ISS-001" }), /impl\/demo\//);
});

test("one build pull request and one gate card, only once every issue is built and tests pass", async () => {
  const github = fakeGithub();
  const input = { projectId: "demo", baseBranch: "main", branch: "impl/demo/20261130T000000Z", plan, testsOk: true, files };
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-001" });
  const open = { projectId: "demo", baseBranch: "main", branch: input.branch, plan, tests: { ok: true, command: "node --test projects/demo/tests" } };
  await assert.rejects(() => openBuildPullRequest(github.client, open), /before every issue is built: ISS-002/);
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-002" });
  await assert.rejects(() => openBuildPullRequest(github.client, { ...open, tests: { ok: false, command: "x" } }), /tests fail/);
  const opened = await openBuildPullRequest(github.client, { ...open, issueLinks: [{ id: "ISS-001", number: 50 }] });
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.match(actions.block_id, /^gate:/);
  assert.match(JSON.stringify(opened.card), /Feature issues built: 2\/2/);
  assert.match(JSON.stringify(opened.card), /Build order: ISS-001 → ISS-002/);
  assert.match(github.state.pulls[0].body, /ISS-001: #50/);
});

test("the build pull request is refused when ci.json is not what the architecture decided", async () => {
  // T2: the architecture's Technology decisions set the run configuration.
  const decided = ["### Technology decisions", "", "| Decision | Choice | Decided by |", "| --- | --- | --- |", "| Runtime | Node.js 24 | U0CFRUV378D 2026-11-30 |", "| Install command | none | U0CFRUV378D 2026-11-30 |", "| Build command | none | U0CFRUV378D 2026-11-30 |", "| Start command | none | U0CFRUV378D 2026-11-30 |", "| Test command | node --test | U0CFRUV378D 2026-11-30 |", ""].join("\n");
  const branch = "impl/demo/20261130T000000Z";
  const github = fakeGithub();
  github.state.contents = { "main:projects/demo/docs/architecture.md": decided };
  const input = { projectId: "demo", baseBranch: "main", branch, plan, testsOk: true, files };
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-001" });
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-002" });
  const open = { projectId: "demo", baseBranch: "main", branch, plan, tests: { ok: true, command: "node --test" } };
  await assert.rejects(() => openBuildPullRequest(github.client, open), /Refusing to open the build pull request: ci\.json is missing/);
  github.state.contents[`${branch}:projects/demo/ci.json`] = JSON.stringify({ runtime: "node", version: "22", install: "", test: "node --test", build: "", start: "" });
  await assert.rejects(() => openBuildPullRequest(github.client, open), /ci\.json version is "22", but the architecture decided "24"/);
  github.state.contents[`${branch}:projects/demo/ci.json`] = JSON.stringify({ runtime: "node", version: "24", install: "", test: "node --test", build: "", start: "" });
  assert.equal((await openBuildPullRequest(github.client, open)).number, 120);
});

test("an older project.yaml gets the build baseline fields before its first recording", () => {
  const old = "implementation:\n  status: none\n  pullRequest: null\n  branch: null\n  baseline:\n    mergeCommit: null\n    approvedAt: null\n    approvedBy: null\nrelease:\n  status: none\n";
  const ensured = ensureBaselineFields(old, "implementation");
  const parsed = parseSimpleYaml(ensured);
  assert.equal(parsed.implementation.baseline.sha256, null);
  assert.equal(parsed.implementation.baseline.sourcePlanningCommit, null);
  assert.equal(parsed.release.status, "none");
  assert.equal(ensureBaselineFields(ensured, "implementation"), ensured, "a second call changes nothing");
  assert.equal(documentPathFor("implementation", parsed), "docs/implementation-report.md");
});

test("a build branch with an open pull request gets a fresh card instead of a second pull request", async () => {
  // Live 2026-11-29 (#129): CI failed for a reason outside the build; after
  // "Update branch" the pull request needed a new card, not a rebuild.
  const github = fakeGithub();
  const input = { projectId: "demo", baseBranch: "main", branch: "impl/demo/20261130T000000Z", plan, testsOk: true, files };
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-001" });
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-002" });
  github.state.openPulls = [{ number: 129, html_url: "u", head: { ref: input.branch, sha: "f".repeat(40) } }];
  github.state.refs[input.branch] = "f".repeat(40);
  const recarded = await openBuildPullRequest(github.client, { projectId: "demo", baseBranch: "main", branch: input.branch, plan, tests: { ok: true, command: "node --test" } });
  assert.equal(recarded.recarded, true);
  assert.equal(recarded.number, 129);
  assert.equal(github.state.pulls.length, 0, "no second pull request");
  assert.match(recarded.card.blocks.find((block) => block.type === "actions").block_id, /^gate:implementation:129:ffffffffffff$/);
});

test("a build revision adds commits to the open build pull request's branch, and no other branch (CD-029)", async () => {
  const github = fakeGithub();
  const branch = "impl/demo/20261130T000000Z";
  const input = { projectId: "demo", baseBranch: "main", branch, plan, testsOk: true, files };
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-001" });
  await commitBuiltIssue(github.client, { ...input, issueId: "ISS-002" });
  github.state.openPulls = [{ number: 129, html_url: "u", state: "open", head: { ref: branch, sha: github.state.refs[branch] } }];
  // The workflow, not the agent, names the run's branch: the open pull request's.
  assert.deepEqual(await buildRunBranch(github.client, { projectId: "demo", stamp: "20261201T000000Z" }), { branch, pullNumber: 129 });
  await assert.rejects(() => commitBuiltIssue(github.client, { ...input, branch: "impl/demo/20261201T000000Z", issueId: "ISS-001" }), /build run's branch is impl\/demo\/20261130T000000Z \(pull request #129\)/);
  const head = github.state.refs[branch];
  const revised = await commitBuiltIssue(github.client, { ...input, issueId: "ISS-001" });
  assert.equal(revised.pullNumber, 129);
  assert.deepEqual(github.state.commits.at(-1).parents, [head], "the revision stacks on the branch head");
  assert.match(github.state.commits.at(-1).message, /^ISS-001: revise Create tasks/);
  const reopened = await openBuildPullRequest(github.client, { projectId: "demo", baseBranch: "main", branch, plan, tests: { ok: true, command: "node --test" } });
  assert.equal(reopened.number, 129);
  assert.equal(reopened.headSha, revised.sha, "the card is for the new head");
  assert.equal(github.state.pulls.length, 0, "no second pull request");
  // With no open build pull request, a new run gets a new stamped branch.
  github.state.openPulls = [];
  assert.deepEqual(await buildRunBranch(github.client, { projectId: "demo", stamp: "20261201T000000Z" }), { branch: "impl/demo/20261201T000000Z", pullNumber: null });
});

test("the build run's start creates the approved plan's issues once, and the agent's read finds them", async () => {
  const github = fakeGithub();
  github.state.contents = {
    "main:projects/demo/docs/feature-issues.md": ISSUES,
    "main:projects/demo/docs/architecture.md": ARCH,
    "main:projects/demo/docs/srs.md": SRS,
  };
  assert.deepEqual((await findBuildIssues(github.client, { projectId: "demo", issues: plan.issues })).map((link) => link.number), [null, null], "reading creates nothing");
  assert.equal(github.state.issues.length, 0);
  const started = await startBuildRun(github.client, { projectId: "demo", planPullRequest: 110, baseBranch: "main" });
  assert.equal(started.created, 2);
  assert.match(github.state.issues[0].body, /Approved plan: #110/);
  const again = await startBuildRun(github.client, { projectId: "demo", planPullRequest: 110, baseBranch: "main" });
  assert.equal(again.created, 0, "idempotent");
  assert.equal(github.state.issues.length, 2);
  assert.deepEqual((await findBuildIssues(github.client, { projectId: "demo", issues: plan.issues })).map((link) => link.number), [50, 51]);
  github.state.contents["main:projects/demo/docs/feature-issues.md"] = "## ISS-001\n";
  await assert.rejects(() => startBuildRun(github.client, { projectId: "demo", baseBranch: "main" }), /approved plan does not validate/);
});
