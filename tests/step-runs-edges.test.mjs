// The step runner's refusals, limits and error paths (lib/step-runs.mjs):
// what happens when a key is wrong, a run was replaced, a start or a check
// fails, or a report sends more than it may. The main path is in
// tests/step-runs.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { newRunKey } from "../lib/design-runs.mjs";
import { SPEND_CAP_USD, SpendCapReached } from "../lib/spend-reservation.mjs";
import {
  answeredCard, applyRegisterOps, askNextStepQuestion, checkStepReport, draftFilesOf, fireStepRunner, fixDecision, handOverStepRun, livenessLimits, MAX_FIXES, mergeFiles, projectScopeOf,
  readReportedFiles, receiveStepCheck, receiveStepProgress, receiveStepReport, recordStepAnswer, REPORT_REFUSED, REPORT_REFUSED_AGAIN, restartStepRun, resultOf,
  reviseStepRun, startNextStepRun, startStepRun, STEP_LIMITS, STEP_RESTART, stepAnswerAction, stepRestartAction, stepRunInputs, stepRunKnowledge, stepRunTimedOut, stepStatusText, stepTeam, watchStepRuns,
} from "../lib/step-runs.mjs";

const settings = { task: "trig_0step", token: "start-key", base: "https://karant.example" };
const PROJECT = "acme-shop";
const DOCS = `projects/${PROJECT}/docs/`;
const MINUTE = 60 * 1000;
const { key: KEY, hash: KEY_HASH } = newRunKey((size) => Buffer.alloc(size, 9));

const runRow = (extra = {}) => ({ id: "run-1", project_key: PROJECT, stage: "tor", agent: "tor", workflow: "iso", status: "inputs-read", kind: "first", round: 1, fixes: 0, note: "", draft: "", result: null, error: "", thread_ts: "1.0", channel_id: "C1", workspace_id: "T1", started_by: "U1", status_ts: "", key_hash: KEY_HASH, last_signal_kind: "", ...extra });

// A store that holds one run and its questions, moves them by the same
// "only from these statuses" rule as the database, and keeps every write.
function memoryStore(row, { questions = [], answered = [], latest = null } = {}) {
  const run = { ...row };
  const writes = [];
  return {
    run,
    writes,
    stepRun: async (id) => (id === run.id ? { ...run } : null),
    latestStepRun: async () => ({ ...(latest ?? run) }),
    openStepRuns: async () => (["started", "inputs-read"].includes(run.status) ? [{ ...run }] : []),
    moveStepRun: async (id, { from, to, error, result, stopReason }) => {
      if (id !== run.id || !from.includes(run.status)) return null;
      Object.assign(run, { status: to }, error === undefined ? {} : { error }, result === undefined ? {} : { result });
      writes.push(["move", to, ...(stopReason ? [stopReason] : [])]);
      return { ...run };
    },
    recordStepSignal: async (_id, { kind }) => {
      run.last_signal_kind = kind;
      writes.push(["signal", kind]);
    },
    setStepStatus: async (id, given) => void writes.push(["status", id, given.ts ?? null]),
    answeredStepQuestions: async () => answered,
    stepQuestionsOfRun: async () => questions,
    markStepQuestionAsked: async (id, { messageTs }) => Object.assign(questions.find((question) => question.id === id), { status: "asked", message_ts: messageTs }),
    answerStepQuestion: async (id, { answer, responder }) => {
      const question = questions.find((entry) => entry.id === id && entry.status === "asked");
      return question ? Object.assign(question, { status: "answered", answer, responder }) : null;
    },
  };
}

const adapterFor = (extra = {}) => ({ writable: () => [DOCS], inputs: async () => ({ files: [] }), check: async () => [], open: async () => ({ card: { text: "card" }, number: 7 }), ...extra });
const tor = (content = "# TOR\n") => ({ path: `${DOCS}tor.md`, content });

function thread() {
  const posted = [];
  const edited = [];
  return {
    posted,
    edited,
    post: async (_run, payload) => {
      posted.push(payload);
      return { ts: `${posted.length}00.0` };
    },
    edit: async (_run, ts, payload) => void edited.push({ ts, ...payload }),
  };
}

const neverStarts = async () => assert.fail("no run is started");

