// Edge cases of the build step (lib/build.mjs), of the Debug workflow that
// starts it on its own (lib/debug-workflow.mjs), of the verification result
// read for it (lib/verification.mjs) and of what then waits on a person
// (lib/web-waiting.mjs). GitHub is a fake request function.
import assert from "node:assert/strict";
import test from "node:test";
import { assertBuildBranch, assessIssueCommit, buildGateSummary, builtIssueIds, builtSummary, ensureBuildIssues, findBuildIssues, issueMarker, startBuildRun } from "../lib/build.mjs";
import { debugRunNotice, prepareDebugProject, startDebugRun } from "../lib/debug-workflow.mjs";
import { parseVerificationComment, renderVerificationComment, verificationFor, verificationNote } from "../lib/verification.mjs";
import { getWaiting, openQuestions, stillOnStep } from "../lib/web-waiting.mjs";
import { platformFixture } from "./platform-harness.mjs";

// --- the build ---------------------------------------------------------------

test("a build commits only to a branch of its own project", () => {
  assert.equal(assertBuildBranch("demo", "impl/demo/1"), "impl/demo/1");
  for (const branch of [undefined, null, "", "main", "impl/demo", "impl/demo-2/1", "impl/demo/../main", "impl/demo/baseline/1", "x/impl/demo/1"]) {
    assert.throws(() => assertBuildBranch("demo", branch), /^Error: build branch must start with impl\/demo\/$/, String(branch));
  }
});

test("a revision may repeat a built issue, but may not build one before what it depends on", () => {
  const issues = [{ id: "ISS-001", depends: [] }, { id: "ISS-002", depends: ["ISS-001"] }];
  assert.deepEqual(assessIssueCommit({ plan: { issues }, built: ["ISS-001"], issueId: "ISS-001", revision: true }), { ok: true, issue: issues[0], revision: true });
  assert.deepEqual(assessIssueCommit({ plan: { issues }, built: [], issueId: "ISS-002", revision: true }), { ok: false, reason: "ISS-002 depends on ISS-001, which is not built yet" });
});

test("only a commit that starts with an issue's id counts as built, and the summary counts issues, not commits", () => {
  const built = builtIssueIds(["ISS-001: a", "Merge ISS-002: b", "ISS-02: c", "Open items for demo", "ISS-003: d", "ISS-001: revise a"]);
  assert.deepEqual(built, ["ISS-001", "ISS-003", "ISS-001"]);
  assert.deepEqual(builtSummary(built), { order: ["ISS-001", "ISS-003"], revised: ["ISS-001"] });
  const plan = { issues: [{}, {}, {}] };
  assert.equal(
    buildGateSummary({ plan, built, tests: { ok: false, command: "node --test" }, packages: ["zod@4", "ai@6"] }),
    "Feature issues built: 2/3\nBuild order: ISS-001 → ISS-003\nRevised: ISS-001\nTests: fail (node --test)\nPackages added or changed by this build: zod@4, ai@6",
  );
  assert.equal(
    buildGateSummary({ plan, built: [], tests: { ok: true, command: "t" } }),
    "Feature issues built: 0/3\nBuild order: none\nTests: pass (t)\nPackages added or changed by this build: none",
  );
});

