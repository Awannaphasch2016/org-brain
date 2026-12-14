import assert from "node:assert/strict";
import test from "node:test";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { readPhaseReply } from "../lib/phase-hop.mjs";
import { UNFINISHED_NOTICE, refsInThread, runPhaseWork, workRef, workingNotice } from "../lib/thread-work.mjs";

const env = { VERCEL_URL: "factory.example" };
const auth = { authorization: "Bearer test" };

function slackWith(messages) {
  const calls = [];
  return {
    calls,
    async request(method, body) {
      calls.push({ method, body });
      return { ok: true, messages };
    },
  };
}

function lineStream(facts) {
  const text = `${JSON.stringify({ at: "2026-11-29T00:00:00.000Z", facts })}\n`;
  return { ok: true, text: async () => text };
}

test("workRef keeps only safe characters", () => {
  assert.equal(workRef("m", "1732870000.123456"), "m:1732870000.123456");
  assert.equal(workRef("a", "int <1>"), "a:int1");
});

test("refsInThread reads refs from the app's own messages only", () => {
  const ref = workRef("m", "1.2");
  const refs = refsInThread([
    { bot_id: "B1", text: workingNotice(ref).text },
    { user: "U1", text: "(ref m:9.9)" },
  ]);
  assert.deepEqual([...refs], [ref]);
});

test("runPhaseWork posts a notice, then runs the work once", async () => {
  const posts = [];
  let runs = 0;
  const result = await runPhaseWork({
    slack: slackWith([]),
    channelId: "C1",
    threadTs: "1.0",
    ref: workRef("m", "1.2"),
    post: async (payload) => posts.push(payload),
    work: async () => { runs += 1; },
  });
  assert.equal(result.status, "done");
  assert.equal(runs, 1);
  assert.match(posts[0].text, /^Working on it\..*\(ref m:1\.2\)$/);
});

test("runPhaseWork skips a Slack message the thread already acknowledged", async () => {
  const ref = workRef("m", "1.2");
  const posts = [];
  const result = await runPhaseWork({
    slack: slackWith([{ bot_id: "B1", text: workingNotice(ref).text }]),
    channelId: "C1",
    threadTs: "1.0",
    ref,
    post: async (payload) => posts.push(payload),
    work: async () => assert.fail("a repeated delivery does not run again"),
  });
  assert.equal(result.status, "duplicate");
  assert.equal(posts.length, 0);
});

test("runPhaseWork tells the thread when the work fails", async () => {
  const posts = [];
  const result = await runPhaseWork({
    slack: slackWith([]),
    channelId: "C1",
    threadTs: "1.0",
    ref: workRef("a", "int-1"),
    post: async (payload) => posts.push(payload),
    work: async () => { throw new Error("boom"); },
    log: () => {},
  });
  assert.equal(result.status, "failed");
  assert.equal(posts.length, 2);
  assert.match(posts[1].text, /could not finish this step/);
});

test("readPhaseReply reports whether the turn ended in what was read", async () => {
  const reply = { type: "content.completed", data: { kind: "text", phase: "reply", value: "Partial." } };
  const unfinished = await readPhaseReply({ agent: "tor", sessionId: "s", env, auth, fetchImpl: async () => lineStream([reply]) });
  assert.equal(unfinished.ended, false);
  assert.equal(unfinished.reply, "Partial.");
  const finished = await readPhaseReply({
    agent: "tor",
    sessionId: "s",
    env,
    auth,
    fetchImpl: async () => lineStream([reply, { type: "turn.settled", data: { outcome: "completed" } }]),
  });
  assert.equal(finished.ended, true);
});

test("deliverPhaseOutput adds the unfinished notice when the turn did not end", async () => {
  const posts = [];
  await deliverPhaseOutput({ reply: "Partial.", ended: false, threadTs: "9.9", post: async (payload) => posts.push(payload) });
  assert.equal(posts.at(-1).text, UNFINISHED_NOTICE.text);
  const done = [];
  await deliverPhaseOutput({ reply: "Done.", threadTs: "9.9", post: async (payload) => done.push(payload) });
  assert.ok(!done.some((payload) => payload.text === UNFINISHED_NOTICE.text));
});