test("no route of a run answers a wrong or missing key, and none of them then changes the run", async () => {
  const store = memoryStore(runRow());
  const adapter = adapterFor({ writable: () => assert.fail("not reached"), check: () => assert.fail("not reached"), inputs: () => assert.fail("not reached") });
  const none = { status: 404, body: { error: "no such run" } };
  for (const key of ["", undefined, `${KEY}x`, KEY_HASH]) {
    const call = { store, runId: "run-1", key, adapter, body: { status: "done" } };
    assert.deepEqual(await stepRunInputs({ ...call, team: async () => assert.fail("not reached") }), none);
    assert.deepEqual(await stepRunKnowledge({ ...call, readKnowledge: async () => assert.fail("not reached") }), none);
    assert.deepEqual(await receiveStepProgress(call), none);
    assert.deepEqual(await receiveStepCheck(call), none);
    assert.deepEqual(await receiveStepReport(call), none);
  }
  assert.deepEqual(store.writes, []);
});

test("a replaced run is told to stop on every route; a run that ended another way is told its status", async () => {
  for (const [row, error] of [
    [{ status: "replaced" }, "a newer run replaced this one: stop now"],
    [{ status: "failed", error: "started again" }, "a newer run replaced this one: stop now"],
    [{ status: "failed", error: "checks failed" }, "this run is failed"],
  ]) {
    const store = memoryStore(runRow(row));
    const call = { store, runId: "run-1", key: KEY, adapter: adapterFor(), body: { status: "done" } };
    const refused = { status: 409, body: { error } };
    assert.deepEqual(await stepRunInputs({ ...call, team: async () => ({}) }), refused);
    assert.deepEqual(await stepRunKnowledge({ ...call, readKnowledge: async () => [] }), refused);
    assert.deepEqual(await receiveStepProgress(call), refused);
    assert.deepEqual(await receiveStepCheck(call), refused);
    assert.deepEqual(await receiveStepReport(call), refused);
    assert.deepEqual(store.writes, [], "a refused run gives no sign of life");
  }
});

test("inputs or checks that cannot be read leave the run as it was, so the step runner can try again", async () => {
  const store = memoryStore(runRow({ status: "started" }));
  const call = { store, runId: "run-1", key: KEY };
  const down = async () => { throw new Error("GitHub is down"); };
  assert.deepEqual(await stepRunInputs({ ...call, adapter: adapterFor({ inputs: down }), team: async () => ({}) }), { status: 502, body: { error: "the run's inputs could not be read: GitHub is down. Try again in a minute." } });
  assert.equal((await stepRunInputs({ ...call, adapter: adapterFor(), team: down })).status, 502);
  assert.equal((await receiveStepCheck({ ...call, adapter: adapterFor({ check: down }), body: { files: [tor()] } })).status, 502);
  assert.equal((await receiveStepReport({ ...call, adapter: adapterFor({ check: down }), body: { status: "done", files: [tor()] } })).status, 502);
  assert.equal(store.run.status, "started");
  assert.deepEqual(store.writes, []);
  assert.equal((await receiveStepReport({ ...call, adapter: adapterFor(), body: { status: "done", files: [tor()] } })).status, 202, "the same report is taken once the checks run");
});

test("a step with no packaged knowledge says so and records no sign of life", async () => {
  const store = memoryStore(runRow());
  const answer = await stepRunKnowledge({ store, runId: "run-1", key: KEY, readKnowledge: async () => null });
  assert.deepEqual(answer, { status: 404, body: { error: "no company knowledge is packaged for the tor step" } });
  assert.deepEqual(store.writes, []);
});

test("checks see the draft the run started from with the sent files over it, and a check-in's note is cut to its limit", async () => {
  const store = memoryStore(runRow({ draft: JSON.stringify([tor("old"), { path: `${DOCS}log.md`, content: "log" }]) }));
  let seen = null;
  const adapter = adapterFor({ check: async (_run, files) => { seen = files; return []; } });
  const answer = await receiveStepCheck({ store, runId: "run-1", key: KEY, adapter, body: { files: [tor("new")] } });
  assert.deepEqual(answer, { status: 200, body: { ok: true, problems: [] } });
  assert.deepEqual(seen, [tor("new"), { path: `${DOCS}log.md`, content: "log" }]);
  const notes = [];
  store.recordStepSignal = async (_id, { note }) => notes.push(note);
  await receiveStepProgress({ store, runId: "run-1", key: KEY, body: { note: "n".repeat(STEP_LIMITS.noteChars + 1) } });
  await receiveStepProgress({ store, runId: "run-1", key: KEY, body: null });
  assert.deepEqual(notes, ["n".repeat(STEP_LIMITS.noteChars), ""]);
});

