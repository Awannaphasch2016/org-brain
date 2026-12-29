// What the TOR step's adapter gives a step run and refuses it
// (lib/step-tor.mjs), then the edges of the two modules a step run meets
// around it: the gate lock (lib/gate-lock.mjs) and the shared run request
// and record (lib/step-execution.mjs). GitHub is a fake throughout.
import assert from "node:assert/strict";
import test from "node:test";
import { buildDecision, renderDecisionComment } from "../lib/gate-decision.mjs";
import { latestGateCard, pendingGate, waitingCard } from "../lib/gate-lock.mjs";
import { validateIntake } from "../lib/intake-validate.mjs";
import { parseOpenItems, renderOpenItems } from "../lib/open-items.mjs";
import { endRecord, loopFailures, runStep, stepRunRecord, stepRunRequest } from "../lib/step-execution.mjs";
import { TOR_STRUCTURE, torStepAdapter, torWritable } from "../lib/step-tor.mjs";

const PROJECT = "acme-shop";
const DOCS = `projects/${PROJECT}/docs`;
const REGISTER = `projects/${PROJECT}/open-items.md`;
const RUN = Object.freeze({ project_key: PROJECT, stage: "tor", started_by: "U0PERSON1", draft: null });
const FILES = [
  { path: `${DOCS}/tor.md`, content: "# TOR" },
  { path: `${DOCS}/tor-analysis.md`, content: "# Analysis" },
  { path: `${DOCS}/tor-elicitation-log.md`, content: "# Log" },
];
const register = (summary) => renderOpenItems(PROJECT, [{ id: "OI-001", neededBy: "tor", status: "open", summary, proposed: null, raisedIn: "tor" }]);

// An adapter over fakes that keeps every call it makes to them.
function adapterWith({ pull = null, loaded = { files: {}, sha: "sha-1" }, defaultBranch = "main", grant = { ok: true, grant: "grant-1" }, current = null, knowledge = "# Structure" } = {}) {
  const calls = { load: [], open: [], findOpen: [], readText: [], knowledge: [] };
  const client = { owner: "o", repo: "r", request: async (method, path) => (assert.deepEqual([method, path], ["GET", "/repos/o/r"]), { default_branch: defaultBranch }) };
  const adapter = torStepAdapter({
    createClient: async (key) => (assert.equal(key, PROJECT), client),
    workersOf: async () => ["U0PERSON1", "U0PERSON2"],
    knowledgeText: async (path) => (calls.knowledge.push(path), knowledge),
    now: () => new Date("2026-12-28T09:05:07.123Z"),
    load: async (_client, options) => (calls.load.push(options), loaded),
    open: async (_client, options) => (calls.open.push(options), { card: { id: "card" }, number: 12 }),
    grant: async (_client, projectId) => (assert.equal(projectId, PROJECT), grant),
    findOpen: async (_client, options) => (calls.findOpen.push(options), pull),
    readText: async (_client, path, ref) => (calls.readText.push([path, ref]), current),
  });
  return { adapter, calls };
}

test("a TOR run may write its three documents and nothing else", () => {
  assert.deepEqual(torWritable(PROJECT), FILES.map((file) => file.path));
  assert.deepEqual(adapterWith().adapter.writable(RUN), torWritable(PROJECT));
});

test("the inputs come from the default branch, or from the step's open pull request, checked for the person who started the run", async () => {
  const first = adapterWith({ loaded: { files: { [REGISTER]: register("Hosting") }, sha: "sha-1" } });
  const inputs = await first.adapter.inputs(RUN);
  assert.deepEqual(first.calls.load, [{ projectId: PROJECT, ref: "main", userId: "U0PERSON1", allowedUserIds: ["U0PERSON1", "U0PERSON2"] }]);
  assert.deepEqual(first.calls.findOpen, [{ branchPrefix: `tor/${PROJECT}/` }]);
  assert.deepEqual([inputs.ref, inputs.pr, inputs.register.map((item) => [item.id, item.summary])], ["sha-1", null, [["OI-001", "Hosting"]]]);

  const revision = adapterWith({ pull: { branch: `tor/${PROJECT}/20261228T000000Z`, number: 7 }, loaded: { files: {} } });
  const again = await revision.adapter.inputs({ ...RUN, started_by: "" });
  assert.deepEqual([revision.calls.load[0].ref, revision.calls.load[0].userId], [`tor/${PROJECT}/20261228T000000Z`, null], "an empty starter is nobody, not a person named ''");
  assert.deepEqual(again, { files: [], register: [], ref: null, pr: 7 });
});

