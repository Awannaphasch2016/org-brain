// Owner, 2026-12-10: "Apply the V1 approach, which uses Claude Routines for
// agent calls, to every step in the ISO workflow that requires agentic
// work." A step set to the step runner (harness/bindings.mjs) is done by a
// Claude Code routine that reads its inputs from karant.ai with a one-time
// key and reports files or questions back; karant.ai asks the questions in
// the thread, checks the files with the step's own validators, and opens the
// pull request and posts the card with the functions the Eve tools use
// (docs/agent-architecture/iso-step-runner.md).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { addOpenItem, parseOpenItems, renderOpenItems } from "../lib/open-items.mjs";
import { PHASE_REQUEST_URL } from "../lib/orchestrator.mjs";
import { deliverRecordedRevision, REVISION_DELIVERED_KIND } from "../lib/revision-delivery.mjs";
import { stepKnowledge, stepKnowledgePaths } from "../lib/step-knowledge.mjs";
import {
  answersForRun, applyRegisterOps, checkStepReport, fireStepRunner, handOverStepRun, livenessLimits, MAX_FIXES, NOT_SET_UP, optionAnswer, optionNeedsText, typedLabel,
  projectStepRoutine, questionCard, readReportedFiles, receiveStepCheck, receiveStepProgress, receiveStepReport, recordStepAnswer,
  resolvedStep, restartStepRun, reviseStepRun, STEP_PATH, STEP_PUBLIC_PATH, STEP_RESTART, STEP_RUNNER, stepAnswerAction, stepRunActive, stepMayUseRunner, stepRestartAction,
  stepRoutineOf, stepRunGuide, stepRunInputs, stepRunKnowledge, stepRunnerSettings, stepStartText, stepTeam, startingStepText, startNextStepRun, startStepRun,
  REPORT_REFUSED, STEP_LIMITS, stoppedStepNotice, watchStepRuns,
} from "../lib/step-runs.mjs";
import { TOR_STRUCTURE, torStepAdapter, torWritable } from "../lib/step-tor.mjs";
import { platformFixture } from "./platform-harness.mjs";

const settings = { task: "trig_0step", token: "start-key", base: "https://karant.example" };
const fixedRandom = (size) => Buffer.alloc(size, 9);
const PROJECT = "acme-shop";
const DOCS = `projects/${PROJECT}/docs`;
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

// Claude Code's start address, in memory.
function routine({ status = 200 } = {}) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init, text: JSON.parse(init.body ?? "{}").text ?? "" });
    return { ok: status < 400, status, json: async () => (status < 400 ? { claude_code_session_url: `https://claude.ai/code/session_${calls.length}` } : { error: { message: "refused" } }) };
  };
  // The run key the latest start sent.
  const keyOf = (index = calls.length - 1) => calls[index].text.match(/Run key \(send as "Authorization: Bearer <key>" on every call\): (\S+)/)[1];
  const startRun = (input) => startStepRun({ ...input, fetchImpl, random: fixedRandom });
  return { calls, fetchImpl, keyOf, startRun };
}

// A step whose adapter is in memory: what it was asked to do is kept.
function memoryAdapter({ files = [{ path: `projects/${PROJECT}/project.yaml`, content: "id: acme-shop\n" }], problems = () => [], stop = null } = {}) {
  const opened = [];
  return {
    opened,
    writable: () => torWritable(PROJECT),
    inputs: async (run) => (stop ? { stop } : { files: [...files, ...JSON.parse(run.draft || "[]")], register: [{ id: "OI-001", neededBy: "tor", status: "open", summary: "Hosting" }] }),
    check: async (_run, given) => problems(given),
    open: async (run, result, extra) => {
      opened.push({ run, result, extra });
      return { card: { text: "TOR approval card", blocks: [] }, number: 12 };
    },
  };
}

const team = async () => ({ instructions: "Do the TOR.", skills: [{ name: "draft-tor", files: [{ path: "SKILL.md", content: "---\nname: draft-tor\n---\nDraft." }] }], subagents: [], knowledge: ["manifest.json"] });

// Slack, in memory: every message posted or edited in a run's thread.
function thread() {
  const posted = [];
  const edited = [];
  let next = 100;
  return {
    posted,
    edited,
    post: async (run, payload) => {
      posted.push({ run: run.id, ...payload });
      next += 1;
      return { ok: true, ts: `${next}.0` };
    },
    edit: async (run, ts, payload) => {
      edited.push({ run: run.id, ts, ...payload });
      return { ok: true };
    },
  };
}

async function started(store, extra = {}) {
  const service = routine();
  const run = await startStepRun({ store, settings, projectKey: PROJECT, stage: "tor", workflow: "iso", threadTs: "1.0", channelId: "C1", workspaceId: "T1", startedBy: "U1", fetchImpl: service.fetchImpl, random: fixedRandom, ...extra });
  return { run, key: service.keyOf(), service };
}

const doneReport = (extra = {}) => ({
  status: "done",
  files: [
    { path: `${DOCS}/tor.md`, content: "# TOR\n" },
    { path: `${DOCS}/tor-analysis.md`, content: "# Analysis\n" },
    { path: `${DOCS}/tor-elicitation-log.md`, content: "# Log\n" },
  ],
  summary: "Drafted the TOR.",
  ...extra,
});

test("the step runner is set up from karant.ai's environment, and the TOR is the step it does", () => {
  assert.equal(stepRunnerSettings({}), null);
  assert.equal(stepRunnerSettings({ KARANT_STEP_RUNNER_TASK: "nope", KARANT_STEP_RUNNER_TOKEN: "k" }), null);
  assert.deepEqual(stepRunnerSettings({ KARANT_STEP_RUNNER_TASK: "trig_0step", KARANT_STEP_RUNNER_TOKEN: ' "Bearer sk-ant-oat01-x" ' }), { task: "trig_0step", token: "sk-ant-oat01-x", base: new URL(PHASE_REQUEST_URL).origin });
  assert.equal(stepRunnerSettings({ KARANT_STEP_RUNNER_TASK: "trig_0step", KARANT_STEP_RUNNER_TOKEN: "k", KARANT_PUBLIC_URL: "https://preview.example/" }).base, "https://preview.example");
  assert.equal(STEP_RUNNER, "step-runner");
  assert.equal(stepRoutineOf("tor", { workflow: "iso" }), "step-runner");
  assert.equal(stepRoutineOf("srs", { workflow: "iso" }), null, "the other ISO steps stay on Eve until their adapters are built");
  assert.equal(stepRoutineOf("nope", { workflow: "iso" }), null);
  assert.equal(STEP_PATH, "/eve/v1/steps/runs");
  assert.equal(STEP_PUBLIC_PATH, "/eve/specification/v1/steps/runs", "production sends /eve/specification/v1/... to the specification agent");
});

test("a project's step is looked up with its own workflow and organisation", async () => {
  const { store } = await platformFixture();
  assert.equal(await projectStepRoutine({ store, stage: "tor", projectKey: "nobody-knows" }), "step-runner", "the TOR has one variant, so no record is needed");
  assert.equal(await projectStepRoutine({ store: null, stage: "srs", projectKey: PROJECT, workflow: "iso" }), null);
});