test("a refused report is not stored, and the second refusal in a row is told apart from the first", async () => {
  const store = memoryStore(runRow());
  const call = { store, runId: "run-1", key: KEY, adapter: adapterFor() };
  const bad = { ...call, body: { status: "maybe" } };
  assert.equal((await receiveStepReport(bad)).status, 400);
  assert.equal((await receiveStepReport(bad)).status, 400);
  await receiveStepProgress({ ...call, body: { note: "fixing" } });
  assert.equal((await receiveStepReport(bad)).status, 400);
  assert.deepEqual(store.writes, [["signal", REPORT_REFUSED], ["signal", REPORT_REFUSED_AGAIN], ["signal", "check-in"], ["signal", REPORT_REFUSED]]);
  assert.equal(store.run.result, null);
});

test("of two reports that arrive together only one is stored", async () => {
  const store = memoryStore(runRow());
  let release;
  const bothChecking = new Promise((resolve) => { release = resolve; });
  let waiting = 0;
  const adapter = adapterFor({ check: async () => {
    waiting += 1;
    if (waiting === 2) release();
    await bothChecking;
    return [];
  } });
  const send = (content) => receiveStepReport({ store, runId: "run-1", key: KEY, adapter, body: { status: "done", files: [tor(content)] } });
  const answers = await Promise.all([send("one"), send("two")]);
  assert.deepEqual(answers.map((answer) => answer.status).sort(), [202, 409]);
  const stored = answers.find((answer) => answer.status === 202);
  assert.deepEqual(resultOf(store.run).files, stored.result.files);
});

test("reported files: paths outside the step's folder are refused, and the size limits count bytes at their exact edge", () => {
  const writable = [DOCS, "README.md"];
  for (const path of [`${DOCS}../project.yaml`, `/${DOCS}tor.md`, "..", "README.md/x", "readme.md", `x/${DOCS}tor.md`]) {
    assert.deepEqual(readReportedFiles([{ path, content: "x" }], { writable }), { ok: false, error: `${path} is not a file this step writes: it writes ${writable.join(", ")}` });
  }
  assert.deepEqual(readReportedFiles([{ path: ` ./${DOCS}a..b.md `, content: "x" }], { writable }), { ok: true, files: [{ path: `${DOCS}a..b.md`, content: "x" }] });
  assert.deepEqual(readReportedFiles([{ path: "README.md", content: "a" }, { path: "./README.md", content: "b" }], { writable }), { ok: false, error: "README.md is sent twice" });
  const limits = { ...STEP_LIMITS, files: 2, reportBytes: 6 };
  assert.equal(readReportedFiles([{ path: "a", content: "ก" }, { path: "b", content: "ข" }], { limits }).ok, true, "two Thai letters are 6 bytes");
  assert.deepEqual(readReportedFiles([{ path: "a", content: "ก" }, { path: "b", content: "ขx" }], { limits }), { ok: false, error: "the files are 7 bytes; a run sends at most 6" });
  assert.deepEqual(readReportedFiles([{}, {}, {}], { limits }), { ok: false, error: "a run sends at most 2 files" });
  for (const value of [[null], [{ path: "a" }], [{ path: 1, content: "x" }], [{ path: "a", content: { text: "x" } }]]) assert.deepEqual(readReportedFiles(value), { ok: false, error: "each file needs a path and its content as text" });
  assert.equal(readReportedFiles({ path: "a", content: "x" }).ok, false);
});