test("a person who may not work in the project gets a stop that names them, and none of the files", async () => {
  const loaded = { denied: true, reason: "not a member", files: { [`${DOCS}/tor.md`]: "secret" } };
  assert.deepEqual(await adapterWith({ loaded }).adapter.inputs(RUN), { stop: `the project's files were not loaded: the person who started this run (U0PERSON1) may not work in project ${PROJECT} (not a member)` });
  assert.match((await adapterWith({ loaded }).adapter.inputs({ ...RUN, started_by: null })).stop, /\(nobody\)/);
  assert.deepEqual(await adapterWith({ loaded: { stop: true, reason: "too many files", files: {} } }).adapter.inputs(RUN), { stop: "the project's files were not loaded: too many files" });
});

test("without a default branch or the structure guideline the step stops instead of guessing", async () => {
  await assert.rejects(adapterWith({ defaultBranch: "" }).adapter.inputs(RUN), /has no default branch/);
  const { adapter, calls } = adapterWith({ knowledge: null });
  await assert.rejects(adapter.check(RUN, FILES), /is not in the TOR step's company knowledge/);
  await assert.rejects(adapter.open(RUN, { files: FILES }, { answered: [] }), /is not in the TOR step's company knowledge/);
  assert.deepEqual(calls.knowledge, [TOR_STRUCTURE, TOR_STRUCTURE]);
  assert.deepEqual(calls.open, [], "no pull request is opened");
});

test("the check gives the validator each document in its own place, and answers with every problem it finds", async () => {
  const { adapter } = adapterWith();
  // Each document holds something the validator looks for only in its place.
  const [tor, analysis, elicitationLog] = ["# TOR\n\n- IS-001 Order form\n- OS-001 Payments\n", "# Analysis\n\n## Extraction\n", "# Log\n\n## TEL-001\n"];
  const documents = [tor, analysis, elicitationLog];
  const errorsOf = (first, second, third) => validateIntake({ tor: first, analysis: second, elicitationLog: third, structureMarkdown: "# Structure" }).errors;
  const expected = errorsOf(tor, analysis, elicitationLog);
  for (const swapped of [[analysis, tor, elicitationLog], [elicitationLog, analysis, tor], [tor, elicitationLog, analysis], [analysis, elicitationLog, tor], [elicitationLog, tor, analysis]]) {
    assert.notDeepEqual(errorsOf(...swapped), expected, "another order gives other errors");
  }
  assert.deepEqual(await adapter.check(RUN, FILES.map(({ path }, index) => ({ path, content: documents[index] }))), expected);
  const none = await adapter.check(RUN, []);
  assert.deepEqual(none, errorsOf("", "", ""));
  assert.notDeepEqual(none, [], "a run that sends no documents does not pass");
});

test("without a write grant no pull request is opened", async () => {
  const { adapter, calls } = adapterWith({ grant: { ok: false, reason: "the TOR is already approved" } });
  await assert.rejects(adapter.open(RUN, { files: FILES }, { answered: [] }), { message: "the TOR is already approved" });
  assert.deepEqual(calls.open, []);
});

test("a finished run opens its pull request with the three documents; with no register change the register is not read or sent", async () => {
  const { adapter, calls } = adapterWith();
  assert.deepEqual(await adapter.open(RUN, { files: FILES, register: [] }, { answered: [] }), { card: { id: "card" }, number: 12, url: null });
  assert.deepEqual(calls.open, [{ projectId: PROJECT, openItems: "", stamp: "20261228T090507Z", grant: "grant-1", baseBranch: "main", structureMarkdown: "# Structure", tor: "# TOR", analysis: "# Analysis", elicitationLog: "# Log" }]);
  assert.deepEqual(calls.readText, []);
});

test("a register change starts from the open pull request's register, so what that branch holds is kept", async () => {
  const ops = [{ op: "add", neededBy: "srs", summary: "Sign-in" }];
  const { adapter, calls } = adapterWith({ pull: { branch: "tor-branch", number: 7 }, current: register("Hosting") });
  await adapter.open(RUN, { files: FILES, register: ops }, { answered: [] });
  assert.deepEqual(calls.readText, [[REGISTER, "tor-branch"]]);
  assert.deepEqual(parseOpenItems(calls.open[0].openItems).map((item) => [item.id, item.summary, item.neededBy, item.raisedIn]), [["OI-001", "Hosting", "tor", "tor"], ["OI-002", "Sign-in", "srs", "tor"]]);

  const fresh = adapterWith();
  await fresh.adapter.open(RUN, { files: FILES, register: ops }, { answered: [] });
  assert.deepEqual(fresh.calls.readText, [[REGISTER, "main"]]);
  assert.deepEqual(parseOpenItems(fresh.calls.open[0].openItems).map((item) => item.id), ["OI-001"], "a project with no register gets one");
});

// --- the gate lock ---------------------------------------------------------------

const HEAD = "b".repeat(40);
const BOT = "factory-bot[bot]";
const CARD = { text: "TOR: ready for your decision (pull request #41)", bot_id: "B1", ts: "41.0" };

function github({ comments = [], pull = { number: 41, state: "open", head: { sha: HEAD } }, error = null, origin } = {}) {
  return {
    owner: "o",
    repo: "r",
    ...(origin ? { origin } : {}),
    identity: { botLogin: BOT },
    async request(_method, path) {
      if (error) throw error;
      if (path === "/repos/o/r/pulls/41") return pull;
      if (path === "/repos/o/r/issues/41/comments") return comments;
      return [];
    },
  };
}

function decisionBy(login, pr = 41) {
  const decision = buildDecision({ projectId: PROJECT, stage: "tor", repo: "o/r", pr, headSha: HEAD, action: "approve", decidedBy: "slack:T:U0CFRUV378D", decidedAt: "2026-12-02T19:00:00.000Z", slack: { channel: "C1", ts: "1", verification: "hmac", requestTimestamp: "1" }, idempotencyKey: "k" });
  return { body: renderDecisionComment(decision, "bot"), user: { login } };
}

test("a gate stays locked when someone other than the gate identity posts a decision, or the decision is for another pull request", async () => {
  const waiting = { pr: 41, headSha: HEAD, cardTs: "41.0" };
  assert.equal(await pendingGate(github({ comments: [decisionBy(BOT)] }), [CARD]), null);
  assert.deepEqual(await pendingGate(github({ comments: [decisionBy("somebody")] }), [CARD]), waiting);
  assert.deepEqual(await pendingGate(github({ comments: [decisionBy(BOT, 40)] }), [CARD]), waiting);
});

test("a pull request the project's own repository does not have is no gate; every other GitHub failure is thrown", async () => {
  const missing = new Error("GitHub GET /repos/o/r/pulls/41 failed (404): Not Found");
  assert.equal(await pendingGate(github({ error: missing, origin: "registry" }), [CARD]), null);
  await assert.rejects(pendingGate(github({ error: missing }), [CARD]), missing, "in the platform's own repository a missing pull request is an error");
  const down = new Error("GitHub GET /repos/o/r/pulls/41 failed (502): Bad Gateway");
  await assert.rejects(pendingGate(github({ error: down, origin: "registry" }), [CARD]), down);
});

test("the card is found by the app's own message, whichever field marks it, and only as a whole card text", () => {
  for (const mark of [{ bot_id: "B1" }, { botId: "B1" }, { isBot: true }, { isMe: true }]) assert.deepEqual(latestGateCard([{ text: CARD.text, ...mark }]), { pr: 41, ts: null });
  assert.equal(latestGateCard([{ ...CARD, text: `${CARD.text} was approved` }]), null);
  for (const nothing of [null, undefined, [], [null]]) assert.equal(latestGateCard(nothing), null);
});

test("the waiting card is looked up by its thread and read in its own project's repository; without a registry nothing waits", async () => {
  const asked = [];
  const row = { project_key: PROJECT, stage: "tor", pr: "41", head_sha: "a".repeat(40), repo: "", message_ts: "41.0" };
  const registry = { open: async (where) => (asked.push(where), row) };
  const createClient = async (target) => (asked.push(target), github());
  assert.deepEqual(await waitingCard({ registry, createClient, channelId: "C1", threadTs: "1.0" }), { pr: 41, headSha: HEAD, cardTs: "41.0", projectId: PROJECT, stage: "tor", repo: null });
  assert.deepEqual(asked, [{ channelId: "C1", threadTs: "1.0" }, { projectId: PROJECT, repo: null }]);
  assert.equal(await waitingCard({ registry: null, createClient: () => assert.fail("made a client"), channelId: "C1", threadTs: "1.0" }), null);
});

// --- the run request and record -----------------------------------------------------

const VARIANT = { core: "web-core", instructions: ["a"], skills: ["b"], subagents: ["c"], model: null, subagentModels: {}, loop: { grader: "g" } };
const request = (overrides = {}) => stepRunRequest({ projectId: "shop-1", step: "uiux", variant: VARIANT, ...overrides });

test("a run request is refused for a project id that could leave the projects folder, for no harness, and for a loop with no graders", () => {
  for (const projectId of ["a/b", "Shop", "-shop", "", null, undefined]) assert.throws(() => request({ projectId }), /is not a project id/, String(projectId));
  assert.throws(() => request({ variant: null }), /names no grade-refine loop/);
  assert.throws(() => request({ variant: { ...VARIANT, loop: { grader: "g", graders: 0 } } }), /loop graders must be a whole number/);
});

test("a run request with only what is required has empty lists and nulls", () => {
  const bare = request({ revisionReason: "" });
  assert.deepEqual([bare.kind, bare.revisionReason, bare.artifact, bare.inputs, bare.branch, bare.harnessFingerprint], ["first", null, { files: [], folders: [], document: null }, [], { base: null, run: null }, null]);
});

test("with no executor for the mechanism the run stops, and an executor's own error reaches the caller", async () => {
  for (const executors of [undefined, {}, { "eve-agent": null }]) {
    const ran = await runStep({ request: request(), executors });
    assert.deepEqual([ran.outcome, ran.failures.length, ran.failures[0].code], [null, 1, "mechanism-unavailable"]);
  }
  const lost = new Error("connection lost");
  await assert.rejects(runStep({ request: request(), executors: { "eve-agent": async () => Promise.reject(lost) } }), lost);
});

test("an unjudged round is recorded with no total, and each failure has a reason even when none was given", () => {
  const outcome = { status: "stopped", rounds: [{ round: 1, grades: [{ verdict: null }, null, { verdict: "PASS" }], result: { judged: false, total: 4 } }, { round: 2 }], selected: null, stop: null };
  const failures = loopFailures(outcome);
  assert.deepEqual(failures, [
    { code: "grader-failed", round: 1, detail: "no structured verdict" },
    { code: "round-unjudged", round: 1, detail: "too few usable verdicts" },
  ]);
  const record = stepRunRecord({ request: request(), ran: { mechanism: "eve-agent", outcome, failures } });
  assert.deepEqual(record.rounds, [1, 2].map((round) => ({ round, snapshot: null, judged: false, total: null, passed: false })));
  assert.deepEqual([record.status, record.keptRound, record.stop], ["stopped", null, "no structured verdict"], "with no stop reason, the first failure explains the end");
});

test("a run's duration is never negative, and is unknown when either time is", () => {
  const started = { startedAt: "2026-12-09T10:00:00.000Z" };
  assert.equal(endRecord(started, "2026-12-09T09:59:59.000Z").durationMs, 0, "clocks of two machines may differ");
  assert.equal(endRecord(started, "not a time").durationMs, null);
  assert.equal(endRecord({}, "2026-12-09T10:00:00.000Z").durationMs, null);
});
