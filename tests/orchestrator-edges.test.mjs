// Where a thread's message goes when the run's record is newer, contested,
// unreadable or already being read, and what a gate transition may start.
import assert from "node:assert/strict";
import test from "node:test";
import {
  handleSpecificationInbound,
  loadOrchestratorProject,
  newerStatusRun,
  notesRecorder,
  phaseRecordFromThread,
  projectIdFromSlackText,
  readBoundTurn,
  recordForRun,
  renderThreadProjectBinding,
  startFromTransition,
  TAIL_ATTEMPTS,
  transitionStartsNext,
} from "../lib/orchestrator.mjs";

const srsOpen = { id: "demo", status: "active", workflowDefinition: "iso", tor: { status: "approved" }, projectPlan: { status: "approved" }, srs: { status: "none" } };
const srsBinding = (extra = {}) => renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "specification", sessionId: "sess-srs", ...extra });
const finished = (reply) => ({ reply, question: null, cards: [], ended: true, nextIndex: 9 });
const never = (what) => async () => assert.fail(what);

// The calls handleSpecificationInbound makes, kept in the order they happened.
function sessionFakes({ tail = async () => 4, read = async () => finished("Done.") } = {}) {
  const calls = [];
  return {
    calls,
    options: {
      startAgent: async (input) => (calls.push(["start", input.agent]), { agent: input.agent, sessionId: "sess-new" }),
      continueAgent: async (input) => (calls.push(["continue", input.sessionId, input.answers ?? null]), { agent: input.agent, sessionId: input.sessionId }),
      readTail: async (input) => (calls.push(["tail", input.sessionId]), tail()),
      readReply: async (input) => (calls.push(["read", input.sessionId, input.startIndex ?? null]), read()),
      openQuestion: async () => null,
      tailSleep: async (ms) => void calls.push(["sleep", ms]),
    },
  };
}

test("the output's end is looked up again after a failure, and only the new answer is read", async () => {
  const tails = [new Error("stream closed"), null, 7];
  const { calls, options } = sessionFakes({
    tail: () => {
      const next = tails.shift();
      if (next instanceof Error) throw next;
      return next;
    },
  });
  const outcome = await handleSpecificationInbound({ projectState: srsOpen, text: "one more change", threadMessages: [{ ts: "1.0", text: srsBinding() }], ...options });
  assert.deepEqual(calls, [["tail", "sess-srs"], ["sleep", 500], ["tail", "sess-srs"], ["sleep", 1000], ["tail", "sess-srs"], ["continue", "sess-srs", null], ["read", "sess-srs", 8]]);
  assert.equal(outcome.reply, "Done.");
  assert.equal(outcome.resumed, true);
  assert.equal(outcome.binding, null);
});

test("a message is not sent when the output's end stays unknown", async () => {
  const { calls, options } = sessionFakes({ tail: async () => -2 });
  await assert.rejects(
    handleSpecificationInbound({ projectState: srsOpen, text: "one more change", threadMessages: [{ ts: "1.0", text: srsBinding() }], ...options }),
    (error) => error.unreadableSession === true,
  );
  assert.equal(calls.filter(([name]) => name === "tail").length, TAIL_ATTEMPTS);
  assert.equal(calls.some(([name]) => name === "continue" || name === "start"), false);
});

test("Try again does not hide a failure to send behind a new session", async () => {
  const { options } = sessionFakes();
  await assert.rejects(
    handleSpecificationInbound({
      projectState: srsOpen,
      text: "continue",
      threadMessages: [{ ts: "1.0", text: srsBinding() }],
      ...options,
      startOverWhenUnreadable: true,
      startAgent: never("only an unreadable session is started over"),
      continueAgent: async () => { throw new Error("session refused the message"); },
    }),
    /^Error: session refused the message$/,
  );
});

test("a recorded revision is sent and its own answer read even while another reader reads the session", async () => {
  const now = 1_800_000_000_000;
  const threadMessages = [
    { ts: "1799999000.0", text: srsBinding() },
    { ts: String(now / 1000 - 5), bot_id: "B1", text: "Working on it. (ref reader-1)" },
  ];
  const { calls, options } = sessionFakes();
  const sent = await handleSpecificationInbound({ projectState: srsOpen, text: "revise", threadMessages, now, mustSend: true, ...options });
  assert.deepEqual(calls, [["tail", "sess-srs"], ["continue", "sess-srs", null], ["read", "sess-srs", 5]]);
  assert.equal(sent.deferredTo, undefined);
});

