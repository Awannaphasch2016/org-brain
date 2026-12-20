// Owner, 2026-12-02: a recorded Request revision reaches its agent exactly
// once. Live that day the gate recorded two revisions of the test pull
// request, but neither was sent: the gate re-read the agent's previous answer.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { buildDecision, buildPending, renderDecisionComment, renderPendingComment } from "../lib/gate-decision.mjs";
import { handleSpecificationInbound, renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { deliverRecordedRevision, deliveredKeys, renderDelivered, REDELIVERY_GRACE_MS, revisionRedeliverer, undeliveredRevision } from "../lib/revision-delivery.mjs";
import { unfinishedNotice } from "../lib/thread-work.mjs";

const HEAD = "a".repeat(40);
const KEY = "o/r:12:T0TEAM:C1:1.1:U0CFRUV378D:revise:" + HEAD;
const BOT = "factory-bot[bot]";
const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.1", agent: "tester", sessionId: "sess-test" });
// The tester's earlier run left a "still working" notice for its session.
const oldNotice = unfinishedNotice({ agent: "tester", sessionId: "sess-test", nextIndex: 40, ref: "m:old" });

function decision(overrides = {}) {
  return buildDecision({
    projectId: "demo",
    stage: "testing",
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    action: "revise",
    decidedBy: "slack:T0TEAM:U0CFRUV378D",
    decidedAt: "2026-12-02T18:55:00.000Z",
    slack: { channel: "C1", ts: "1.1", verification: "hmac", requestTimestamp: "1" },
    reason: "OI-018 was answered by mistake.",
    idempotencyKey: KEY,
    ...overrides,
  });
}

function pendingText() {
  return renderPendingComment(buildPending({ projectId: "demo", stage: "testing", repo: "o/r", pr: 12, headSha: HEAD, action: "revise", requestedBy: "slack:T0TEAM:U0CFRUV378D", idempotencyKey: KEY, slack: { channel: "C1", threadTs: "1.1", messageTs: "1.1" } }), "bot");
}

test("a revision is always sent, even when an old 'still working' notice is in the thread", async () => {
  const sent = [];
  const reads = [];
  const messages = [{ text: binding, isMe: true }, { text: oldNotice.text, isMe: true }, { text: "Revision requested", isMe: true }];
  const common = {
    projectState: null,
    text: "Gate requested a revision of pull request #12.",
    threadMessages: messages,
    continueAgent: async (input) => (sent.push(input), { agent: "tester", sessionId: "sess-test", tool: "load_test_workspace" }),
    readReply: async (invoked) => (reads.push(invoked), { reply: "Revising.", question: null, cards: [], ended: false, nextIndex: 61 }),
    readTail: async () => 60,
  };
  const outcome = await handleSpecificationInbound({ ...common, mustSend: true });
  assert.equal(sent.length, 1, "the revision is sent");
  assert.equal(sent[0].message, "Project demo. User message: Gate requested a revision of pull request #12.", "after the project, which the session reads first");
  assert.equal(reads[0].startIndex, 61, "only output after the revision is read");
  assert.equal(outcome.reply, "Revising.");

  // The same thread without bot flags (how the gate passed it before): the
  // old notice looked current, and nothing was sent.
  sent.length = 0;
  await handleSpecificationInbound({ ...common, threadMessages: messages.map((message) => ({ text: message.text })) });
  assert.equal(sent.length, 0);
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.match(gate, /threadMessages: \(await threadOf\(ctx\)\)\.map\(\(entry\) => \(\{ ts: entry\.ts, text: entry\.text, botId: entry\.botId \}\)\)/);
  assert.match(gate, /await deliverRecordedRevision\(\{/);
});

function fakeSlack() {
  const calls = [];
  let ts = 100;
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "conversations.replies") return { ok: true, messages: [] };
    ts += 1;
    return { ok: true, ts: `${ts}.0` };
  };
  return { slack, calls };
}

function fakeGithub({ comments = [], state = "open", files = {} } = {}) {
  const posted = [];
  const client = {
    owner: "o",
    repo: "r",
    identity: { botLogin: BOT },
    async request(method, path, options = {}) {
      const file = method === "GET" && path.match(/^\/repos\/o\/r\/contents\/([^?]+)\?ref=(.+)$/);
      if (file) {
        const text = files[`${decodeURIComponent(file[2])}:${file[1]}`];
        return text == null ? null : { encoding: "base64", content: Buffer.from(text, "utf8").toString("base64") };
      }
      if (method === "GET" && path === "/repos/o/r/issues/12/comments") return [...comments, ...posted].map((body) => ({ body, user: { login: BOT } }));
      if (method === "POST" && path === "/repos/o/r/issues/12/comments") return (posted.push(options.body.body), {});
      if (method === "GET" && path === "/repos/o/r/pulls/12") return { number: 12, state, head: { sha: HEAD } };
      if (method === "GET" && /\/pulls\/12\/(reviews|comments)$/.test(path)) return [];
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  return { client, posted };
}

test("a delivered revision is followed with a working notice, and its delivery is recorded on the pull request", async () => {
  const { slack, calls } = fakeSlack();
  const { client, posted } = fakeGithub();
  const sent = [];
  const result = await deliverRecordedRevision({
    slack,
    channelId: "C1",
    threadTs: "1.1",
    threadMessages: [{ text: binding, bot_id: "B1" }, { text: oldNotice.text, bot_id: "B1" }],
    decision: decision(),
    createClient: async () => client,
    continueAgent: async (input) => (sent.push(input), { agent: "tester", sessionId: "sess-test", tool: "load_test_workspace" }),
    readReply: async () => ({ reply: null, question: null, cards: [], ended: false, nextIndex: 70 }),
    readTail: async () => 60,
    now: () => "2026-12-02T19:00:00.000Z",
  });
  assert.equal(result.status, "sent");
  assert.equal(sent.length, 1);
  assert.match(sent[0].message, /Gate requested a revision of pull request #12/);
  const postsAndEdits = calls.filter((call) => call.method === "chat.postMessage" || call.method === "chat.update");
  assert.match(postsAndEdits[0].body.text, /^Working on it\..*\(ref r:/s, "a working notice first");
  assert.ok(postsAndEdits.some((call) => /\(resume tester sess-test 70\)/.test(call.body.text ?? "")), "the notice carries the resume marker the phase watch follows");
  assert.equal(posted.length, 1);
  assert.ok(deliveredKeys(posted.map((body) => ({ body }))).has(KEY));
});

// Owner, 2026-12-08: the SRS of a UI/UX project is the web design
// specification. Its revision names that step's tool, read from the project
// file at the pull request's head; the ISO SRS unit is never named for it.
test("an SRS revision of a UI/UX project asks for the web design specification loop", async () => {
  const specBinding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.1", agent: "specification", sessionId: "sess-spec" });
  const run = async (files) => {
    const { slack } = fakeSlack();
    const { client } = fakeGithub({ files });
    const sent = [];
    await deliverRecordedRevision({
      slack,
      channelId: "C1",
      threadTs: "1.1",
      threadMessages: [{ text: specBinding, bot_id: "B1" }],
      decision: decision({ stage: "srs", reason: "Add a dark theme." }),
      createClient: async () => client,
      continueAgent: async (input) => (sent.push(input), { agent: "specification", sessionId: "sess-spec", tool: "load_project" }),
      readReply: async () => ({ reply: null, question: null, cards: [], ended: false, nextIndex: 70 }),
      readTail: async () => 60,
      now: () => "2026-12-08T10:00:00.000Z",
    });
    return sent[0]?.message ?? "";
  };
  const uiux = await run({ [`${HEAD}:projects/demo/project.yaml`]: "id: demo\nworkflowDefinition: uiux\nworkflowRevision: 2\nstartsFrom: brief\n" });
  assert.match(uiux, /Call run_web_design_spec_loop again with projectId demo and that reason as revisionReason\./);
  assert.doesNotMatch(uiux, /run_srs_unit/);
  const iso = await run({ [`${HEAD}:projects/demo/project.yaml`]: "id: demo\nworkflowDefinition: iso\n" });
  assert.match(iso, /Call run_srs_unit again/);
  // The project file cannot be read: the ISO tool is named, and it refuses a
  // project that starts from a brief.
  assert.match(await run({}), /Call run_srs_unit again/);
  const unit = await readFile(new URL("../agents/specification/agent/tools/run_srs_unit.ts", import.meta.url), "utf8");
  assert.match(unit, /startsFrom === "brief"\) return \{ brief: true as const \}/);
  assert.match(unit, /call run_web_design_spec_loop instead/);
});

test("the phase watch re-sends a recorded revision that never reached its agent, once", async () => {
  const thread = [{ text: binding, bot_id: "B1" }, { text: pendingText(), bot_id: "B1" }, { text: "reason", user: "U0CFRUV378D" }];
  const recorded = renderDecisionComment(decision(), "bot");
  const decidedAt = Date.parse("2026-12-02T18:55:00.000Z");

  const fresh = fakeGithub({ comments: [recorded] });
  assert.equal(await undeliveredRevision(fresh.client, thread, { now: decidedAt + 60_000 }), null, "the gate's own delivery gets a grace period");
  const missed = await undeliveredRevision(fresh.client, thread, { now: decidedAt + REDELIVERY_GRACE_MS + 1 });
  assert.equal(missed?.idempotencyKey, KEY);

  const delivered = fakeGithub({ comments: [recorded, renderDelivered({ idempotencyKey: KEY, agent: "tester", sessionId: "s", at: "t" })] });
  assert.equal(await undeliveredRevision(delivered.client, thread, { now: decidedAt + REDELIVERY_GRACE_MS + 1 }), null, "a delivered revision is not sent again");

  const closed = fakeGithub({ comments: [recorded], state: "closed" });
  assert.equal(await undeliveredRevision(closed.client, thread, { now: decidedAt + REDELIVERY_GRACE_MS + 1 }), null, "a closed pull request's revision is not sent");

  const noDecision = fakeGithub({ comments: [] });
  assert.equal(await undeliveredRevision(noDecision.client, thread, { now: decidedAt + REDELIVERY_GRACE_MS + 1 }), null, "a prompt without a recorded decision is not a revision");

  const deliveries = [];
  const redeliver = revisionRedeliverer({ createClient: async () => fresh.client, deliver: async (input) => (deliveries.push(input), { status: "sent" }) });
  const out = await redeliver({ slack: async () => ({ ok: true }), channelId: "C1", threadTs: "1.1", messages: thread, now: decidedAt + REDELIVERY_GRACE_MS + 60_000 });
  assert.deepEqual(out, { status: "sent" });
  assert.equal(deliveries[0].decision.idempotencyKey, KEY);
  assert.match(deliveries[0].attempt, /^\d+$/, "a re-send is a new run, so the thread's duplicate check does not skip it");
  const watch = await readFile(new URL("../agents/specification/agent/schedules/phase-watch.ts", import.meta.url), "utf8");
  assert.match(watch, /redeliver: revisionRedeliverer\(/);
  // Owner, 2026-12-06: a revision sent late, and the card after an automatic
  // send-back, get the thread's draft document like any other card.
  assert.match(watch, /redeliver: revisionRedeliverer\(\{ createClient: createGateGithubClient, documentsFor,/);
  assert.match(watch, /readinessWatch: readinessWatcher\(\{ createClient: createGateGithubClient, documentsFor,/);
  const attacher = async () => null;
  const withDraft = [];
  await revisionRedeliverer({ createClient: async () => fresh.client, documentsFor: () => attacher, deliver: async (input) => (withDraft.push(input), { status: "sent" }) })({ slack: async () => ({ ok: true }), channelId: "C1", threadTs: "1.1", messages: thread, now: decidedAt + REDELIVERY_GRACE_MS + 60_000 });
  assert.equal(withDraft[0].attachDocument, attacher);
});

// Owner, 2026-12-10: closure runs on the step runner only in the ISO
// workflow, so a revision tells the step runner's path the project's
// workflow from its project file, even for a project the platform has no
// record of.
test("a closure revision passes the project's workflow from its project file to the step runner's path", async () => {
  const run = async (files) => {
    const { slack } = fakeSlack();
    const { client } = fakeGithub({ files });
    let given = null;
    await deliverRecordedRevision({
      slack,
      channelId: "C1",
      threadTs: "1.1",
      threadMessages: [],
      decision: decision({ stage: "closure", reason: "Name an owner for the open item." }),
      createClient: async () => client,
      reviseStep: async (input) => {
        given = input;
        return { status: "sent", run: { id: "run-1" } };
      },
      now: () => "2026-12-10T10:00:00.000Z",
    });
    return given ? given.workflow : "not called";
  };
  assert.equal(await run({ [`${HEAD}:projects/demo/project.yaml`]: "id: demo\nworkflowDefinition: iso\n" }), "iso");
  assert.equal(await run({ [`${HEAD}:projects/demo/project.yaml`]: "id: demo\nworkflowDefinition: uiux-v1\n" }), "uiux-v1");
  assert.equal(await run({}), null, "the project file cannot be read: the platform's record decides");
});

// Live 2026-12-15 (lunch-poll-runner-3): the thread's record named the SRS
// session, and the newer UAT run was named only by its status. The gate
// handed the revision over without the messages' ts, so the newer status could
// not be told apart and the UAT revision went to the SRS agent.
test("a revision goes to the run the newest status names, not to an older recorded session", async () => {
  const srsBinding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.1", agent: "specification", sessionId: "sess-srs" });
  const uatStatus = unfinishedNotice({ agent: "tester", sessionId: "sess-uat", nextIndex: 40, ref: "m:uat" });
  const { slack } = fakeSlack();
  const { client } = fakeGithub();
  const sent = [];
  const result = await deliverRecordedRevision({
    slack,
    channelId: "C1",
    threadTs: "1.1",
    threadMessages: [{ ts: "10.0", text: srsBinding, botId: "B1" }, { ts: "20.0", text: uatStatus.text, botId: "B1" }],
    decision: decision(),
    createClient: async () => client,
    continueAgent: async (input) => (sent.push(input), { agent: input.agent, sessionId: input.sessionId, tool: "load_test_workspace" }),
    readReply: async () => ({ reply: null, question: null, cards: [], ended: false, nextIndex: 70 }),
    readTail: async () => 60,
    reviseStep: async () => ({ status: "not-step-runner" }),
    now: () => "2026-12-15T15:00:00.000Z",
  });
  assert.equal(result.status, "sent");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].sessionId, "sess-uat");
  assert.equal(sent[0].agent, "tester");
});


// Live 2026-12-15 (lunch-poll-runner-3): a finished UAT run left no marker in
// the thread, so the only record there, the SRS agent's, took a UAT revision
// twice. The step's own agent session (agent_sessions) is bound instead.
test("a UAT revision goes to the acceptance agent's newest session when the thread only names another agent", async () => {
  const srsBinding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.1", agent: "specification", sessionId: "sess-srs" });
  const { slack } = fakeSlack();
  const { client } = fakeGithub();
  const sent = [];
  const asked = [];
  const result = await deliverRecordedRevision({
    slack,
    channelId: "C1",
    threadTs: "1.1",
    threadMessages: [{ ts: "10.0", text: srsBinding, botId: "B1" }],
    decision: decision({ stage: "uat" }),
    createClient: async () => client,
    continueAgent: async (input) => (sent.push(input), { agent: input.agent, sessionId: input.sessionId, tool: "load_test_workspace" }),
    readReply: async () => ({ reply: null, question: null, cards: [], ended: false, nextIndex: 70 }),
    readTail: async () => 60,
    reviseStep: async () => ({ status: "not-step-runner" }),
    stageSession: async (input) => (asked.push(input), { agent: "acceptance", sessionId: "sess-uat" }),
    now: () => "2026-12-15T15:30:00.000Z",
  });
  assert.equal(result.status, "sent");
  assert.deepEqual(asked, [{ projectKey: "demo", agent: "acceptance" }]);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].agent, "acceptance");
  assert.equal(sent[0].sessionId, "sess-uat");
});

test("a revision whose thread already names the step's agent does not look the session up", async () => {
  const { slack } = fakeSlack();
  const { client } = fakeGithub();
  const sent = [];
  let looked = false;
  await deliverRecordedRevision({
    slack,
    channelId: "C1",
    threadTs: "1.1",
    threadMessages: [{ ts: "10.0", text: binding, botId: "B1" }],
    decision: decision({ stage: "testing" }),
    createClient: async () => client,
    continueAgent: async (input) => (sent.push(input), { agent: input.agent, sessionId: input.sessionId, tool: "load_test_workspace" }),
    readReply: async () => ({ reply: null, question: null, cards: [], ended: false, nextIndex: 70 }),
    readTail: async () => 60,
    reviseStep: async () => ({ status: "not-step-runner" }),
    stageSession: async () => ((looked = true), null),
    now: () => "2026-12-15T15:30:00.000Z",
  });
  assert.equal(looked, false);
  assert.equal(sent[0].sessionId, "sess-test");
});

// W1-5: the gate decision's acted-for record started the revision, so the
// revision's run carries its id as its request trace id. Without one, none is
// passed (and none is invented).
test("a revision hands the gate decision's acted-for record id to the step runner's path as the request trace id", async () => {
  const given = [];
  for (const requestTraceId of ["acted-for-1", null]) {
    const { slack } = fakeSlack();
    const { client } = fakeGithub({ files: { [`${HEAD}:projects/demo/project.yaml`]: "id: demo\nworkflowDefinition: iso\n" } });
    await deliverRecordedRevision({
      slack,
      channelId: "C1",
      threadTs: "1.1",
      threadMessages: [],
      decision: decision({ stage: "closure", reason: "Name an owner." }),
      createClient: async () => client,
      reviseStep: async (input) => {
        given.push(input);
        return { status: "sent", run: { id: "run-1" } };
      },
      now: () => "2026-12-10T10:00:00.000Z",
      requestTraceId,
    });
  }
  assert.equal(given[0].requestTraceId, "acted-for-1");
  assert.equal("requestTraceId" in given[1], false);
});
