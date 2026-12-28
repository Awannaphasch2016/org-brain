// Edges of the platform's records and readers: the recording pull request, the
// run record, a thread's pages, the database connection and Neon's usage.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { buildDecision, renderDecisionComment, verifyGateDecision } from "../lib/gate-decision.mjs";
import { readMergeAuthorization } from "../lib/merge-auth.mjs";
import { clearNeonUsageCache, fetchNeonUsage, neonCosts, neonUsageReader } from "../lib/neon-usage.mjs";
import { applyAgreedPlanHeader } from "../lib/plan-header.mjs";
import { databaseConfigured, existingPlatform, forgetPlatform, platform, prepareDatabase } from "../lib/platform-db.mjs";
import { changedYamlPaths, commentsAlreadyRecorded, evaluateRecordingPullRequest, parseRecordingReference, recordingYamlIssue, renderRecordingReference } from "../lib/recording-pr.mjs";
import { projectOfThreadRef, recordRun, recordRunStatus, turnEntries } from "../lib/run-log.mjs";
import { limitThread, readWholeThread, threadMessage, withinLimit } from "../lib/thread-reader.mjs";
import { IDENTITY } from "./gate-harness.mjs";
import { emptyDatabase } from "./platform-harness.mjs";

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const HEAD = "a".repeat(40);
const MERGE = "b".repeat(40);
const RECORD_HEAD = "d".repeat(40);
const REFERENCE = { document: "projectPlan", projectId: "demo", repo: "o/r", sourcePr: 12, sourceHeadSha: HEAD, sourceMergeSha: MERGE };

// --- Recording pull request (lib/recording-pr.mjs) ---

function approvedPlanRecording() {
  const signingSecret = "test-signing-secret";
  const decision = buildDecision({
    projectId: "demo", stage: "project-plan", repo: "o/r", pr: 12, headSha: HEAD, baseSha: "c".repeat(40), action: "approve",
    decidedBy: "slack:T0TEAM:U0CFRUV378D", decidedAt: "2026-11-14T08:00:00.000Z",
    slack: { channel: "C1", ts: "1700000000.000100", permalink: null, verification: "hmac", requestTimestamp: "1700000000" },
    reason: null, humanCommits: [], idempotencyKey: "plan", signingSecret,
  });
  const { verified } = verifyGateDecision({
    comment: { body: renderDecisionComment(decision, IDENTITY.label), authorLogin: IDENTITY.botLogin },
    expectedAuthorLogin: IDENTITY.botLogin, repo: "o/r", pullNumber: 12, liveHeadSha: HEAD, allowedUserIds: ["U0CFRUV378D"], projectId: "demo", signingSecret, requireCi: false,
  });
  const beforePlan = "# Plan\n\nStatus: draft\n\n| Version | Date | Who | Change |\n| --- | --- | --- | --- |\n";
  const afterPlan = applyAgreedPlanHeader(beforePlan, { agreedOn: "2026-11-14" });
  return {
    files: [{ path: "projects/demo/project.yaml" }, { path: "projects/demo/docs/project-plan.md" }],
    reference: { ...REFERENCE, recordingPr: 13, recordingHeadSha: RECORD_HEAD },
    approval: verified,
    sourcePull: { repo: "o/r", number: 12, headSha: HEAD, merged: true, mergeCommitSha: MERGE },
    beforeYaml: { projectPlan: { pullRequest: null, baseline: { mergeCommit: null, sha256: null } } },
    afterYaml: { projectPlan: { pullRequest: 12, baseline: { mergeCommit: MERGE, sha256: sha256(afterPlan) } } },
    beforeText: "id: demo\n",
    afterText: "id: demo\n",
    beforePlan,
    afterPlan,
  };
}

test("a plan recording may change only its own project's plan", () => {
  const input = approvedPlanRecording();
  const accepted = evaluateRecordingPullRequest(input);
  assert.equal(accepted.ok, true, accepted.reason);
  assert.deepEqual(accepted.paths, ["projectPlan.pullRequest", "projectPlan.baseline.mergeCommit", "projectPlan.baseline.sha256"]);
  for (const path of ["projects/other/docs/project-plan.md", "docs/project-plan.md", "projects/demo/old-docs/project-plan.md"]) {
    assert.deepEqual(evaluateRecordingPullRequest({ ...input, files: [input.files[0], { path }] }), { ok: false, reason: "extra file" }, path);
  }
  const otherYaml = [{ path: "projects/other/project.yaml" }, input.files[1]];
  assert.deepEqual(evaluateRecordingPullRequest({ ...input, files: otherYaml }), { ok: false, reason: "extra file" });
});