test("a report's register changes and commits are limited and cleaned", () => {
  const report = (extra) => checkStepReport({ status: "done", files: [tor()], ...extra });
  const register = (op) => report({ register: [op] });
  const resolve = { op: "resolve", id: "OI-004", decision: "d".repeat(500), question: "Q1" };
  assert.deepEqual(register(resolve).report.register, [resolve]);
  for (const change of [{ decision: "d".repeat(501) }, { decision: " " }, { id: "OI-4" }, { question: "Q0" }, { question: "1" }]) assert.equal(register({ ...resolve, ...change }).ok, false, JSON.stringify(change));
  const add = { op: "add", neededBy: "uat", summary: "s".repeat(300), proposed: "p".repeat(301) };
  assert.deepEqual(register(add).report.register, [{ ...add, proposed: "p".repeat(300) }]);
  assert.deepEqual(register({ ...add, proposed: "  " }).report.register[0].proposed, null);
  assert.equal(register({ ...add, summary: "s".repeat(301) }).ok, false);
  assert.equal(report({ register: { op: "add" } }).ok, false);
  assert.deepEqual(report({ commits: [{ issue: 3, message: ` ${"m".repeat(501)}`, paths: [tor().path] }, { issue: "3", message: "no issue" }] }).report.commits, [
    { issue: 3, message: "m".repeat(500), paths: [tor().path] },
    { issue: null, message: "no issue", paths: [] },
  ]);
  assert.equal(report({ commits: [{ message: "  ", paths: [] }] }).ok, false);
  assert.equal(report({ commits: "all" }).ok, false);
  assert.equal(report({ summary: "s".repeat(STEP_LIMITS.summaryChars + 1) }).report.summary.length, STEP_LIMITS.summaryChars);
});

test("a stored draft or result that cannot be read counts as none", () => {
  for (const draft of [null, "", "{broken", '{"path":"a"}', "null"]) assert.deepEqual(draftFilesOf({ draft }), []);
  assert.deepEqual(draftFilesOf({ draft: JSON.stringify([null, { path: "a" }, { path: "b", content: "" }]) }), [{ path: "b", content: "" }]);
  for (const result of [null, "", "{broken", '"done"', "7"]) assert.equal(resultOf({ result }), null);
  assert.deepEqual(mergeFiles([{ path: "a", content: "1" }, { path: "b", content: "1" }], [{ path: "a", content: "2", extra: true }]), [{ path: "a", content: "2" }, { path: "b", content: "1" }], "a file keeps its place when a later one replaces it");
});

test("a click with a value that is not the card's own means nothing", () => {
  for (const value of [undefined, "", "{broken", "null", '{"q":1,"o":0}', '{"q":"q1","o":"0"}', '{"q":"q1"}']) assert.equal(stepAnswerAction({ actionId: "step_answer_0", value }), null, String(value));
  assert.equal(stepAnswerAction({ actionId: "step_answer_0_x", value: '{"q":"q1","o":0}' }), null);
  for (const value of [undefined, "{broken", '{"run":"r"}', '{"run":1,"project":"p"}']) assert.equal(stepRestartAction({ actionId: STEP_RESTART, value }), null, String(value));
  assert.equal(stepRestartAction({ actionId: "other", value: '{"run":"r","project":"p"}' }), null);
});

test("starting the step runner: an answer that is not JSON still counts, and only a refused key gets the advice about the key", async () => {
  const answering = (status, json) => async () => ({ ok: status < 400, status, json });
  const notJson = async () => { throw new SyntaxError("not JSON"); };
  assert.deepEqual(await fireStepRunner({ settings, text: "x", fetchImpl: answering(200, notJson) }), { sessionUrl: "" });
  await assert.rejects(fireStepRunner({ settings, text: "x", fetchImpl: answering(503, notJson) }), { message: "the step runner could not be started (503)." });
  await assert.rejects(fireStepRunner({ settings, text: "x", fetchImpl: answering(401, notJson) }), (error) => {
    assert.match(error.message, /KARANT_STEP_RUNNER_TOKEN/);
    assert.doesNotMatch(error.message, /start-key/, "the key itself is never in the error");
    return true;
  });
});