test("an unfinished read names where it stopped, and continue reads the rest of that turn", async () => {
  // Live 2026-11-29 (thread 1795962850.168789): the SRS turn ran past the
  // read, its gate card came after the cut, and "continue" sent a new message
  // and read only the answer to it, so the card was never posted.
  const { handleSpecificationInbound, renderThreadProjectBinding } = await import("../lib/orchestrator.mjs");
  const { pendingResume, unfinishedNotice } = await import("../lib/thread-work.mjs");
  const reply = { type: "content.completed", data: { kind: "text", phase: "reply", value: "Drafting." } };
  const cut = await readPhaseReply({ agent: "specification", sessionId: "s", startIndex: 40, env, auth, fetchImpl: async () => lineStream([reply]) });
  assert.equal(cut.ended, false);
  assert.equal(cut.nextIndex, 41);

  const posts = [];
  await deliverPhaseOutput({ reply: cut.reply, ended: false, nextIndex: cut.nextIndex, agent: "specification", sessionId: "s", threadTs: "9.9", post: async (payload) => posts.push(payload) });
  assert.match(posts.at(-1).text, /\(resume specification s 41\)$/);

  const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "9.9", agent: "specification", sessionId: "s" });
  const thread = [
    { text: binding, isMe: true },
    { text: posts.at(-1).text, isMe: true },
    { text: "Continue" },
    { text: "Working on it. This can take a few minutes. (ref m:1.2)", isMe: true },
  ];
  assert.deepEqual(pendingResume(thread, "s"), { agent: "specification", sessionId: "s", startIndex: 41, messageTs: null, changedTs: null, stalled: false, ref: null, lastActivity: pendingResume(thread, "s").lastActivity, activity: null, carry: null, stage: null, work: null, resumedAt: null, team: null, notes: null });
  assert.equal(pendingResume(thread, "other"), null);
  // A status written before option A is passed by once a reply follows it;
  // a (v 2) status keeps its run's position until the run ends.
  const older = thread.map((message) => ({ ...message, text: message.text.replace(" (v 2)", "") }));
  assert.equal(pendingResume([...older, { text: "The SRS is up for review.", isMe: true }], "s"), null, "a delivered reply ends the resume");
  assert.equal(pendingResume([...thread, { text: "An early reply.", isMe: true }], "s").startIndex, 41);

  const reads = [];
  const outcome = await handleSpecificationInbound({
    projectState: { id: "demo", status: "active", workflowDefinition: "iso", tor: { status: "approved" }, projectPlan: { status: "approved" }, srs: { status: "none" } },
    text: "Continue",
    threadMessages: thread,
    continueAgent: async () => assert.fail("continue sends the agent nothing new"),
    readTail: async () => assert.fail("the resume does not read the tail"),
    readReply: async (input) => {
      reads.push(input);
      return { reply: "SRS opened.", question: null, cards: [{ text: "Gate srs", blocks: [] }], ended: true, nextIndex: 52 };
    },
  });
  assert.equal(reads[0].startIndex, 41);
  assert.equal(outcome.caughtUp, true);
  assert.equal(outcome.cards.length, 1);
  assert.equal(unfinishedNotice({}).text.includes("(resume"), false);
});

test("a long turn is read again from where the stream closed, so nobody has to type continue", async () => {
  // Live 2026-11-29: each read of the build ended after about 60 s, and the
  // owner had to reply "continue" again and again.
  const facts = [
    [{ type: "content.completed", data: { kind: "text", phase: "reply", value: "Built ISS-001. " } }],
    [{ type: "content.completed", data: { kind: "text", phase: "reply", value: "Built ISS-002. " } }],
    [
      { type: "content.completed", data: { kind: "text", phase: "reply", value: "Build PR opened." } },
      { type: "turn.settled", data: { outcome: "completed" } },
    ],
  ];
  const starts = [];
  let clock = 0;
  const turn = await readPhaseReply({
    agent: "implementation",
    sessionId: "s",
    startIndex: 10,
    env,
    auth,
    budgetMs: 60_000,
    now: () => clock,
    sleep: async () => {},
    fetchImpl: async (url) => {
      starts.push(Number(new URL(url).searchParams.get("startIndex")));
      clock += 1_000;
      return lineStream(facts[starts.length - 1]);
    },
  });
  assert.equal(turn.ended, true);
  assert.equal(turn.reply, "Built ISS-001. Built ISS-002. Build PR opened.");
  assert.deepEqual(starts, [10, 11, 12]);

  // Past the budget the read stops and reports where, for the resume notice.
  clock = 0;
  const cut = await readPhaseReply({
    agent: "implementation",
    sessionId: "s",
    startIndex: 10,
    env,
    auth,
    budgetMs: 1_500,
    now: () => clock,
    sleep: async () => {},
    fetchImpl: async () => {
      clock += 1_000;
      return lineStream(facts[0]);
    },
  });
  assert.equal(cut.ended, false);
  assert.equal(cut.nextIndex, 12);

  const { phaseReadBudgetMs } = await import("../lib/phase-hop.mjs");
  assert.equal(phaseReadBudgetMs({}), 0, "tests and local runs read once");
  assert.equal(phaseReadBudgetMs({ VERCEL_ENV: "production" }), 180_000);
  assert.equal(phaseReadBudgetMs({ VERCEL_ENV: "production", FACTORY_PHASE_READ_BUDGET_MS: "720000" }), 720_000);
});