test("a merge is authorized only for the recording's own pull request and commit", () => {
  const input = approvedPlanRecording();
  const { repo, pr, headSha } = readMergeAuthorization(evaluateRecordingPullRequest(input).authorization);
  assert.deepEqual({ repo, pr, headSha }, { repo: "o/r", pr: 13, headSha: RECORD_HEAD });
  const unknownHead = evaluateRecordingPullRequest({ ...input, reference: { ...input.reference, recordingHeadSha: "short" } });
  assert.deepEqual([unknownHead.ok, "authorization" in unknownHead], [true, false]);
});

test("a source pull request that is not merged, or merged as another commit, is not recorded", () => {
  const input = approvedPlanRecording();
  const reasonWith = (sourcePull) => evaluateRecordingPullRequest({ ...input, sourcePull }).reason;
  assert.equal(reasonWith({ ...input.sourcePull, merged: false }), "wrong SHA");
  assert.equal(reasonWith({ ...input.sourcePull, mergeCommitSha: HEAD }), "wrong SHA");
  assert.equal(reasonWith({ ...input.sourcePull, headSha: MERGE }), "wrong SHA");
  assert.equal(reasonWith({ ...input.sourcePull, repo: "o/other" }), "wrong PR ref");
  assert.equal(reasonWith(null), "wrong PR ref");
});

test("a review-only recording changes only the SRS review flag, and never authorizes a merge", () => {
  const input = {
    files: [{ path: "projects/demo/project.yaml" }],
    reference: { ...REFERENCE, document: "srs", reviewOnly: true, recordingPr: 13, recordingHeadSha: RECORD_HEAD },
    beforeText: "id: demo\n",
    afterText: "id: demo\n",
    beforeYaml: { srs: { status: "approved" } },
    afterYaml: { srs: { status: "needs-review" } },
  };
  assert.deepEqual(evaluateRecordingPullRequest(input), { ok: true, reason: "srs review flag", paths: ["srs.status"] });
  const refusals = [
    [{ afterYaml: { srs: { status: "approved", pullRequest: 9 } } }, "wrong field"],
    [{ afterYaml: { srs: { status: "rejected" } } }, "wrong field"],
    [{ afterYaml: input.beforeYaml }, "wrong field"],
    [{ files: [...input.files, { path: "README.md" }] }, "extra file"],
  ];
  for (const [change, reason] of refusals) assert.deepEqual(evaluateRecordingPullRequest({ ...input, ...change }), { ok: false, reason });
});

test("a recording reference survives its pull request text, and a malformed one is not read", () => {
  assert.deepEqual(parseRecordingReference(renderRecordingReference(REFERENCE)), { ...REFERENCE, reviewOnly: false });
  assert.equal(parseRecordingReference(renderRecordingReference({ ...REFERENCE, reviewOnly: "yes" })).reviewOnly, false, "only true is review-only");
  const malformed = [{ document: "readme" }, { projectId: "../demo" }, { sourcePr: 0 }, { sourcePr: "12" }, { sourceHeadSha: "abc" }, { sourceMergeSha: `${MERGE}0` }, { repo: "o/r/x" }, { repo: undefined }];
  for (const change of malformed) assert.equal(parseRecordingReference(renderRecordingReference({ ...REFERENCE, ...change })), null, JSON.stringify(change));
  assert.equal(parseRecordingReference(renderRecordingReference(REFERENCE).replace('"schema": 1', '"schema": 2')), null);
  assert.equal(parseRecordingReference(null), null);
});

test("project YAML that could be read in two ways is refused", () => {
  assert.equal(recordingYamlIssue("id: demo\n# note\nauthorization:\n  allowedSlackUserIds:\n    - U1\ntor:\n  status: none\nsrs:\n  status: none\n"), null, "one key name in two blocks is no duplicate");
  const refused = ["", "a: 1\n\tb: 2", "---\na: 1", "a: *x", "a: !!str 1", "a: {b: 1}", "a: [1]", "- a", "just text", "a b: 1", "a:\n  b: 1\n  b: 2", "a: 1\n'a': 2"];
  for (const text of refused) assert.equal(recordingYamlIssue(text), "yaml trick", JSON.stringify(text));
  assert.equal(recordingYamlIssue(null), "yaml trick");
});