test("starting a run records it, replaces the step's older runs, and starts the routine with only addresses and the key", async () => {
  const { store } = await platformFixture();
  await assert.rejects(startStepRun({ store, settings: null, projectKey: PROJECT, stage: "tor" }), new RegExp(NOT_SET_UP.slice(0, 30)));
  await assert.rejects(startStepRun({ store, settings, projectKey: PROJECT, stage: "nope" }), /there is no step nope/);
  const first = await started(store);
  assert.deepEqual({ status: first.run.status, kind: first.run.kind, agent: first.run.agent, round: first.run.round, session: first.run.session_url }, { status: "started", kind: "first", agent: "tor", round: 1, session: "https://claude.ai/code/session_1" });
  const call = first.service.calls[0];
  assert.equal(call.url, "https://api.anthropic.com/v1/claude_code/routines/trig_0step/fire");
  assert.equal(call.init.headers.authorization, "Bearer start-key");
  assert.equal(call.init.headers["anthropic-beta"], "experimental-cc-routine-2026-04-01");
  const at = `https://karant.example/eve/specification/v1/steps/runs/${first.run.id}`;
  assert.equal(call.text, [
    `Karant step run ${first.run.id}: the TOR step (tor) of project ${PROJECT} (first).`,
    `Inputs: GET ${at}/inputs`,
    `Knowledge: GET ${at}/knowledge`,
    `Progress: POST ${at}/progress`,
    `Check: POST ${at}/check`,
    `Report: POST ${at}/report`,
    `Run key (send as "Authorization: Bearer <key>" on every call): ${first.key}`,
  ].join("\n"));
  assert.equal(call.text, stepStartText({ runId: first.run.id, key: first.key, base: settings.base, projectKey: PROJECT, stage: "tor", kind: "first" }));
  assert.doesNotMatch(call.text, /files|register|questions/, "the start message carries addresses and the key, no project content");
  assert.notEqual(first.run.key_hash, first.key, "only the key's fingerprint is stored");
  // A newer run of the step replaces the older one, and drops its open questions.
  await store.moveStepRun(first.run.id, { from: ["started"], to: "questions", result: JSON.stringify({ status: "questions", files: [], questions: [] }) });
  await store.addStepQuestions(first.run.id, { projectKey: PROJECT, stage: "tor", channelId: "C1", threadTs: "1.0", questions: [{ question: "Hosting?", options: [] }] });
  const second = await started(store);
  assert.equal((await store.stepRun(first.run.id)).status, "replaced");
  assert.deepEqual((await store.stepQuestionsOfRun(first.run.id)).map((row) => row.status), ["dropped"]);
  assert.equal((await store.latestStepRun(PROJECT, "tor")).id, second.run.id);
  // A refused start is recorded as failed, and says why.
  await assert.rejects(startStepRun({ store, settings, projectKey: PROJECT, stage: "tor", fetchImpl: routine({ status: 403 }).fetchImpl, random: fixedRandom }), /refused the start key: generate a new token on the Karant step runner routine/);
  assert.equal((await store.latestStepRun(PROJECT, "tor")).status, "failed");
  await assert.rejects(fireStepRunner({ settings, text: "x", fetchImpl: routine({ status: 500 }).fetchImpl }), /could not be started \(500: refused\)/);
});

test("the inputs answer only the run's key, hold the step's instructions and the project's files, and are the first sign of life", async () => {
  const { store } = await platformFixture();
  const { run, key } = await started(store);
  const adapter = memoryAdapter();
  assert.equal((await stepRunInputs({ store, runId: run.id, key: "wrong", adapter, team })).status, 404);
  assert.equal((await stepRunInputs({ store, runId: "not-a-run", key, adapter, team })).status, 404);
  const answer = await stepRunInputs({ store, runId: run.id, key, adapter, team });
  assert.equal(answer.status, 200);
  assert.deepEqual(Object.keys(answer.body), ["run", "project", "workflow", "step", "kind", "round", "instructions", "skills", "subagents", "files", "writable", "knowledge", "register", "questions", "note", "limits"]);
  assert.deepEqual(answer.body.step, { id: "tor", title: "TOR" });
  assert.equal(answer.body.instructions, "Do the TOR.");
  assert.deepEqual(answer.body.writable, [`${DOCS}/tor.md`, `${DOCS}/tor-analysis.md`, `${DOCS}/tor-elicitation-log.md`]);
  assert.deepEqual(answer.body.questions, []);
  assert.equal(answer.body.limits.questionsPerRound, 5);
  const now = await store.stepRun(run.id);
  assert.deepEqual({ status: now.status, signal: now.last_signal_kind }, { status: "inputs-read", signal: "inputs read" });
  // A run that cannot do its step is told why, and is recorded as failed so
  // its thread can be told.
  const other = await started(store);
  const stopped = await stepRunInputs({ store, runId: other.run.id, key: other.key, adapter: memoryAdapter({ stop: "the person who started this run may not work in project acme-shop" }), team });
  assert.equal(stopped.status, 409);
  assert.match(stopped.body.error, /may not work in project acme-shop\. Stop now: report nothing\./);
  assert.equal(stopped.stopped.status, "failed");
  const unknownScope = await started(store);
  const refused = await stepRunInputs({ store, runId: unknownScope.run.id, key: unknownScope.key, adapter: memoryAdapter(), team: async () => ({ stop: "karant.ai cannot tell which workflow project acme-shop uses" }) });
  assert.equal(refused.status, 409);
  // A replaced run is told to stop.
  assert.equal((await stepRunInputs({ store, runId: run.id, key, adapter, team })).status, 409);
});

test("the step's company knowledge is the one its Eve agent has, read all at once", async () => {
  const { store } = await platformFixture();
  const { run, key } = await started(store);
  const files = await stepKnowledge("tor");
  assert.ok(files.some((file) => file.path === TOR_STRUCTURE), "the TOR structure guideline the checks use is packaged");
  assert.ok(files.some((file) => file.path === "manifest.json"));
  assert.ok(files.every((file) => !file.path.startsWith("projects/")), "no project's files are company knowledge");
  assert.deepEqual(await stepKnowledgePaths("tor"), files.map((file) => file.path));
  assert.equal(await stepKnowledge("specification"), null, "only steps the step runner does are packaged for it");
  const answer = await stepRunKnowledge({ store, runId: run.id, key, readKnowledge: stepKnowledge });
  assert.equal(answer.status, 200);
  assert.equal(answer.body.files.length, files.length);
  assert.equal((await stepRunKnowledge({ store, runId: run.id, key: "x", readKnowledge: stepKnowledge })).status, 404);
  const prepare = await read("scripts/prepare-knowledge.mjs");
  assert.match(prepare, /generated\/step-knowledge|"step-knowledge"/);
  assert.match(await read(".gitignore"), /^generated\/step-knowledge\/$/m, "the packaged knowledge is generated, not committed");
});

test("check-ins and checks are signs of life; a run called stopped comes back when it checks in", async () => {
  const { store } = await platformFixture();
  const { run, key } = await started(store);
  const adapter = memoryAdapter({ problems: (files) => (files.some((file) => file.path.endsWith("tor.md") && file.content.includes("TBD")) ? ["tor.md: the scope is TBD"] : []) });
  await stepRunInputs({ store, runId: run.id, key, adapter, team });
  assert.equal((await receiveStepProgress({ store, runId: run.id, key, body: { note: "  drafting   the scope " } })).status, 202);
  assert.equal((await store.stepRun(run.id)).progress_note, "drafting the scope");
  await store.moveStepRun(run.id, { from: ["inputs-read"], to: "disconnected", error: "no sign of life" });
  assert.equal((await receiveStepProgress({ store, runId: run.id, key, body: { note: "back" } })).status, 202);
  assert.equal((await store.stepRun(run.id)).status, "inputs-read");
  const outside = await receiveStepCheck({ store, runId: run.id, key, body: { files: [{ path: `projects/${PROJECT}/project.yaml`, content: "x" }] }, adapter });
  assert.equal(outside.status, 400);
  assert.match(outside.body.error, /is not a file this step writes/);
  assert.equal((await receiveStepCheck({ store, runId: run.id, key, body: { files: [{ path: `${DOCS}/../x.md`, content: "x" }] }, adapter })).status, 400);
  const checked = await receiveStepCheck({ store, runId: run.id, key, body: { files: [{ path: `${DOCS}/tor.md`, content: "Scope: TBD" }] }, adapter });
  assert.deepEqual(checked, { status: 200, body: { ok: false, problems: ["tor.md: the scope is TBD"] } });
  assert.match((await store.stepRun(run.id)).progress_note, /found 1 problem/);
});