test("a typed message while an answer is being read is passed on, not read a second time", async () => {
  // Live 2026-11-30 16:46 UTC: the owner typed while the answer to a button
  // was being read. Both readers read the same turn, and the reply and the
  // test gate card were each posted twice.
  const { handleSpecificationInbound, renderThreadProjectBinding } = await import("../lib/orchestrator.mjs");
  const now = 1_796_057_090_000;
  const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.1", agent: "tester", sessionId: "sess-test" });
  const thread = [
    { text: binding, bot_id: "B" },
    { ts: String((now - 32_000) / 1000), bot_id: "B", text: "Working on it. This can take a few minutes. (ref a:wrun_1-ask-1)" },
    { ts: String((now - 1000) / 1000), user: "U0CFRUV378D", text: "U run it so u know whether it passes" },
  ];
  const sent = [];
  const outcome = await handleSpecificationInbound({
    projectState: null,
    text: "U run it so u know whether it passes",
    threadMessages: thread,
    now,
    continueAgent: async (input) => {
      sent.push(input.message);
      return { agent: input.agent, sessionId: input.sessionId, tool: "load_test_workspace" };
    },
    readReply: async () => assert.fail("the reader already at work delivers the turn"),
    readTail: async () => 10,
  });
  assert.deepEqual(sent, ["Project demo. User message: U run it so u know whether it passes"]);
  assert.equal(outcome.deferredTo, "a:wrun_1-ask-1");
  assert.match(outcome.reply, /^Passed to the agent/);
  assert.deepEqual(outcome.cards, []);

  // Once that reader has posted, or its notice is old, the message is read as usual.
  const later = await handleSpecificationInbound({
    projectState: null,
    text: "and now?",
    threadMessages: thread,
    now: now + 5 * 60_000,
    continueAgent: async (input) => ({ agent: input.agent, sessionId: input.sessionId, tool: "x" }),
    readReply: async () => ({ reply: "Here.", cards: [], ended: true, nextIndex: 12 }),
    readTail: async () => 10,
  });
  assert.equal(later.reply, "Here.");
});

test("a replayed gate decision is not announced a second time", async () => {
  // Live 2026-11-30: "Gate recorded approved for pull request #191" was posted twice.
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  const posts = source.match(/await post\(ctx, decisionNotice\(result\.status/g) ?? [];
  assert.equal(posts.length, 2);
  assert.equal((source.match(/&& !\(result as \{ replay\?: boolean \}\)\.replay\) \{\n\s+const outlook = await approvalOutlook\(options, result\);\n\s+await post\(ctx, decisionNotice\(/g) ?? []).length, 2);
});

test("issue #435: a continue reads on from the run a newer status names, instead of starting the step again", async () => {
  // Live 2026-12-11, lunch-poll-runner-1: the thread's record named the
  // approved Architecture run, and Build's status, posted after it, named
  // Build's run. "continue" took the record, saw its phase approved, and
  // started a second Build run.
  const { handleSpecificationInbound, renderThreadProjectBinding, phaseSessionFromThread } = await import("../lib/orchestrator.mjs");
  const { unfinishedNotice } = await import("../lib/thread-work.mjs");
  const approved = { status: "approved" };
  const projectState = { id: "demo", status: "active", workflowDefinition: "iso", tor: approved, projectPlan: approved, srs: approved, architecture: approved, planning: approved, implementation: { status: "none" } };
  const architecture = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "architecture", sessionId: "wrun_arch", idempotencyKey: "k-srs", pr: 6 });
  const thread = [
    { ts: "1.0", bot_id: "B1", text: "demo" },
    { ts: "1.1", bot_id: "B1", text: `Architecture: done (10 min).\n${architecture}` },
    { ts: "1.3", bot_id: "B1", text: unfinishedNotice({ agent: "implementation", sessionId: "wrun_build", nextIndex: 30 }).text },
    { ts: "1.4", user: "U1", text: "continue" },
  ];
  const reads = [];
  const outcome = await handleSpecificationInbound({
    projectState,
    text: "continue",
    threadMessages: thread,
    startAgent: async () => assert.fail("no second Build run is started"),
    continueAgent: async () => assert.fail("the agent is sent nothing new"),
    readTail: async () => assert.fail("the resume does not read the tail"),
    readReply: async (input) => {
      reads.push(input);
      return { reply: "", question: null, cards: [{ text: "Gate implementation", blocks: [] }], ended: true, nextIndex: 90 };
    },
  });
  assert.deepEqual(reads.map((read) => [read.agent, read.sessionId, read.startIndex]), [["implementation", "wrun_build", 30]]);
  assert.equal(outcome.caughtUp, true);
  assert.equal(outcome.cards.length, 1);
  assert.equal(outcome.resume.messageTs, "1.3");
  assert.equal(phaseSessionFromThread([{ text: `x\n${outcome.resume.carry}` }]).sessionId, "wrun_build", "the status gets Build's record back on its next edit");

  // Without a newer status, the approved Architecture run still hands over to Build as before.
  const started = [];
  await handleSpecificationInbound({
    projectState,
    text: "continue",
    threadMessages: thread.slice(0, 2),
    startAgent: async (input) => {
      started.push(input.agent);
      return { agent: input.agent, sessionId: "wrun_new" };
    },
    readReply: async () => ({ reply: "Started.", question: null, cards: [], ended: true, nextIndex: 3 }),
  });
  assert.deepEqual(started, ["implementation"]);
});