test("changed YAML paths name the smallest changed field; null and missing are the same", () => {
  assert.deepEqual(changedYamlPaths({ a: { b: 1, c: null }, list: [1] }, { a: { b: 2 }, list: [1, 2], d: { e: 1 } }), ["a.b", "list", "d"]);
  assert.deepEqual(changedYamlPaths(null, null), []);
});

test("a source pull request counts as recorded only from a recording or transition record", () => {
  const record = (kind) => ({ body: `\`\`\`json\n${JSON.stringify({ kind })}\n\`\`\`` });
  assert.equal(commentsAlreadyRecorded([{ body: "hello" }, record("factory-recording-opened")]), true);
  assert.equal(commentsAlreadyRecorded([record("factory-gate-transition")]), true);
  assert.equal(commentsAlreadyRecorded([record("factory-recording"), { body: null }, {}]), false);
  assert.equal(commentsAlreadyRecorded(undefined), false);
});

// --- Run record (lib/run-log.mjs) ---

function keepingStore(threadProject = null) {
  const messages = [];
  const lookups = [];
  return {
    messages,
    lookups,
    addRunMessage: async (message) => void messages.push(message),
    projectOfThread: async (ref) => {
      lookups.push(ref);
      return threadProject;
    },
  };
}

test("an incomplete entry, or a platform with no database, records nothing", async () => {
  const store = keepingStore();
  assert.equal(await recordRun(null, { store }), false);
  assert.equal(await recordRun({ kind: "reply", body: "x" }, { store }), false);
  assert.equal(await recordRun({ kind: "session", projectKey: "demo", agent: "tor" }, { store }), false, "a session with no id");
  assert.equal(await recordRun({ kind: "reply", projectKey: "demo", body: "x" }, { env: {} }), false);
  assert.deepEqual(store.messages, []);
});

test("a message is kept with its defaults, and its text is cut at 20,000 characters", async () => {
  const store = keepingStore();
  assert.equal(await recordRun({ kind: "reply", projectKey: "demo", body: "x".repeat(20_001) }, { store }), true);
  assert.deepEqual(store.messages, [{ projectKey: "demo", channel: "slack", kind: "reply", authorRef: "", agent: "", body: "x".repeat(20_000), structured: null, orgId: null }]);
});

test("a run's status is kept for the project of its thread, with only the details given", async () => {
  const store = keepingStore("plants");
  const line = { state: "running", agent: "tor", stage: "tor" };
  assert.equal(await recordRunStatus({ channelId: "C1", threadTs: "1.1", line, statusTs: "1.2", run: { sessionId: "s-1", startedAt: null, error: undefined, progress: { current: 0, total: 3 }, secret: "x" } }, { store }), true);
  assert.deepEqual(store.lookups, [{ channelId: "C1", threadTs: "1.1" }]);
  const [{ projectKey, kind, body, structured }] = store.messages;
  assert.deepEqual({ projectKey, kind, body, structured }, {
    projectKey: "plants", kind: "event", body: "running",
    structured: { type: "run_status", state: "running", agent: "tor", stage: "tor", final: false, statusTs: "1.2", sessionId: "s-1", progress: { current: 0, total: 3 } },
  });
  assert.equal(await recordRunStatus({ channelId: "web:demo", threadTs: "1.1", line: { state: "done" }, final: true }, { store }), true);
  assert.equal(store.messages[1].projectKey, "demo", "a web thread names its project");
  assert.equal(store.lookups.length, 1, "with no lookup");
});

test("a status with no thread, state or project, or a failed lookup, is not kept and never throws", async () => {
  const store = keepingStore(null);
  const line = { state: "running" };
  assert.equal(await recordRunStatus({ channelId: "C1", line }, { store }), false);
  assert.equal(await recordRunStatus({ channelId: "C1", threadTs: "1.1", line: {} }, { store }), false);
  assert.equal(await recordRunStatus({ channelId: "C1", threadTs: "1.1", line }, { store }), false);
  assert.deepEqual(store.messages, []);
  const broken = { projectOfThread: async () => { throw new Error("db down"); } };
  assert.equal(await recordRunStatus({ channelId: "C1", threadTs: "1.1", line }, { store: broken }), false);
  assert.equal(await projectOfThreadRef({ channelId: "C1", threadTs: "1.1" }, { store: broken }), null);
  assert.equal(await projectOfThreadRef({ channelId: "C1", threadTs: null }, { store }), null);
});