test("at the spend cap no run starts: nothing is sent, the step's other runs are not replaced, and the refusal is recorded", async () => {
  const moves = [];
  const store = {
    createStepRun: async (given) => runRow({ id: "run-2", kind: given.kind, status: "started" }),
    spendStanding: async () => ({ period: "2026-12", opening_usd: SPEND_CAP_USD - 1, charged_usd: 0.5, held_usd: 0.5 }),
    internalOrganization: async () => null,
    moveStepRun: async (id, change) => void moves.push([id, change.from, change.to]),
    replaceStepRuns: async () => assert.fail("no run is replaced"),
  };
  await assert.rejects(startStepRun({ store, settings, projectKey: PROJECT, stage: "tor", fetchImpl: neverStarts }), SpendCapReached);
  assert.deepEqual(moves, [["run-2", ["started"], "over-budget"]]);
  await assert.rejects(startStepRun({ store, settings, projectKey: PROJECT, stage: "tor", kind: "again", fetchImpl: neverStarts }), { message: "unknown step run kind: again" });
});

test("a project's organisation is used only when one project has its key, and a record that cannot be read leaves the known workflow", async () => {
  const store = (rows) => ({ projectsByKey: async () => rows, organizationById: async (id) => ({ key: `org-${id}` }) });
  const one = { org_id: 4, workflow_definition: "iso" };
  assert.deepEqual(await projectScopeOf(store([one]), PROJECT), { workflow: "iso", organization: "org-4" });
  assert.deepEqual(await projectScopeOf(store([one]), PROJECT, { workflow: "uiux" }), { workflow: "uiux", organization: "org-4" });
  assert.deepEqual(await projectScopeOf(store([one, { ...one, org_id: 5 }]), PROJECT), { workflow: null, organization: null }, "two projects share the key: neither is guessed");
  const broken = { projectsByKey: async () => { throw new Error("no database"); } };
  assert.deepEqual(await projectScopeOf(broken, PROJECT, { workflow: "iso" }), { workflow: "iso", organization: null });
});

test("the next question waits while one is asked, and a failing run record does not stop it", async () => {
  const slack = thread();
  const waiting = { id: "q2", stage: "tor", position: 2, question: "Languages?", options: "[]", status: "waiting" };
  const asked = { ...waiting, id: "q1", position: 1, status: "asked" };
  assert.equal(await askNextStepQuestion({ store: memoryStore(runRow(), { questions: [asked, waiting] }), run: runRow(), post: slack.post }), null);
  assert.equal(slack.posted.length, 0);
  const store = { ...memoryStore(runRow(), { questions: [{ ...asked, status: "answered" }, waiting] }), addRunMessage: async () => { throw new Error("no record"); } };
  const next = await askNextStepQuestion({ store, run: runRow(), post: slack.post });
  assert.deepEqual({ id: next.id, status: next.status, ts: next.message_ts }, { id: "q2", status: "asked", ts: "100.0" });
});

test("an answer: a blank one records nothing, and the last one of a run that is no longer the newest starts nothing", async () => {
  const slack = thread();
  const question = () => ({ id: "q1", run_id: "run-1", stage: "tor", position: 1, question: "Host?", options: "[]", status: "asked", message_ts: "9.0" });
  const answer = (store, text, startRun = neverStarts) => recordStepAnswer({ store, settings, question: { id: "q1" }, answer: text, responder: "U2", post: slack.post, edit: slack.edit, startRun });
  const blank = [question()];
  assert.deepEqual(await answer(memoryStore(runRow({ status: "questions" }), { questions: blank }), " \n "), { status: "empty" });
  assert.equal(blank[0].status, "asked");
  const old = memoryStore(runRow({ status: "questions" }), { questions: [question()], latest: runRow({ id: "run-2" }) });
  assert.deepEqual(await answer(old, "Us"), { status: "recorded" });
  assert.deepEqual(await answer(memoryStore(runRow({ status: "replaced" }), { questions: [question()] }), "Us"), { status: "recorded" });
  // The next run could not start: the answer stays, and the thread is told.
  const kept = [question()];
  const refused = await answer(memoryStore(runRow({ status: "questions" }), { questions: kept }), "Us", async () => { throw new Error("no room"); });
  assert.deepEqual(refused, { status: "not-continued", reason: "no room" });
  assert.deepEqual([kept[0].status, kept[0].answer], ["answered", "Us"]);
  assert.equal(slack.posted.at(-1).text, "TOR: every answer is in, but the step runner could not be started: no room.");
  assert.match(answeredCard(kept[0], { total: 1 }).blocks[0].text.text, /<@U2>: Us$/);
});