test("an issue's marker is found on a later page, and not in a pull request or another project's issue", async () => {
  const other = Array.from({ length: 98 }, (_, n) => ({ number: n + 1, body: null }));
  const pages = [
    [...other, { number: 200, pull_request: {}, body: issueMarker("demo", "ISS-001") }, { number: 201, body: issueMarker("demo-2", "ISS-001") }],
    [{ number: 202, html_url: "u202", body: `text\n${issueMarker("demo", "ISS-001")}` }],
  ];
  const calls = [];
  const client = { owner: "o", repo: "r", request: async (method, path, options) => {
    calls.push(method);
    if (method === "GET") return pages[Number(new URL(path, "https://x").searchParams.get("page")) - 1];
    assert.equal(path, "/repos/o/r/issues");
    return { number: 203, html_url: "u203", title: options.body.title };
  } };
  const issues = [{ id: "ISS-001", title: "A" }, { id: "ISS-002", title: "B" }];
  assert.deepEqual(await findBuildIssues(client, { projectId: "demo", issues }), [{ id: "ISS-001", number: 202, url: "u202" }, { id: "ISS-002", number: null, url: null }]);
  assert.deepEqual(calls, ["GET", "GET"], "reading creates nothing");
  assert.deepEqual(await ensureBuildIssues(client, { projectId: "demo", issues }), [
    { id: "ISS-001", number: 202, url: "u202", created: false },
    { id: "ISS-002", number: 203, url: "u203", created: true },
  ]);
});

test("a build run with no default branch, or no plan, creates no issue", async () => {
  const requests = [];
  const client = (repository) => ({ owner: "o", repo: "r", request: async (method, path) => (requests.push(method), path === "/repos/o/r" ? repository : null) });
  await assert.rejects(startBuildRun(client({}), { projectId: "demo" }), /^Error: repository has no default branch$/);
  await assert.rejects(startBuildRun(client({ default_branch: "main" }), { projectId: "demo" }), /the approved plan does not validate/);
  assert.deepEqual(requests.filter((method) => method !== "GET"), []);
});

// --- the Debug workflow ------------------------------------------------------

const SEED = "d".repeat(40);
const approved = (block, pull) => [`${block}:`, "  status: approved", `  path: docs/${block}.md`, `  pullRequest: ${pull}`, "  baseline:", `    mergeCommit: ${"b".repeat(40)}`, "    approvedBy: U0CFRUV378D", "    approvedAt: 2026-12-01T00:00:00.000Z", `    sha256: ${"a".repeat(64)}`];
const yaml = ({ plan = approved("planning", 7) } = {}) => ["id: demo", "title: Demo", ...approved("tor", 3), ...plan, ""].join("\n");
const POINTER = { body: `\`\`\`json\n${JSON.stringify({ kind: "factory-recording-opened", recordingPr: 8 })}\n\`\`\`` };

function origin({ now = yaml(), then = yaml(), comments = [POINTER], recording = { merged: true, merge_commit_sha: SEED } } = {}) {
  return { owner: "o", repo: "r", request: async (method, path) => {
    assert.equal(method, "GET", "the source is only read");
    const url = new URL(path, "https://x");
    if (url.pathname === "/repos/o/r") return { default_branch: "main" };
    if (url.pathname === "/repos/o/r/issues/7/comments") return comments;
    if (url.pathname === "/repos/o/r/pulls/8") return recording;
    const text = url.searchParams.get("ref") === SEED ? then : now;
    return text === null ? null : { encoding: "base64", content: Buffer.from(text).toString("base64") };
  } };
}
const unseeded = { seed: async () => assert.fail("nothing may be made"), state: async () => "missing" };