test("a gate card gives its turn a project and is kept with the pull request it decides", () => {
  const value = JSON.stringify({ stage: "tor", pr: 6, headSha: HEAD, projectId: "plants", repo: "o/r" });
  const card = { text: "Ready", blocks: [{ type: "actions", block_id: `gate:tor:6:${HEAD}`, elements: [{ value }] }] };
  assert.deepEqual(turnEntries({ cards: [{ text: "no target" }, card], reply: "  ", agent: "tor" }), [
    { kind: "card", projectKey: "plants", channel: "slack", agent: "tor", body: "Ready", structured: { stage: "tor", pr: 6, headSha: HEAD, repo: "o/r" } },
  ]);
});

// --- Thread reader (lib/thread-reader.mjs) ---

test("a thread that fails on a later page, or never ends, is refused whole", async () => {
  const pages = [{ ok: true, messages: [{ ts: "1" }], response_metadata: { next_cursor: "2" } }, { ok: false, error: "ratelimited" }];
  await assert.rejects(readWholeThread({ request: async () => pages.shift(), channelId: "C1", threadTs: "1" }), { message: "conversations.replies failed: ratelimited" });
  await assert.rejects(readWholeThread({ request: async () => undefined, channelId: "C1", threadTs: "1" }), { message: "conversations.replies failed: no answer" });
  let calls = 0;
  const endless = async () => ({ ok: true, messages: [{ ts: String((calls += 1)) }], response_metadata: { next_cursor: "more" } });
  await assert.rejects(readWholeThread({ request: endless, channelId: "C1", threadTs: "1" }), { message: "the thread is longer than 20000 messages" });
  assert.equal(calls, 100);
});

test("a message repeated where two pages meet is kept once", async () => {
  const pages = [{ ok: true, messages: [{ ts: "1" }, { ts: "2" }], response_metadata: { next_cursor: "n" } }, { ok: true, messages: [{ ts: "2" }, { ts: "3" }] }];
  assert.deepEqual((await readWholeThread({ request: async () => pages.shift(), channelId: "C1", threadTs: "1" })).map((message) => message.ts), ["1", "2", "3"]);
});

test("the limit itself is within the limit, and a limit of one keeps the first message", () => {
  assert.deepEqual(withinLimit([1, 2, 3], 3), { messages: [1, 2, 3], total: 3, limit: 3, complete: true, left: 0 });
  assert.deepEqual(withinLimit([1, 2, 3], 1), { messages: [1], total: 3, limit: 1, complete: false, left: 2 });
});

test("the over-limit notice is posted again for another limit or when a person quoted it, and a failed post does not stop the read", async () => {
  const thread = (last) => [{ ts: "1", text: "root" }, { ts: "2", text: "b" }, { ts: "3", ...last }];
  const postsFor = async (last) => {
    let posts = 0;
    const read = await limitThread({ all: thread(last), threadTs: "1", limit: 2, log: () => {}, post: async () => { posts += 1; throw new Error("slack down"); } });
    assert.deepEqual([read.complete, read.messages.map((message) => message.ts)], [false, ["1", "3"]]);
    return posts;
  };
  assert.equal(await postsFor({ bot_id: "B1", text: "x (thread-over-limit 2)" }), 0);
  assert.equal(await postsFor({ bot_id: "B1", text: "x (thread-over-limit 20)" }), 1);
  assert.equal(await postsFor({ user: "U1", text: "x (thread-over-limit 2)" }), 1);
});

test("a message with fields missing or of the wrong type is read as empty", () => {
  const raw = { ts: 5, text: null, user: 7, blocks: "x" };
  assert.deepEqual(threadMessage(raw), { ts: "", threadTs: null, text: "", user: undefined, botId: undefined, bot_id: undefined, blocks: [], metadata: null, raw });
});

// --- Database connection (lib/platform-db.mjs) ---

test("a missing or blank DATABASE_URL is refused before anything connects", async () => {
  const connect = async () => assert.fail("must not connect");
  const refused = { message: "The platform database is not connected: DATABASE_URL is not set." };
  for (const env of [{}, { DATABASE_URL: "  " }]) {
    assert.equal(databaseConfigured(env), false);
    await assert.rejects(platform({ env, connect }), refused);
    await assert.rejects(existingPlatform({ env, connect }), refused);
  }
});