test("a fix run that cannot start ends the reported run with a way to start again, and no card is delivered", async () => {
  const store = memoryStore(runRow({ status: "reported", status_ts: "5.0" }));
  const slack = thread();
  const hand = (row, startRun) => handOverStepRun({ store, settings, run: row, result: { status: "done", files: [tor()], problems: ["tor.md: no scope"] }, adapter: adapterFor({ open: () => assert.fail("not opened") }), post: slack.post, edit: slack.edit, deliver: () => assert.fail("no card"), startRun });
  assert.deepEqual(await hand({ ...store.run }, async () => { throw new Error("no room"); }), { status: "not-fixed" });
  assert.deepEqual([store.run.status, store.run.error], ["failed", "checks failed, and the fix did not start: no room"]);
  assert.equal(slack.edited.at(-1).ts, "5.0", "the run's own status message is edited");
  assert.equal(slack.edited.at(-1).blocks.at(-1).elements[0].action_id, STEP_RESTART);
  assert.equal(slack.posted.length, 0);
  assert.equal(fixDecision(MAX_FIXES - 1, ["p"]).stop, false);
  assert.equal(fixDecision(MAX_FIXES, ["p"]).stop, true);
  store.run.status = "reported";
  assert.deepEqual(await hand({ ...store.run, fixes: MAX_FIXES }, neverStarts), { status: "checks-failed", stopReason: "budget_exhausted" });
});

test("starting a stopped run again: a report that could not be used comes back as a fix with its files, and a run someone else claimed starts nothing", async () => {
  const stopped = memoryStore(runRow({ status: "failed", error: "hand-over: GitHub is down", round: 2, fixes: 1, note: "old note", result: JSON.stringify({ status: "done", files: [tor()] }) }));
  let created;
  const store = {
    ...stopped,
    createStepRun: async (given) => { created = given; return runRow({ id: "run-2", status: "started" }); },
    spendStanding: async () => null,
    replaceStepRuns: async () => [],
  };
  const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({}) });
  assert.equal((await restartStepRun({ store, settings, runId: "run-1", fetchImpl })).id, "run-2");
  assert.deepEqual({ kind: created.kind, round: created.round, fixes: created.fixes, by: created.startedBy, parent: created.parentRunId, draft: JSON.parse(created.draft) }, { kind: "fix", round: 2, fixes: 1, by: "U1", parent: "run-1", draft: [tor()] });
  assert.match(created.note, /\(hand-over: GitHub is down\)/);
  assert.equal(stopped.run.error, "started again", "a late report of the old run is then told to stop");
  await assert.rejects(restartStepRun({ store, settings, runId: "nope", fetchImpl: neverStarts }), { message: "this step run is not known" });
  const taken = { ...store, moveStepRun: async () => null, createStepRun: neverStarts };
  await assert.rejects(restartStepRun({ store: taken, settings, runId: "run-1", fetchImpl: neverStarts }), { message: "this step run was just started again" });
});

test("a revision or an approval starts nothing while the step's run works, and a run past its time no longer blocks one", async () => {
  const at = Date.parse("2026-12-17T10:00:00Z");
  const started = (minutes) => new Date(at - minutes * MINUTE);
  const maxMinutes = livenessLimits("tor").maxMs / MINUTE;
  const statuses = async (started_at) => {
    const store = memoryStore(runRow({ started_at }));
    const common = { store, settings, now: () => at, post: async () => null, startRun: async () => ({ id: "run-2" }) };
    return [(await reviseStepRun({ ...common, decision: { projectId: PROJECT, stage: "tor" } })).status, (await startNextStepRun({ ...common, projectKey: PROJECT, stage: "tor" })).status];
  };
  assert.deepEqual(await statuses(started(maxMinutes)), ["running", "running"]);
  assert.deepEqual(await statuses(started(maxMinutes + 1)), ["sent", "started"]);
  assert.equal(stepRunTimedOut({ status: "inputs-read", stage: "testing", started_at: started(maxMinutes + 1) }, at), false, "testing may work for longer");
  assert.equal(stepRunTimedOut({ status: "questions", stage: "tor", started_at: started(600) }, at), false, "waiting for a person is not working");
});