test("a debug run is refused when the record of the source's approval cannot be trusted", async () => {
  const refused = (from, reason, input = {}) => assert.rejects(prepareDebugProject(origin(from), { source: "demo", ...unseeded, ...input }), reason);
  await refused({}, /the source project id is not valid/, { source: "../demo" });
  await refused({}, /the source project id is not valid/, { source: undefined });
  await refused({ now: yaml({ plan: approved("planning", "null") }) }, /demo does not say which pull request its planning approval came from/);
  await refused({ comments: [{ body: "Looks good." }] }, /the record of demo's planning approval was not found on pull request #7/);
  for (const recording of [{ merged: false, merge_commit_sha: SEED }, { merged: true, merge_commit_sha: null }, null]) await refused({ recording }, /the record of demo's planning approval \(pull request #8\) is not merged/);
  await refused({ then: null }, new RegExp(`projects/demo/project.yaml was not found at ${SEED}`));
  await refused({ then: yaml({ plan: [] }) }, new RegExp(`demo did not have its planning step approved at ${SEED}`));
});

test("a debug project is recorded only once it is made, and a source with 50 of them gets no more", async () => {
  const steps = [];
  const home = { organization: { name: "Org" }, github: { account: "a" }, owns: async () => true, unrecorded: async () => true, record: async (...entry) => steps.push(["record", ...entry]) };
  const seed = async (_origin, input) => (steps.push(["seed", input.projectId, input.from, input.sourceSha]), { repo: "a/x" });
  const states = { "demo-debug-1": "seeded", "demo-debug-2": "empty" };
  const run = await prepareDebugProject(origin(), { source: "demo", home, seed, state: async (_origin, id) => states[id] });
  assert.deepEqual(steps, [["seed", "demo-debug-2", "demo", SEED], ["record", "demo-debug-2", "a/x"]]);
  assert.deepEqual(run, { projectId: "demo-debug-2", source: "demo", commit: SEED, phases: ["implementation"], repo: "a/x" });
  steps.length = 0;
  await assert.rejects(prepareDebugProject(origin(), { source: "demo", home, seed: async () => { throw new Error("no room"); }, state: async () => "empty" }), /no room/);
  await assert.rejects(prepareDebugProject(origin(), { source: "demo", home, seed, state: async () => "seeded" }), /demo already has 50 debug projects/);
  assert.deepEqual(steps, []);
});

test("a debug run still starts its phase when its issues or its hosting fail, and says what failed", async () => {
  const run = { projectId: "demo-debug-1", source: "demo", commit: SEED, phases: ["implementation"], client: {}, repo: "a/x", url: "u", created: false, files: 1 };
  const started = await startDebugRun({
    origin: {}, source: "demo", prepare: async () => run, actor: { id: "U1" },
    startBuild: async () => { throw new Error("GitHub is down"); },
    afterSeed: async () => { throw new Error("no team"); },
    startAgent: async (input) => input,
    taskMessage: ({ agent, projectId }) => `${agent} ${projectId}`,
  });
  assert.deepEqual(started.invoked, { agent: "implementation", message: "implementation demo-debug-1", actor: { id: "U1" } });
  assert.deepEqual(started.notices, [
    debugRunNotice(run),
    { text: "The build's GitHub issues were not created: GitHub is down", blocks: [] },
    { text: "The hosting step for this debug run did not finish: no team. Nothing else is affected.", blocks: [] },
  ]);
  assert.match(started.notices[0].text, /: 1 file copied;[\s\S]*\nRepository ready: <u\|a\/x>/);
});

// --- the verification result -------------------------------------------------

const HEAD = "a".repeat(40);
const verified = (status, commit = HEAD) => ({ body: renderVerificationComment({ commit, reports: [{ project: "demo", status }] }, "") });
const carrying = (value) => ({ body: `<!-- iso-verification sha=${HEAD} -->\n<!-- iso-verification-data ${Buffer.from(JSON.stringify(value)).toString("base64")} -->` });

test("the latest result for the head commit wins, and a comment that carries no reports is passed over", () => {
  const input = { projectId: "demo", headSha: HEAD };
  assert.equal(verificationFor([verified("failed"), verified("passed"), verified("failed", "b".repeat(40))], input).status, "passed");
  for (const value of [null, {}, { reports: "all passed" }, 1]) {
    assert.equal(parseVerificationComment(carrying(value).body), null);
    assert.equal(verificationFor([verified("failed"), carrying(value)], input).status, "failed");
  }
  assert.equal(parseVerificationComment(`<!-- iso-verification sha=${HEAD} -->\n<!-- iso-verification-data e30x -->`), null, "data that is not JSON");
  assert.equal(verificationFor([verified("passed")], { projectId: "demo", headSha: "" }), null);
  assert.equal(verificationFor(null, input), null);
});

test("the note names at most eight failed runs, each cut short", () => {
  const failing = Array.from({ length: 10 }, (_, n) => ({ id: `SC-${n}`, browser: "webkit", size: n ? "desktop" : "phone", ok: false, failed: ["x".repeat(300)], error: null }));
  const lines = verificationNote({ status: "failed", reason: "", results: [{ ok: true }, ...failing], runUrl: "https://run" }).split("\n");
  assert.equal(lines[0], "Verification on GitHub: failed, 1 of 11 scenario runs passed");
  assert.equal(lines[1], `• SC-0 webkit (phone): ${"x".repeat(240)}`);
  assert.equal(lines.length, 10);
  assert.equal(lines[9], "Videos: https://run");
  assert.equal(verificationNote({ status: "not-applicable", reason: "no web app" }), "Verification on GitHub: not applicable (no web app).");
  assert.equal(verificationNote(null), "Verification on GitHub: no result for this commit. Check the pull request before approving.");
});

// --- what waits on a person --------------------------------------------------

test("a question asked after the run began to wait stays open when the run moves on; the earlier one does not", () => {
  const event = (body) => ({ kind: "event", step: "uat", body });
  const [first, second] = ["first", "second"].map((body) => ({ kind: "question", step: "uat", body }));
  assert.deepEqual(openQuestions([first, event(" Waiting "), second, event(""), event("running")]), [second]);
  assert.deepEqual(openQuestions([first, { kind: "text", step: "uat", author: { kind: "agent" } }]), [first], "a phase agent's own text answers nothing");
  assert.deepEqual(openQuestions([first, second, { kind: "text", step: "uat", author: { kind: "user" } }]), [second]);
});

test("a question is left behind by a later message of another step, not by one of no step", () => {
  const question = { kind: "question", step: "tor" };
  assert.deepEqual(stillOnStep([{ step: "srs" }, question, { step: null }, { step: "tor" }], [question]), [question]);
  assert.deepEqual(stillOnStep([question, { step: "srs" }, { step: "tor" }], [question]), []);
});

test("a person who may only read a project is not shown its question; one who may answer is, unless it is private or too old", async () => {
  const { store, client, anak } = await platformFixture();
  const project = await store.createProject({ orgId: client.id, key: "plants", workflowDefinition: "iso", repository: "plants", createdBy: anak.id });
  const personAs = async (role) => {
    const user = await store.createUser({ displayName: role });
    await store.linkIdentity({ userId: user.id, provider: "clerk", tenant: "t", externalId: role });
    await store.addMember({ orgId: client.id, userId: user.id });
    await store.assignRole({ userId: user.id, role, orgId: client.id, projectId: project.id });
    return { identity: { provider: "clerk", tenant: "t", externalId: role } };
  };
  const viewer = await personAs("project_viewer");
  const member = await personAs("project_member");
  const asked = `Which\n\n  one? ${"x".repeat(300)}`;
  await store.addRunMessage({ projectKey: "plants", kind: "question", agent: "acceptance", body: asked });
  const waiting = async (person, options = {}, from = store) => (await getWaiting(from, person, options)).body.items;
  assert.deepEqual(await waiting(viewer), []);
  const [item, ...rest] = await waiting(member);
  assert.deepEqual(rest, []);
  assert.equal(item.summary, `Which one? ${"x".repeat(148)}…`);
  assert.equal(item.summary.length, 160);
  assert.deepEqual(item.question, { prompt: asked, options: [], askedBy: "acceptance" });
  assert.equal(item.state, "open");
  assert.deepEqual(await waiting(member, { now: new Date(Date.now() + 31 * 86_400_000) }), [], "asked more than 30 days ago");
  const hidden = { ...store, recentRunMessages: async (...input) => (await store.recentRunMessages(...input)).map((row) => ({ ...row, metadata: { event_type: "private" } })) };
  assert.deepEqual(await waiting(member, {}, hidden), []);
});