test("a report is read strictly: questions are 2 or 3 options or open, register changes rest on answers, and files stay in the step's own paths", () => {
  const writable = torWritable(PROJECT);
  const fails = (body, pattern) => {
    const checked = checkStepReport(body, { writable });
    assert.equal(checked.ok, false, JSON.stringify(body));
    assert.match(checked.error, pattern);
  };
  fails(null, /not a JSON object/);
  fails({ status: "maybe" }, /status must be "done" or "questions"/);
  fails({ status: "questions" }, /needs at least one question/);
  fails({ status: "done", questions: [{ question: "Q?" }] }, /has no questions/);
  fails({ status: "questions", questions: [{ question: "Q?", options: [{ label: "Only one" }] }] }, /2 or 3, or none/);
  fails({ status: "questions", questions: Array.from({ length: 6 }, () => ({ question: "Q?" })) }, /at most 5 questions/);
  fails({ status: "done", files: [{ path: "projects/other/docs/tor.md", content: "x" }] }, /not a file this step writes/);
  fails({ status: "done", files: [{ path: `${DOCS}/tor.md`, content: "a" }, { path: `${DOCS}/tor.md`, content: "b" }] }, /is sent twice/);
  fails({ status: "done", register: [{ op: "add", neededBy: "someday", summary: "x" }] }, /needs the phase that needs it/);
  fails({ status: "done", register: [{ op: "resolve", id: "OI-001", decision: "Yes" }] }, /names the answered question it rests on/);
  fails({ status: "done", register: [{ op: "delete", id: "OI-001" }] }, /each register operation is/);
  fails({ status: "done", files: [{ path: `${DOCS}/tor.md`, content: "x" }], commits: [{ message: "m", paths: ["elsewhere.md"] }] }, /only paths the report sends/);
  const checked = checkStepReport({ status: "questions", questions: [{ question: "Who hosts it?", options: [{ label: "The client (Recommended)", description: "They run servers." }, { label: "Us" }] }], register: [{ op: "add", neededBy: "uat", summary: "Test data" }] }, { writable });
  assert.equal(checked.ok, true);
  assert.deepEqual(checked.report.register, [{ op: "add", neededBy: "uat", summary: "Test data", proposed: null }]);
  assert.deepEqual(readReportedFiles(undefined), { ok: true, files: [] });
});

test("a report is stored once; questions keep the draft, and done is checked again by karant.ai", async () => {
  const { store } = await platformFixture();
  const { run, key } = await started(store);
  const adapter = memoryAdapter({ problems: (files) => (files.find((file) => file.path.endsWith("/tor.md"))?.content.includes("TBD") ? ["tor.md: the scope is TBD"] : []) });
  await stepRunInputs({ store, runId: run.id, key, adapter, team });
  const asked = await receiveStepReport({ store, runId: run.id, key, adapter, body: { status: "questions", files: [{ path: `${DOCS}/tor.md`, content: "# Draft\n" }], questions: [{ question: "Who hosts it?", options: [{ label: "The client" }, { label: "Us" }] }, { question: "Which languages?" }] } });
  assert.equal(asked.status, 202);
  assert.equal(asked.run.status, "questions");
  assert.deepEqual(asked.result.files, [{ path: `${DOCS}/tor.md`, content: "# Draft\n" }]);
  assert.equal((await receiveStepReport({ store, runId: run.id, key, adapter, body: doneReport() })).status, 409, "a run reports once");
  // A resolve may name only an answered question.
  const next = await started(store);
  await stepRunInputs({ store, runId: next.run.id, key: next.key, adapter, team });
  const unanswered = await receiveStepReport({ store, runId: next.run.id, key: next.key, adapter, body: doneReport({ register: [{ op: "resolve", id: "OI-001", decision: "The client hosts it", question: "Q1" }] }) });
  assert.equal(unanswered.status, 400);
  assert.match(unanswered.body.error, /OI-001 names Q1, which nobody answered/);
  const done = await receiveStepReport({ store, runId: next.run.id, key: next.key, adapter, body: doneReport({ files: [{ path: `${DOCS}/tor.md`, content: "Scope: TBD" }] }) });
  assert.equal(done.status, 202);
  assert.deepEqual(done.body.problems, ["tor.md: the scope is TBD"], "the step runner learns what karant.ai's checks found");
  assert.equal(done.run.status, "reported");
  // A late report from a run karant.ai had called stopped is still used.
  const late = await started(store);
  await store.moveStepRun(late.run.id, { from: ["started"], to: "disconnected", error: "quiet" });
  assert.equal((await receiveStepReport({ store, runId: late.run.id, key: late.key, adapter, body: doneReport() })).status, 202);
});