test("a revision is credited only to a Slack person, else to who started the last run", async () => {
  const startedBy = async (decidedBy) => {
    let given;
    await reviseStepRun({ store: memoryStore(runRow({ status: "handed-over" })), settings, decision: { projectId: PROJECT, stage: "tor", decidedBy }, post: async () => null, startRun: async (input) => { given = input; return { id: "run-2" }; } });
    assert.match(given.note, /Their words: \(none given\)$/);
    return given.startedBy;
  };
  assert.equal(await startedBy("slack:T1:U7"), "U7");
  for (const other of ["github:U7", "slack:T1:u7", "slack:T1:U7 extra", "", undefined]) assert.equal(await startedBy(other), "U1", String(other));
});

test("the watch: a restart that fails is said as stopped, an unchanged status is not sent again, and a run with no thread is only recorded", async () => {
  const at = Date.parse("2026-12-17T10:00:00Z");
  const row = runRow({ status: "started", started_at: new Date(at - 6 * MINUTE) });
  const slack = thread();
  const failing = memoryStore(row);
  assert.deepEqual(await watchStepRuns({ store: failing, ...slack, now: at, restart: async () => { throw new Error("no key"); } }), [{ run: "run-1", state: "not-started" }]);
  assert.equal(failing.run.status, "not-started");
  assert.equal(slack.posted.length, 1);
  assert.equal(slack.posted[0].blocks.at(-1).elements[0].action_id, STEP_RESTART);
  const silent = memoryStore({ ...row, thread_ts: "" });
  assert.deepEqual(await watchStepRuns({ store: silent, ...slack, now: at, restart: neverStarts }), [{ run: "run-1", state: "not-started" }]);
  assert.equal(silent.run.status, "not-started");
  const waiting = { ...row, started_at: new Date(at - MINUTE) };
  const status_text = stepStatusText(waiting, { state: "starting", started: at - MINUTE, last: at - MINUTE });
  assert.deepEqual(await watchStepRuns({ store: memoryStore({ ...waiting, status_text }), ...slack, now: at }), []);
  // A report that arrived between reading the run and stopping it wins.
  const raced = { ...memoryStore(row), moveStepRun: async () => null };
  assert.deepEqual(await watchStepRuns({ store: raced, ...slack, now: at, restart: neverStarts }), []);
  assert.equal(slack.posted.length, 1, "nothing more was said");
});

test("a resolve by someone the answer does not name is refused, and so is every answer when nobody may decide", () => {
  const ops = [{ op: "add", neededBy: "uat", summary: "Test data" }, { op: "resolve", id: "OI-001", decision: "Yes", question: "Q1" }];
  const answered = [{ answer: "Yes", responder: "", answered_at: "2026-12-10T13:00:00Z" }];
  assert.throws(() => applyRegisterOps("", { projectId: PROJECT, stage: "tor", ops, answered, workers: ["U1"] }), { message: "OI-001 is resolved with an answer from an unknown person, who may not decide in this project" });
  assert.throws(() => applyRegisterOps("", { projectId: PROJECT, stage: "tor", ops, answered: [{ ...answered[0], responder: "U1" }] }), /U1, who may not decide/, "with no list of workers nobody may decide");
});

test("a step's team: a skill the harness lacks is left out, the platform agent's own skill wins, and an unknown setting for a delegate agent becomes inherit", () => {
  const harness = {
    agent: "tor", step: "tor", core: "Do it.", instructions: {},
    skills: { own: { source: "---\ndescription: From the harness.\n---\nHarness text." } },
    subagents: { checker: "---\nname: checker\ndescription: Checks.\nmodel: something-else\n---\nCheck it." },
  };
  const variant = { core: "@step", instructions: [], skills: ["own", "missing"], subagents: ["checker"] };
  const built = stepTeam({ harness, variant, stage: "tor", agentSkills: { own: { description: "Its\n  own.", content: "Own text." } } });
  assert.deepEqual(built.skills, [{ name: "own", files: [{ path: "SKILL.md", content: '---\nname: own\ndescription: "Its own."\n---\n\nOwn text.\n' }] }]);
  assert.deepEqual(built.subagents, [{ name: "checker", description: "Checks.", content: '---\nname: checker\ndescription: "Checks."\nmodel: inherit\n---\n\nCheck it.\n' }]);
});