test("when another start won the gate's session, the message goes to that session and no second binding is made", async () => {
  const recorded = [];
  const { calls, options } = sessionFakes();
  const outcome = await handleSpecificationInbound({
    projectState: srsOpen,
    text: "continue",
    threadMessages: [{ ts: "1.0", text: srsBinding({ sessionId: null, idempotencyKey: "gate:plan", pr: 12, repo: "acme/demo" }) }],
    ...options,
    recordSession: async (record) => {
      recorded.push(record);
      return record.sessionId ? { agent: "specification", sessionId: "sess-winner" } : null;
    },
  });
  const key = { pr: 12, repo: "acme/demo", idempotencyKey: "gate:plan", projectId: "demo", agent: "specification" };
  assert.deepEqual(recorded, [key, { ...key, sessionId: "sess-new" }]);
  assert.deepEqual(calls, [["start", "specification"], ["tail", "sess-winner"], ["continue", "sess-winner", null], ["read", "sess-winner", 5]]);
  assert.equal(outcome.invoked.sessionId, "sess-winner");
  assert.equal(outcome.resumed, true);
  assert.equal(outcome.binding, null);
});

test("a project with no next step starts nothing", async () => {
  const outcome = await handleSpecificationInbound({ projectState: { ...srsOpen, status: "rejected" }, text: "go on", threadMessages: [], startAgent: never("a rejected project starts no phase agent"), continueAgent: never("there is no session") });
  assert.equal(outcome.invoked, null);
  assert.equal(outcome.agent, null);
  assert.equal(outcome.resumed, false);
});

test("a status names the thread's run only when it is the app's, about another run, and not older than the record", () => {
  const status = (ts, sessionId, app = { bot_id: "B1" }) => ({ ts, ...app, text: `Working. (v 2) (resume builder ${sessionId} 3)` });
  const runAt = (message) => {
    const messages = [{ ts: "10.0", text: srsBinding() }, message];
    return newerStatusRun(phaseRecordFromThread(messages), messages);
  };
  assert.deepEqual(runAt(status("11.0", "sess-build")), { agent: "builder", sessionId: "sess-build", messageTs: "11.0" });
  assert.equal(runAt(status("10.0", "sess-build")).sessionId, "sess-build", "as new as the record counts");
  assert.equal(runAt(status("9.0", "sess-build")), null);
  assert.equal(runAt(status("11.0", "sess-srs")), null);
  assert.equal(runAt(status("11.0", "sess-build", {})), null, "a person's copy of a status never counts");
  assert.equal(newerStatusRun(null, [status("11.0", "sess-build")]), null);
});

test("a run taken from a status keeps the project and repository but not the old run's gate", () => {
  const recorded = { projectId: "demo", threadTs: null, agent: "specification", sessionId: "sess-srs", idempotencyKey: "gate:plan", pr: 12, repo: "acme/demo" };
  const { bound, carry } = recordForRun(recorded, { agent: "builder", sessionId: "sess-build" }, "1.0");
  assert.deepEqual(bound, { ...recorded, agent: "builder", sessionId: "sess-build", idempotencyKey: null, pr: null });
  const { record } = phaseRecordFromThread([{ ts: "2.0", text: carry }]);
  assert.deepEqual(record, { schema: 1, kind: "factory-thread-project", projectId: "demo", threadTs: "1.0", agent: "builder", sessionId: "sess-build", idempotencyKey: null, pr: null, repo: "acme/demo" });
  // A record still waiting for its session belongs to the run that is named.
  assert.equal(recordForRun({ ...recorded, sessionId: null }, { agent: "specification", sessionId: "sess-late" }).bound.pr, 12);
});