test("the database is prepared once for callers at the same time, and tried again after a failure", async (t) => {
  forgetPlatform();
  t.after(forgetPlatform);
  const env = { DATABASE_URL: "postgres://test" };
  await assert.rejects(platform({ env, connect: async () => { throw new Error("no route"); } }), { message: "no route" });
  const db = await emptyDatabase();
  const urls = [];
  const connect = async (url) => {
    urls.push(url);
    return db;
  };
  const [first, second] = await Promise.all([platform({ env, connect }), platform({ env, connect })]);
  assert.equal(first, second);
  assert.deepEqual(urls, ["postgres://test"]);
  assert.ok((await db.query("select 1 from organizations")).rows.length > 0, "the starting data is there");
  assert.deepEqual(await prepareDatabase(db), { migrations: [], seeded: false }, "a prepared database is left as it is");
});

test("a reader of an existing database runs no migration and applies no starting data", async () => {
  await existingPlatform({ env: { DATABASE_URL: "postgres://test" }, connect: async () => ({ query: async () => assert.fail("must not query") }) });
});

// --- Neon usage (lib/neon-usage.mjs) ---

const compute = (start, end, hours) => ({ timeframe_start: start, timeframe_end: end, metrics: [{ metric_name: "compute_unit_seconds", value: hours * 3600 }] });

test("the transfer allowance starts again each month and is each project's own", () => {
  const transfer = (start, gb) => ({ timeframe_start: `${start}T00:00:00Z`, metrics: [{ metric_name: "public_network_transfer_bytes", value: gb * 1e9 }] });
  // Given newest first: the allowance is still used in time order.
  const { rows, usage } = neonCosts({ projects: [
    { project_id: "a", periods: [{ consumption: [transfer("2027-01-01", 500), transfer("2026-12-31", 100), transfer("2026-12-30", 450)] }] },
    { project_id: "b", periods: [{ consumption: [transfer("2026-12-31", 500)] }] },
  ] });
  assert.deepEqual(rows.map(({ day, project, service, usd }) => [day, project, service, usd.toFixed(2)]), [["2026-12-31T08:00:00.000Z", "a", "Data transfer", "4.50"]]);
  assert.equal(usage.transferGb, 1550);
  assert.deepEqual(neonCosts(null), { rows: [], usage: { computeHours: 0, storageGbMonth: 0, transferGb: 0 }, projects: [] });
});

test("a full page is followed by its cursor, and every page counts", async () => {
  const cursors = [];
  const fetchImpl = async (url) => {
    const { pathname, searchParams } = new URL(url);
    if (pathname === "/api/v2/projects") return { ok: true, json: async () => ({}) };
    cursors.push(searchParams.get("cursor"));
    const count = cursors.length === 1 ? 100 : 1;
    const projects = Array.from({ length: count }, (_, i) => ({ project_id: `p${cursors.length}-${i}`, periods: [{ consumption: [compute("2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z", 1)] }] }));
    return { ok: true, json: async () => ({ projects, pagination: { cursor: "next/1" } }) };
  };
  const { usage, projects } = await fetchNeonUsage({ apiKey: "k", orgId: "o", from: "2026-12-17T00:00:00Z", to: "2026-12-18T00:00:00Z", fetchImpl });
  assert.deepEqual(cursors, [null, "next/1"], "one granularity when hourly reading starts at the beginning");
  assert.deepEqual([usage.computeHours, projects.length], [101, 101]);
});

test("Neon is read again after 15 minutes, not before, and a failed read is not kept", async (t) => {
  clearNeonUsageCache();
  t.after(clearNeonUsageCache);
  let up = false;
  const reads = [];
  const read = neonUsageReader({ FACTORY_NEON_API_KEY: "key-1", FACTORY_NEON_ORG_ID: "org-1" }, async (url) => {
    if (!up) return { ok: false, status: 500 };
    const { searchParams } = new URL(url);
    if (searchParams.has("granularity")) reads.push([searchParams.get("granularity"), searchParams.get("from"), searchParams.get("to")]);
    return { ok: true, json: async () => ({ projects: [] }) };
  });
  await assert.rejects(read({ now: "2026-12-18T20:10:00Z" }), { message: "Neon answered 500 for /consumption_history/v2/projects." });
  up = true;
  const first = await read({ now: "2026-12-18T20:10:00Z" });
  assert.deepEqual(reads, [["daily", "2026-11-13T00:00:00Z", "2026-12-12T00:00:00Z"], ["hourly", "2026-12-12T00:00:00Z", "2026-12-18T21:00:00Z"]]);
  assert.equal(await read({ now: "2026-12-18T20:24:59Z" }), first);
  assert.equal(reads.length, 2);
  await read({ now: "2026-12-18T20:25:00Z" });
  assert.equal(reads.length, 4);
});