test("questions are asked one at a time; the first answer counts, and the last one starts a run with every answer", async () => {
  const { store } = await platformFixture();
  const service = routine();
  const slack = thread();
  const { run, key } = await started(store);
  const adapter = memoryAdapter();
  await stepRunInputs({ store, runId: run.id, key, adapter, team });
  const reported = await receiveStepReport({ store, runId: run.id, key, adapter, body: { status: "questions", files: [{ path: `${DOCS}/tor.md`, content: "# Draft\n" }], questions: [{ question: "Who hosts it?", options: [{ label: "The client (Recommended)", description: "Their servers." }, { label: "Us", description: "Ours." }] }, { question: "Which languages does the site need?" }] } });
  const handed = await handOverStepRun({ store, settings, run: reported.run, result: reported.result, adapter, post: slack.post, edit: slack.edit, deliver: async () => assert.fail("no card for questions"), startRun: service.startRun });
  assert.equal(handed.status, "asked");
  assert.match(slack.posted[0].text, /TOR: the step runner needs 2 answers before it can go on/);
  const card = slack.posted[1];
  assert.match(card.text, /TOR: question 1 of 2: Who hosts it\?/);
  const buttons = card.blocks.filter((block) => block.accessory?.type === "button").map((block) => block.accessory);
  assert.deepEqual(buttons.map((button) => [button.action_id, button.text.text, button.style ?? null]), [["step_answer_0", "Choose this", "primary"], ["step_answer_1", "Choose this", null]]);
  assert.match(JSON.stringify(card.blocks), /1\. The client\*  ·  _Recommended_\\nTheir servers\./);
  const [first, second] = await store.stepQuestionsOfRun(run.id);
  assert.deepEqual(stepAnswerAction({ actionId: buttons[1].action_id, value: buttons[1].value }), { question: first.id, option: 1 });
  assert.equal(stepAnswerAction({ actionId: "approve", value: "{}" }), null);
  assert.equal(optionAnswer(first, 1), "Us");
  assert.equal(slack.posted.length, 2, "the second question waits for the first answer");
  // org-brain-ui #104: the web reads the run record, so the question is kept there too, with its options.
  const kept = (await store.runMessages(PROJECT, { after: 0, limit: 50 })).filter((row) => row.kind === "question");
  assert.equal(kept.length, 1);
  assert.match(kept[0].body, /TOR: question 1 of 2\nWho hosts it\?/);
  assert.deepEqual(kept[0].structured, { interactionId: first.id, options: [{ id: "0", label: "The client (Recommended)", description: "Their servers.", verdict: "recommended" }, { id: "1", label: "Us", description: "Ours." }] });
  const recorded = await recordStepAnswer({ store, settings, question: first, answer: "Us", responder: "U2", post: slack.post, edit: slack.edit, startRun: service.startRun });
  assert.equal(recorded.status, "asked-next");
  assert.match(slack.edited.at(-1).text, /answered by <@U2>: Us/, "the card shows who answered and what");
  assert.match(slack.posted.at(-1).text, /question 2 of 2: Which languages does the site need\?/);
  assert.match(slack.posted.at(-1).blocks.at(-1).elements[0].text, /Reply in this thread with your answer/);
  assert.equal((await recordStepAnswer({ store, settings, question: first, answer: "The client", responder: "U3", post: slack.post, edit: slack.edit, startRun: service.startRun })).status, "already-answered");
  const last = await recordStepAnswer({ store, settings, question: await store.stepQuestion(second.id), answer: "Thai and English", responder: "U3", post: slack.post, edit: slack.edit, startRun: service.startRun });
  assert.equal(last.status, "continued");
  assert.deepEqual({ kind: last.run.kind, round: last.run.round, by: last.run.started_by }, { kind: "continue", round: 2, by: "U3" });
  assert.deepEqual(JSON.parse(last.run.draft), [{ path: `${DOCS}/tor.md`, content: "# Draft\n" }], "the next run starts from the draft");
  assert.match(slack.posted.at(-1).text, /every answer is in, so the step runner goes on with them/);
  // The next run's inputs hold every answer, with who gave it and when.
  const inputs = await stepRunInputs({ store, runId: last.run.id, key: service.keyOf(), adapter, team });
  assert.deepEqual(inputs.body.questions.map(({ id, answer, responder }) => ({ id, answer, responder })), [{ id: "Q1", answer: "Us", responder: "U2" }, { id: "Q2", answer: "Thai and English", responder: "U3" }]);
  assert.match(inputs.body.questions[0].answeredAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.ok(inputs.body.files.some((file) => file.path === `${DOCS}/tor.md` && file.content === "# Draft\n"));
  assert.deepEqual(answersForRun([]), []);
});

test("a done report goes through karant.ai's checks: problems start a fix run, at most twice; a clean draft is opened and its card delivered", async () => {
  const { store, db } = await platformFixture();
  const service = routine();
  const slack = thread();
  const problems = ["tor.md: the scope is TBD"];
  const adapter = memoryAdapter({ problems: (files) => (files.find((file) => file.path.endsWith("/tor.md"))?.content.includes("TBD") ? problems : []) });
  let { run, key } = await started(store);
  const delivered = [];
  const deliver = async (given) => delivered.push(given);
  for (let attempt = 1; attempt <= MAX_FIXES; attempt += 1) {
    await stepRunInputs({ store, runId: run.id, key, adapter, team });
    const reported = await receiveStepReport({ store, runId: run.id, key, adapter, body: doneReport({ files: [{ path: `${DOCS}/tor.md`, content: "Scope: TBD" }] }) });
    const handed = await handOverStepRun({ store, settings, run: reported.run, result: reported.result, adapter, post: slack.post, edit: slack.edit, deliver, startRun: service.startRun });
    assert.equal(handed.status, "fixing");
    assert.deepEqual({ kind: handed.run.kind, fixes: handed.run.fixes }, { kind: "fix", fixes: attempt });
    assert.match(handed.run.note, /Karant's checks found these problems[\s\S]*- tor\.md: the scope is TBD/);
    run = handed.run;
    key = service.keyOf();
  }
  await stepRunInputs({ store, runId: run.id, key, adapter, team });
  const stuck = await receiveStepReport({ store, runId: run.id, key, adapter, body: doneReport({ files: [{ path: `${DOCS}/tor.md`, content: "Scope: TBD" }] }) });
  assert.equal((await handOverStepRun({ store, settings, run: stuck.run, result: stuck.result, adapter, post: slack.post, edit: slack.edit, deliver, startRun: service.startRun })).status, "checks-failed");
  assert.equal((await store.stepRun(run.id)).status, "failed");
  // W2-1: the fix loop's cap ended the run, and its run record says so.
  assert.deepEqual((await db.query("select status, stop_reason from runs where id = $1", [run.id])).rows[0], { status: "stopped", stop_reason: "budget_exhausted" });
  const notice = slack.posted.at(-1) ?? slack.edited.at(-1);
  assert.ok([...slack.posted, ...slack.edited].some((message) => /still found problems after 2 fixes/.test(message.text)), JSON.stringify(notice));
  // A clean report is opened with the step's own opener, and its card delivered.
  const clean = await started(store);
  await stepRunInputs({ store, runId: clean.run.id, key: clean.key, adapter, team });
  const reported = await receiveStepReport({ store, runId: clean.run.id, key: clean.key, adapter, body: doneReport() });
  const handed = await handOverStepRun({ store, settings, run: reported.run, result: reported.result, adapter, post: slack.post, edit: slack.edit, deliver, startRun: service.startRun });
  assert.deepEqual(handed, { status: "handed-over", pr: 12 });
  assert.equal(adapter.opened.length, 1);
  assert.deepEqual(adapter.opened[0].extra, { answered: [] });
  assert.deepEqual(delivered.map((given) => given.cards[0].text), ["TOR approval card"]);
  assert.equal((await store.stepRun(clean.run.id)).status, "handed-over");
  // A failure to open is said in the thread, with Start the step again.
  const broken = await started(store);
  const failing = { ...adapter, open: async () => { throw new Error("TOR is not open for drafting"); } };
  await stepRunInputs({ store, runId: broken.run.id, key: broken.key, adapter: failing, team });
  const failed = await receiveStepReport({ store, runId: broken.run.id, key: broken.key, adapter: failing, body: doneReport() });
  assert.equal((await handOverStepRun({ store, settings, run: failed.run, result: failed.result, adapter: failing, post: slack.post, edit: slack.edit, deliver, startRun: service.startRun })).status, "failed");
  const said = slack.posted.at(-1);
  assert.match(said.text, /could not put the draft in the project's repository: TOR is not open for drafting/);
  assert.equal(said.blocks.at(-1).elements[0].action_id, STEP_RESTART);
});

test("the register: items are added with the step, and resolved only by the person whose answer a report names", () => {
  const empty = renderOpenItems(PROJECT, []);
  const withItem = addOpenItem(empty, PROJECT, { neededBy: "tor", summary: "Who hosts the site", proposed: null, raisedIn: "tor" }).text;
  const answered = [{ question: "Who hosts it?", answer: "Us", responder: "U0WORKER2", answered_at: new Date("2026-12-10T13:00:00Z") }];
  const text = applyRegisterOps(withItem, { projectId: PROJECT, stage: "tor", ops: [{ op: "resolve", id: "OI-001", decision: "We host it", question: "Q1" }, { op: "add", neededBy: "uat", summary: "Test data for UAT", proposed: "Anonymised orders" }], answered, workers: ["U0WORKER2"] });
  const items = parseOpenItems(text);
  assert.deepEqual(items.map(({ id, status, decidedBy, raisedIn }) => ({ id, status, decidedBy, raisedIn })), [
    { id: "OI-001", status: "resolved", decidedBy: "U0WORKER2 2026-12-10", raisedIn: "tor" },
    { id: "OI-002", status: "open", decidedBy: null, raisedIn: "tor" },
  ]);
  assert.throws(() => applyRegisterOps(withItem, { projectId: PROJECT, stage: "tor", ops: [{ op: "resolve", id: "OI-001", decision: "x", question: "Q1" }], answered, workers: ["U0OTHER9"] }), /an answer from U0WORKER2, who may not decide in this project/);
  assert.throws(() => applyRegisterOps(withItem, { projectId: PROJECT, stage: "tor", ops: [{ op: "resolve", id: "OI-001", decision: "x", question: "Q2" }], answered, workers: ["U0WORKER2"] }), /Q2, which nobody answered/);
  assert.equal(applyRegisterOps("", { projectId: PROJECT, stage: "tor", ops: [], answered: [], workers: [] }), empty);
});

test("the phase watch reads each run's signs of life: it starts a run that never started once more, then says it stopped", async () => {
  const { store } = await platformFixture();
  const service = routine();
  const slack = thread();
  const { run } = await started(store);
  await store.setStepStatus(run.id, { ts: "50.0", text: "starting" });
  const limits = livenessLimits("tor");
  const later = (minutes) => Date.now() + minutes * 60 * 1000;
  const restart = (stopped) => restartStepRun({ store, settings, runId: stopped.id, auto: true, fetchImpl: service.fetchImpl, random: fixedRandom });
  assert.deepEqual((await watchStepRuns({ store, post: slack.post, edit: slack.edit, restart, now: later(1) })).map((change) => change.state), ["starting"]);
  assert.match(slack.edited.at(-1).text, /TOR: waiting for the step runner to start \(asked at/);
  assert.equal((await store.stepRun(run.id)).status, "started", "a run just started is waited for");
  const changes = await watchStepRuns({ store, post: slack.post, edit: slack.edit, restart, now: later(6) });
  assert.deepEqual(changes.map((change) => change.state), ["not-started"]);
  assert.equal((await store.stepRun(run.id)).status, "failed", "the stopped run is claimed");
  const again = await store.latestStepRun(PROJECT, "tor");
  assert.equal(again.auto_restart, true);
  assert.match(slack.edited.at(-1).text, /did not start the first time, so karant\.ai asked it once more/);
  await watchStepRuns({ store, post: slack.post, edit: slack.edit, restart, now: later(13) });
  const notice = slack.edited.at(-1);
  assert.match(notice.text, /TOR for `acme-shop` stopped: the step runner never started, twice/);
  assert.equal(notice.blocks.at(-1).elements[0].action_id, STEP_RESTART);
  assert.deepEqual(stepRestartAction({ actionId: STEP_RESTART, value: notice.blocks.at(-1).elements[0].value }), { run: again.id, project: PROJECT });
  assert.equal(limits.maxMs, 60 * 60 * 1000);
  assert.equal(livenessLimits("implementation").maxMs, 120 * 60 * 1000, "the code steps may work for longer");
});

test("a working run's status message follows its check-ins, and one that goes quiet is called stopped with a way to start it again", async () => {
  const { store } = await platformFixture();
  const slack = thread();
  const { run, key } = await started(store);
  await stepRunInputs({ store, runId: run.id, key, adapter: memoryAdapter(), team });
  await receiveStepProgress({ store, runId: run.id, key, body: { note: "interviewing the TOR" } });
  await watchStepRuns({ store, post: slack.post, edit: slack.edit, now: Date.now() + 60 * 1000 });
  assert.match(slack.posted.at(-1).text, /TOR: the step runner is working\. Latest: interviewing the TOR\./);
  await watchStepRuns({ store, post: slack.post, edit: slack.edit, now: Date.now() + 7 * 60 * 1000 });
  assert.match(slack.edited.at(-1).text, /no news from the step runner since/);
  await watchStepRuns({ store, post: slack.post, edit: slack.edit, now: Date.now() + 16 * 60 * 1000 });
  assert.match(slack.edited.at(-1).text, /stopped: the step runner stopped responding: no sign of life for 15 minutes/);
  assert.equal((await store.stepRun(run.id)).status, "disconnected");
  // Only the step's newest run is started again, and only once.
  const service = routine();
  const again = await restartStepRun({ store, settings, runId: run.id, startedBy: "U5", fetchImpl: service.fetchImpl, random: fixedRandom });
  assert.deepEqual({ kind: again.kind, by: again.started_by }, { kind: "first", by: "U5" });
  await assert.rejects(restartStepRun({ store, settings, runId: run.id, fetchImpl: service.fetchImpl, random: fixedRandom }), /a newer run of this step has started since/);
  await assert.rejects(restartStepRun({ store, settings, runId: again.id, fetchImpl: service.fetchImpl, random: fixedRandom }), /this step run is started, so it is not started again/);
  assert.match(stoppedStepNotice(again, "over-time").text, /has worked for 60 minutes without finishing/);
});

test("Request revision on a step-runner step's card starts the step runner again with the reviewer's words, and its delivery is recorded", async () => {
  const { store } = await platformFixture();
  const service = routine();
  const posts = [];
  const post = async (payload) => {
    posts.push(payload);
    return { ts: "77.0" };
  };
  const decision = { projectId: PROJECT, stage: "tor", pr: 12, reason: "Add the mobile app to the scope", decidedBy: "slack:T1:U7", idempotencyKey: "rev-1" };
  assert.deepEqual(await reviseStepRun({ store: null, settings: null, decision, post }), { status: "no-runner" });
  const { run } = await started(store);
  assert.equal((await reviseStepRun({ store, settings, decision, post, startRun: service.startRun })).status, "running", "a run that is working is not replaced");
  await store.moveStepRun(run.id, { from: ["started"], to: "handed-over" });
  const sent = await reviseStepRun({ store, settings, decision, post, startRun: service.startRun });
  assert.equal(sent.status, "sent");
  assert.deepEqual({ kind: sent.run.kind, by: sent.run.started_by, thread: sent.run.thread_ts }, { kind: "revision", by: "U7", thread: "1.0" });
  assert.match(sent.run.note, /Request revision on the TOR approval card on pull request #12\. Their words: Add the mobile app to the scope/);
  assert.equal((await store.stepRun(sent.run.id)).status_ts, "77.0", "the message that says so becomes the run's status");
  // The revision path records the delivery on the pull request, as for an agent.
  const comments = [];
  const client = { owner: "o", repo: "r", request: async (method, path, options) => {
    if (method === "POST" && path.endsWith("/issues/12/comments")) comments.push(options.body.body);
    return {};
  } };
  const delivered = await deliverRecordedRevision({ slack: async () => ({ ok: true, ts: "1" }), channelId: "C1", threadTs: "1.0", threadMessages: [], decision: { ...decision, headSha: "a".repeat(40) }, createClient: async () => client, reviseStep: async () => ({ status: "sent", run: { id: "run-9" } }) });
  assert.equal(delivered.status, "sent");
  assert.match(comments[0], new RegExp(REVISION_DELIVERED_KIND));
  assert.match(comments[0], /"agent": "step-runner"/);
  const eve = await deliverRecordedRevision({ slack: async () => ({ ok: true }), channelId: "C1", threadTs: "1.0", threadMessages: [], decision: { ...decision, stage: "srs" }, createClient: async () => client, reviseStep: async () => ({ status: "not-step-runner" }) });
  assert.equal(eve.status, "no-session", "a step its Eve agent does is revised as before");
});

test("Reject draft on a step-runner Project plan card starts a fresh attempt: the run is told its pull request is closed, and the thread says a new one follows", async () => {
  const { store } = await platformFixture();
  const service = routine();
  const posts = [];
  const post = async (payload) => {
    posts.push(payload);
    return { ts: "78.0" };
  };
  const decision = { projectId: PROJECT, stage: "project-plan", action: "reject-draft", pr: 14, reason: "Plan two cycles, not three", decidedBy: "slack:T1:U7", idempotencyKey: "rej-1" };
  assert.deepEqual(await reviseStepRun({ store: null, settings: null, decision, post }), { status: "no-runner" });
  assert.match(posts.at(-1).text, /^The rejection is recorded, .* to make a fresh attempt at the Project plan\.$/);
  const { run } = await started(store, { stage: "project-plan" });
  await store.moveStepRun(run.id, { from: ["started"], to: "handed-over" });
  const sent = await reviseStepRun({ store, settings, decision, post, startRun: service.startRun });
  assert.equal(sent.status, "sent");
  assert.deepEqual({ kind: sent.run.kind, stage: sent.run.stage, by: sent.run.started_by }, { kind: "revision", stage: "project-plan", by: "U7" });
  assert.match(sent.run.note, /pressed Reject draft on the Project plan approval card on pull request #14: that pull request is closed, nothing in it was merged, and its draft is not among your inputs\./);
  assert.match(sent.run.note, /Their words: Plan two cycles, not three$/);
  const status = JSON.stringify(posts.at(-1));
  assert.match(status, /The rejection went to the step runner, which makes a fresh attempt at the Project plan on a new pull request\./);
  assert.doesNotMatch(status, /on its open pull request/, "the rejected pull request is closed: nothing revises it");
  const failed = await reviseStepRun({ store: { latestStepRun: async () => null }, settings, decision, post, startRun: async () => { throw new Error("routine refused the key"); } });
  assert.equal(failed.status, "failed");
  assert.equal(posts.at(-1).text, "The rejection is recorded, but the step runner could not be started for a fresh attempt at the Project plan: routine refused the key.");
});

test("an approval that moves a project to a step-runner step starts the step runner there, and a run that is working is left alone", async () => {
  assert.equal(stepMayUseRunner("tor"), true);
  assert.equal(stepMayUseRunner("srs"), false, "a step no harness variant gives to the step runner needs no look at the project's record");
  // harness/resolved.json is keyed by agent: a step whose agent has another
  // name is found by its step, not missed (project-plan: project-planner).
  for (const stage of ["tor", "project-plan", "srs", "architecture", "planning", "implementation", "testing", "uat", "release", "closure"]) assert.equal(resolvedStep(stage)?.step, stage, stage);
  assert.equal(resolvedStep("project-planner"), null, "an agent's name is not a step");
  // Owner, 2026-12-10: the ISO steps with a built adapter run on the step
  // runner; closure only in the ISO workflow.
  for (const stage of ["tor", "project-plan", "planning", "closure"]) assert.equal(stepRoutineOf(stage, { workflow: "iso" }), STEP_RUNNER, stage);
  for (const stage of ["srs", "architecture", "implementation", "testing", "uat", "release"]) assert.equal(stepRoutineOf(stage, { workflow: "iso" }), null, stage);
  for (const workflow of ["uiux-v1", "uiux"]) assert.equal(stepRoutineOf("closure", { workflow }), null, `closure in ${workflow} stays with its Eve agent`);
  assert.equal(stepRoutineOf("closure"), null, "closure in a workflow that is not known: the Eve path stops and says why");
  const { store } = await platformFixture();
  const service = routine();
  const posts = [];
  const post = async (payload) => {
    posts.push(payload);
    return { ts: "88.0" };
  };
  const step = { projectKey: PROJECT, stage: "tor", workflow: "iso", channelId: "C1", threadTs: "1.0", workspaceId: "T1", startedBy: "U0CFRUV378D", post };
  assert.deepEqual(await startNextStepRun({ ...step, store: null, settings }), { status: "no-runner" });
  assert.match(posts.at(-1).text, /^TOR did not start: the step runner keeps its runs in the platform database/);
  const first = await startNextStepRun({ ...step, store, settings, startRun: service.startRun });
  assert.equal(first.status, "started");
  assert.deepEqual({ kind: first.run.kind, by: first.run.started_by, thread: first.run.thread_ts, channel: first.run.channel_id, workflow: first.run.workflow }, { kind: "first", by: "U0CFRUV378D", thread: "1.0", channel: "C1", workflow: "iso" });
  assert.equal(posts.at(-1).text, startingStepText("tor"));
  assert.equal((await store.stepRun(first.run.id)).status_ts, "88.0", "the message that says so becomes the run's status");
  const again = await startNextStepRun({ ...step, store, settings, startRun: service.startRun });
  assert.deepEqual({ status: again.status, run: again.run.id }, { status: "running", run: first.run.id });
  assert.equal(service.calls.length, 1, "the same approval twice starts one run");
  // A start Claude Code refuses is said, with Start the step again.
  await store.moveStepRun(first.run.id, { from: ["started"], to: "handed-over" });
  const refused = routine({ status: 401 });
  const failed = await startNextStepRun({ ...step, store, settings, startRun: refused.startRun });
  assert.equal(failed.status, "failed");
  assert.match(posts.at(-1).text, /^TOR for `acme-shop` did not start: the step runner could not be started \(401: refused\)/);
  assert.equal(posts.at(-1).blocks.at(-1).block_id, "step_restart");
  const slack = await read("agents/specification/agent/channels/slack.ts");
  assert.match(slack, /const text = startingStepText\(step\.stage\);/, "Setup's first step says the same");
  const gate = await read("lib/slack-gate.ts");
  assert.match(gate, /post: \(payload: GatePost\) => post\(ctx, payload\),\n\s+\}\);/, "the gate chain can post the run's status message");
  assert.match(gate, /if \(chain\.stepRun\) return;/, "a step-runner step gets no Eve hand-over");
});

test("a run is told the step's own instructions, skills and team, and how each of its Eve tools is done in a run", () => {
  const harness = {
    agent: "tor",
    step: "tor",
    core: "---\nnote: x\n---\nYou draft the TOR. Call load_tor_workspace first.",
    instructions: { "slack-writing": "Write plainly." },
    skills: {
      "draft-tor": { source: "---\ndescription: Draft the TOR: every section.\n---\n\n# Draft the TOR\nWrite it.", files: { "examples/one.md": "Example" } },
      unused: { source: "---\ndescription: Not bound.\n---\nNo.", files: {} },
    },
    subagents: {},
  };
  const variant = { core: "@step", instructions: ["slack-writing"], skills: ["draft-tor"], subagents: [] };
  const built = stepTeam({ harness, variant, stage: "tor", agentSkills: { "load-knowledge": { description: "Load the approved knowledge.", content: "# Load knowledge\n\nRead /workspace/knowledge/manifest.json." } } });
  assert.match(built.instructions, /^You draft the TOR\. Call load_tor_workspace first\.\n\nWrite plainly\.\n\n## How this run works/);
  assert.match(built.instructions, /\| `load_tor_workspace` \| Already done: the project's files are in your folder/);
  assert.match(built.instructions, /\| `ask_question` \| Never wait for an answer\./);
  assert.match(built.instructions, /\| `knowledge` \| Not available in this run/);
  assert.deepEqual(built.skills.map((skill) => skill.name), ["load-knowledge", "draft-tor"]);
  assert.equal(built.skills[1].files[0].content, '---\nname: draft-tor\ndescription: "Draft the TOR: every section."\n---\n\n# Draft the TOR\nWrite it.\n', "a Claude Code skill file, with its name");
  assert.deepEqual(built.skills[1].files[1], { path: "examples/one.md", content: "Example" });
  assert.deepEqual(built.subagents, []);
  assert.throws(() => stepRunGuide("architecture", "architecture"), /no tool table for the architecture agent/);
});

test("the TOR adapter does what the TOR agent's tools do, with the same functions", async () => {
  const requests = [];
  const client = { owner: "o", repo: "r", request: async (method, path) => {
    requests.push(`${method} ${path}`);
    return { default_branch: "main" };
  } };
  const knowledge = await stepKnowledge("tor");
  const knowledgeText = async (path) => knowledge.find((file) => file.path === path)?.content ?? null;
  const loads = [];
  const opens = [];
  const register = addOpenItem(renderOpenItems(PROJECT, []), PROJECT, { neededBy: "tor", summary: "Who hosts the site", proposed: null, raisedIn: "tor" }).text;
  const adapter = torStepAdapter({
    createClient: async () => client,
    workersOf: async () => ["U1", "U0WORKER2"],
    knowledgeText,
    now: () => new Date("2026-12-10T14:00:00.000Z"),
    findOpen: async () => ({ number: 12, url: "https://github.com/o/r/pull/12", branch: `tor/${PROJECT}/20261210T130000Z`, headSha: "b".repeat(40) }),
    load: async (_client, input) => {
      loads.push(input);
      return input.userId === "U1" ? { denied: false, stop: false, sha: "b".repeat(40), files: { [`projects/${PROJECT}/project.yaml`]: "id: acme-shop\n", [`projects/${PROJECT}/open-items.md`]: register, [`${DOCS}/tor.md`]: "# From the branch\n" } } : { denied: true, stop: true, reason: "not-allowed" };
    },
    readText: async () => register,
    grant: async () => ({ ok: true, grant: { agent: "tor", projectId: PROJECT, branchPrefix: `tor/${PROJECT}/` } }),
    open: async (_client, input) => {
      opens.push(input);
      return { number: 12, url: "https://github.com/o/r/pull/12", card: { text: "card" } };
    },
  });
  const run = { project_key: PROJECT, stage: "tor", started_by: "U1", workspace_id: "T1", draft: JSON.stringify([{ path: `${DOCS}/tor.md`, content: "# From the last run\n" }]) };
  const inputs = await adapter.inputs(run);
  assert.equal(loads[0].ref, `tor/${PROJECT}/20261210T130000Z`, "read at the step's open pull request, as a revision is");
  assert.deepEqual(loads[0].allowedUserIds, ["U1", "U0WORKER2"]);
  assert.equal(inputs.files.find((file) => file.path === `${DOCS}/tor.md`).content, "# From the last run\n", "the draft is kept over the branch");
  assert.deepEqual(inputs.register.map((item) => item.id), ["OI-001"]);
  assert.match((await adapter.inputs({ ...run, started_by: "U9" })).stop, /the person who started this run \(U9\) may not work in project acme-shop/);
  const problems = await adapter.check(run, []);
  assert.ok(problems.length > 0, "an empty draft fails validate_intake's checks");
  const answered = [{ question: "Who hosts it?", answer: "Us", responder: "U0WORKER2", answered_at: new Date("2026-12-10T13:00:00Z") }];
  const opened = await adapter.open(run, { files: doneReport().files, register: [{ op: "resolve", id: "OI-001", decision: "We host it", question: "Q1" }] }, { answered });
  assert.deepEqual(opened, { card: { text: "card" }, number: 12, url: "https://github.com/o/r/pull/12" });
  assert.deepEqual({ tor: opens[0].tor, analysis: opens[0].analysis, log: opens[0].elicitationLog, stamp: opens[0].stamp, base: opens[0].baseBranch }, { tor: "# TOR\n", analysis: "# Analysis\n", log: "# Log\n", stamp: "20261210T140000Z", base: "main" });
  assert.equal(parseOpenItems(opens[0].openItems)[0].decidedBy, "U0WORKER2 2026-12-10", "the register is committed with the decision of the person who answered, on the day they answered");
  assert.match(opens[0].structureMarkdown, /\S/, "the structure guideline comes from the packaged knowledge, not the disk");
  await adapter.open(run, { files: doneReport().files, register: [] }, { answered: [] });
  assert.equal(opens[1].openItems, "", "a report that changes no item commits no register");
  const refused = torStepAdapter({ createClient: async () => client, workersOf: async () => [], knowledgeText, grant: async () => ({ ok: false, reason: "TOR is not open for drafting" }) });
  await assert.rejects(refused.open(run, { files: [], register: [] }, { answered: [] }), /TOR is not open for drafting/);
});

test("karant.ai's routes, the Slack channel and the phase watch use the step runner", async () => {
  const routes = await read("agents/specification/agent/channels/steps.ts");
  for (const route of ["GET(`${STEP_PATH}/:runId/inputs`", "GET(`${STEP_PATH}/:runId/knowledge`", "POST(`${STEP_PATH}/:runId/progress`", "POST(`${STEP_PATH}/:runId/check`", "POST(`${STEP_PATH}/:runId/report`"]) {
    assert.ok(routes.includes(route), route);
  }
  assert.match(routes, /waitUntil\(handOverStep\(store, run, result\)\)/, "the step runner is answered before the hand-over");
  const slack = await read("agents/specification/agent/channels/slack.ts");
  assert.match(slack, /if \(await onStepRunner\(first\.id, made\.projectId, made\.workflow\)\)/, "Setup starts a step-runner step on the step runner");
  assert.match(slack, /const stepAnswer = stepAnswerAction\(action\);/);
  assert.match(slack, /const stepRestart = stepRestartAction\(action\);/);
  assert.match(slack, /threadToStepRunner\(/, "a thread message of a step-runner step reaches no model");
  const watch = await read("agents/specification/agent/schedules/phase-watch.ts");
  assert.match(watch, /watchStepRuns\(\{/);
  const runtime = await read("lib/harness-runtime.ts");
  assert.match(runtime, /variant\?\.execution\?\.mechanism === "claude-harness" && !isSlackTurn\(text\)/, "the Eve agent never does a step-runner step instead");
  const card = questionCard({ id: "q", stage: "tor", position: 1, question: "Open question?", options: "[]" }, { total: 1 });
  assert.equal(card.blocks.some((block) => block.type === "actions"), false, "an open question has no buttons");
});

// Closure, lunch-poll-runner-1 (2026-12-12): "Production is live: reply with
// its https address" was recorded as the answer on the press, so the address
// was never given. An option that asks for typed text waits for the reply.
test("an option that asks the person to type something waits for their reply", () => {
  for (const label of ["Production is live: reply with its https address", "Production is live: type its full https address", "Production was not deployed: type the reason", "Lengthen the restore window (say how long)"]) assert.ok(typedLabel(label), label);
  for (const label of ["Keep the 6-hour restore window (Recommended)", "Both confirmed (Recommended)", "Accept the fixed-clock tests only", "Close it as a workflow gap"]) assert.ok(!typedLabel(label), label);
  const checked = checkStepReport({ status: "questions", questions: [{ question: "Production address?", options: [{ label: "It is live: give the address", typed: true }, { label: "Production was not deployed: type the reason" }, { label: "Not decided yet" }] }] }, { writable: torWritable(PROJECT) });
  assert.ok(checked.ok, checked.error);
  const row = { id: "q1", stage: "closure", position: 1, question: "Production address?", options: JSON.stringify(checked.report.questions[0].options) };
  assert.deepEqual(checked.report.questions[0].options.map((option) => Boolean(option.typed)), [true, true, false]);
  assert.match(optionNeedsText(row, 0) ?? "", /type it as a reply in this thread/);
  assert.match(optionNeedsText(row, 1) ?? "", /nothing was recorded from the button/);
  assert.equal(optionNeedsText(row, 2), null);
  assert.equal(optionAnswer(row, 2), "Not decided yet");
  const card = questionCard(row, { total: 1 });
  assert.match(JSON.stringify(card.blocks), /type your answer as a reply/);
});

test("a report's question problems are named all at once, and a lone typed option is an open question (lunch-poll-runner-2, 12 Dec)", () => {
  const long = "x".repeat(STEP_LIMITS.labelChars + 1);
  const refused = checkStepReport({ status: "questions", questions: [
    { question: "Effort?", options: [{ label: long }, { label: "Change some" }] },
    { question: "Who estimated?", options: [{ label: "Pick one" }] },
  ] });
  assert.equal(refused.ok, false);
  assert.match(refused.error, /question 1, option 1: each option needs a label of at most \d+ characters \(this one has \d+\)/);
  assert.match(refused.error, /question 2: a question's options are 2 or 3/);
  const open = checkStepReport({ status: "questions", questions: [{ question: "Who estimated the figures?", options: [{ label: "Type the estimator's name", typed: true }] }] });
  assert.equal(open.ok, true, open.error);
});

test("a report refused twice stops the step at the next watch, with Start the step again (lunch-poll-runner-2, 12 Dec)", async () => {
  const { store } = await platformFixture();
  const slack = thread();
  const { run, key } = await started(store);
  const adapter = memoryAdapter({ problems: () => [] });
  await stepRunInputs({ store, runId: run.id, key, adapter, team });
  await store.setStepStatus(run.id, { ts: "51.0", text: "working" });
  const bad = { status: "questions", questions: [{ question: "Who estimated?", options: [{ label: "Pick one" }] }] };
  assert.equal((await receiveStepReport({ store, runId: run.id, key, adapter, body: bad })).status, 400);
  assert.equal((await store.stepRun(run.id)).last_signal_kind, REPORT_REFUSED);
  assert.deepEqual((await watchStepRuns({ store, post: slack.post, edit: slack.edit, now: Date.now() + 60_000 })).map((change) => change.state), ["active"], "one refusal: the runner may still send it again");
  assert.equal((await receiveStepReport({ store, runId: run.id, key, adapter, body: bad })).status, 400);
  const changes = await watchStepRuns({ store, post: slack.post, edit: slack.edit, now: Date.now() + 60_000 });
  assert.deepEqual(changes.map((change) => change.state), ["refused"]);
  assert.equal((await store.stepRun(run.id)).status, "failed");
  assert.match(slack.edited.at(-1).text, /stopped: Karant refused the step runner's report twice/);
  assert.equal(slack.edited.at(-1).blocks.at(-1).elements[0].action_id, STEP_RESTART);
});

test("the runner is told the question limits before it reports", () => {
  const guide = stepRunGuide("tor", "tor");
  assert.match(guide, /each has 2 or 3 options, or none when the person types the answer; each option label is at most 80 characters/);
});

// Owner, 12 Dec 2026 (docs/slack-message-style.md, style V2): a decision's
// options are never equally weighted. Each stands on its own line with the
// agent's verdict, its case and any warning, and a button beside it.
test("a decision's options show the agent's verdict, case and warning, one under the other", () => {
  const checked = checkStepReport({ status: "questions", questions: [{ question: "How should a booking be secured?", options: [
    { label: "Reminders now, a deposit later", verdict: "recommended", description: "Keeps your approved 10 person-days." },
    { label: "20% deposit now", verdict: "good_if", description: "Better if the salon means paid up front." },
    { label: "Fixed 200 baht deposit", verdict: "not_recommended", description: "Same cost, less fair.", warning: "Too small for a colour treatment." },
  ] }] }, { writable: torWritable(PROJECT) });
  assert.ok(checked.ok, checked.error);
  const row = { id: "q1", stage: "srs", position: 1, question: "How should a booking be secured?", options: JSON.stringify(checked.report.questions[0].options) };
  const card = questionCard(row, { total: 1 });
  const sections = card.blocks.filter((block) => block.accessory?.type === "button");
  assert.equal(sections.length, 3, "one section with its own button per option");
  assert.equal(card.blocks.some((block) => block.type === "actions"), false, "no row of buttons side by side");
  assert.match(sections[0].text.text, /^\*1\. Reminders now, a deposit later\*  ·  _Recommended_\nKeeps your approved/);
  assert.equal(sections[0].accessory.style, "primary");
  assert.match(sections[1].text.text, /_Good if_/);
  assert.match(sections[2].text.text, /_Not recommended_\nSame cost, less fair\.\n:warning: Too small/);
  assert.deepEqual(stepAnswerAction({ actionId: sections[2].accessory.action_id, value: sections[2].accessory.value }), { question: "q1", option: 2 });
});

test("a recommended option comes first, only one is recommended, and verdicts are known words", () => {
  const ask = (options) => checkStepReport({ status: "questions", questions: [{ question: "Which?", options }] });
  assert.match(ask([{ label: "A" }, { label: "B", verdict: "recommended" }]).error, /the recommended option comes first/);
  assert.match(ask([{ label: "A", verdict: "recommended" }, { label: "B (Recommended)" }]).error, /only one option is recommended/);
  assert.match(ask([{ label: "A", verdict: "best" }, { label: "B" }]).error, /verdict is one of recommended, good_if, not_recommended/);
  assert.match(ask([{ label: "A", warning: "w".repeat(STEP_LIMITS.warningChars + 1) }, { label: "B" }]).error, /warning is at most/);
  const legacy = ask([{ label: "Keep it (Recommended)" }, { label: "Change it" }]);
  assert.ok(legacy.ok, legacy.error);
  assert.equal(legacy.report.questions[0].options[0].verdict, "recommended", "a label ending (Recommended) still counts");
});

test("the step runner is still on a step while its newest run works or waits for an answer", async () => {
  const at = Date.parse("2026-12-17T06:28:44Z");
  const run = (status, started = "2026-12-17T06:28:24Z") => ({ latestStepRun: async () => ({ status, stage: "closure", started_at: started }) });
  assert.equal(await stepRunActive(run("started"), "p", "closure", at), true);
  assert.equal(await stepRunActive(run("inputs-read"), "p", "closure", at), true);
  assert.equal(await stepRunActive(run("questions"), "p", "closure", at), true);
  assert.equal(await stepRunActive(run("handed-over"), "p", "closure", at), false);
  assert.equal(await stepRunActive(run("started", "2026-12-16T00:00:00Z"), "p", "closure", at), false);
  assert.equal(await stepRunActive({ latestStepRun: async () => null }, "p", "closure", at), false);
  assert.equal(await stepRunActive(null, "p", "closure", at), false);
});