test("a transition starts its next step only when the project's file agrees", async () => {
  const torDone = { completedStage: "tor", next: "project-planner", projectId: "demo" };
  const atTor = { ...srsOpen, tor: { status: "approved" }, projectPlan: { status: "none" } };
  assert.equal(transitionStartsNext(atTor, torDone), true);
  assert.equal(transitionStartsNext(srsOpen, torDone), false, "the project is already past that step");
  assert.equal(transitionStartsNext(atTor, { ...torDone, next: "specification" }), false, "a step cannot be skipped");
  assert.equal(transitionStartsNext(atTor, { completedStage: "tor", next: null }), false);
  assert.equal(transitionStartsNext(null, torDone), false);

  const started = [];
  const actor = { threadTs: "1.0", userId: "U1" };
  const startAgent = async (input) => (started.push(input), { agent: input.agent, sessionId: "sess-plan" });
  const outcome = await startFromTransition(atTor, torDone, startAgent, actor);
  assert.equal(outcome.advanced, true);
  assert.deepEqual(outcome.invoked, { agent: "project-planner", sessionId: "sess-plan" });
  assert.deepEqual(started, [{ agent: "project-planner", message: outcome.messages[0].text, actor }]);

  const refused = await startFromTransition(srsOpen, torDone, never("a stale transition starts nothing"), actor);
  assert.deepEqual(refused, { advanced: false, agent: null, invoked: null, event: torDone, messages: [] });
});

test("a failed read keeps the place it started from, and a malformed turn is made safe", async () => {
  const broken = async () => { throw new Error("stream closed"); };
  const failed = { reply: null, question: null, cards: [], ended: false, readFailed: true };
  assert.deepEqual(await readBoundTurn(broken, { sessionId: "s", startIndex: 42 }), { ...failed, nextIndex: 42 });
  assert.deepEqual(await readBoundTurn(broken, { sessionId: "s" }), { ...failed, nextIndex: 0 });
  assert.deepEqual(await readBoundTurn(async () => ({ reply: "", cards: "none", nextIndex: "5", work: 1.5 }), { sessionId: "s" }), { reply: null, question: null, cards: [], ended: true, nextIndex: null, activity: null, failed: null, work: 0 });
  assert.deepEqual(await readBoundTurn(never("no session to read"), {}), { reply: null, question: null, cards: [], ended: true });
});

test("the brief is linked to its card once, on the comment it was written to", async () => {
  const requests = [];
  const targets = [];
  const recorder = notesRecorder((target) => (targets.push(target), { owner: "acme", repo: "demo", request: async (...args) => (requests.push(args), { ok: true }) }));
  const pending = { projectId: "demo", repo: "acme/demo", id: 77, body: "Brief\nSlack card: not posted yet.\nNotes", url: "https://slack.test/p1" };
  await recorder.linkCard(pending);
  assert.deepEqual(targets, [{ projectId: "demo", repo: "acme/demo" }]);
  assert.deepEqual(requests, [["PATCH", "/repos/acme/demo/issues/comments/77", { body: { body: "Brief\n[Decide in Slack](https://slack.test/p1)\nNotes" } }]]);
  for (const missing of [{ body: "Brief\n[Decide in Slack](https://slack.test/p1)\nNotes" }, { id: null }, { url: null }, { body: null }]) {
    assert.equal(await recorder.linkCard({ ...pending, ...missing }), null);
  }
  assert.equal(requests.length, 1);
});

test("a project is read from the default branch, and not at all when the repository names none", async () => {
  const seen = [];
  const client = (branch) => ({ owner: "acme", repo: "demo", request: async (method, path) => {
    seen.push(`${method} ${path}`);
    if (path === "/repos/acme/demo") return { default_branch: branch };
    return { type: "file", encoding: "base64", content: Buffer.from("id: demo\nstatus: active\n").toString("base64") };
  } });
  assert.deepEqual(await loadOrchestratorProject(client("trunk"), "demo"), { id: "demo", status: "active" });
  assert.equal(seen.length, 2);
  assert.match(seen[1], /projects\/demo\/project\.yaml\?ref=trunk$/);
  assert.equal(await loadOrchestratorProject(client(""), "demo"), null);
  assert.equal(seen.length, 3, "no file is read without a branch");
});

test("a project id is taken from Slack text only in the form the app writes it", () => {
  assert.equal(projectIdFromSlackText("Card for Project `lunch-poll-2` is ready"), "lunch-poll-2");
  for (const text of ["Project lunch-poll", "Project `Lunch`", "Project `-x`", "Project `../secrets`", "MyProject `demo`", null]) {
    assert.equal(projectIdFromSlackText(text), null, String(text));
  }
});
