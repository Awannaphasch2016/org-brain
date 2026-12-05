import assert from "node:assert/strict";
import test from "node:test";
import {
  deliverPhaseOutput,
  handleSpecificationInbound,
  isNewProjectRequest,
  phaseSessionFromThread,
  renderThreadProjectBinding,
  startProjectSetup,
} from "../lib/orchestrator.mjs";
import { continuePhaseSession, gateCardFromOutput, projectSetupTaskMessage, readPhaseFollowUp, readPhaseReply, readPhaseTailIndex } from "../lib/phase-hop.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const env = { VERCEL_URL: "factory.example" };
const auth = { authorization: "Bearer test" };
const REPO = "Awannaphasch2016/org-brain";
const HEAD = "a".repeat(40);

function setupCard(projectId = "task-tracker-lite") {
  return renderGateCard({ projectId, stage: "setup", repo: REPO, pr: 101, headSha: HEAD });
}

function factStream(facts) {
  const encoded = new TextEncoder().encode(`${JSON.stringify({ at: "2026-11-29T00:00:00.000Z", facts })}\n`);
  return {
    ok: true,
    body: {
      getReader() {
        let sent = false;
        return {
          async read() {
            if (sent) return { done: true, value: undefined };
            sent = true;
            return { done: false, value: encoded };
          },
          async cancel() { sent = true; },
        };
      },
    },
  };
}

test("gateCardFromOutput takes only a tool output's gate card", () => {
  const card = setupCard();
  assert.deepEqual(gateCardFromOutput({ pullNumber: 101, card }), { text: card.text, blocks: card.blocks });
  assert.equal(gateCardFromOutput({ card: { text: "hello", blocks: [{ type: "section" }] } }), null);
  assert.equal(gateCardFromOutput({ card: { text: "x", blocks: [{ type: "actions", block_id: "other:1" }] } }), null);
  assert.equal(gateCardFromOutput({ pullNumber: 101 }), null);
  assert.equal(gateCardFromOutput(null), null);
  assert.equal(gateCardFromOutput([card]), null);
});

test("readPhaseReply returns the gate card a completed tool call settled with", async () => {
  const card = setupCard();
  const facts = [
    { type: "call.requested", data: { callId: "c1", capability: { kind: "tool", name: "create_project" } } },
    { type: "call.settled", data: { callId: "c1", outcome: "completed", output: { pullNumber: 101, card } } },
    { type: "call.settled", data: { callId: "c2", outcome: "completed", output: { card } } },
    { type: "call.settled", data: { callId: "c3", outcome: "failed", output: { card: setupCard("other") } } },
    { type: "content.completed", data: { kind: "text", phase: "reply", value: "Setup pull request opened." } },
    { type: "turn.settled", data: { outcome: "completed" } },
  ];
  const fetchImpl = async () => factStream(facts);
  const turn = await readPhaseReply({ agent: "tor", sessionId: "sess-tor", env, auth, fetchImpl });
  assert.equal(turn.reply, "Setup pull request opened.");
  assert.equal(turn.cards.length, 1, "a repeated card is posted once and a failed call is ignored");
  assert.deepEqual(turn.cards[0], { text: card.text, blocks: card.blocks });
});

test("a top-level bot mention with no project and no bound session is a new project", () => {
  const bound = renderThreadProjectBinding({ projectId: "p1", threadTs: "1.1", agent: "tor", sessionId: "s1" });
  assert.equal(isNewProjectRequest({ projectId: null, botMentioned: true, threadMessages: [], isTopLevel: true }), true);
  assert.equal(isNewProjectRequest({ projectId: "p1", botMentioned: true, threadMessages: [], isTopLevel: true }), false);
  assert.equal(isNewProjectRequest({ projectId: null, botMentioned: false, threadMessages: [], isTopLevel: true }), false);
  assert.equal(isNewProjectRequest({ projectId: null, botMentioned: true, threadMessages: [], isTopLevel: false }), false);
  assert.equal(isNewProjectRequest({ projectId: null, botMentioned: true, threadMessages: [{ text: bound }], isTopLevel: true }), false);
});

test("the setup task asks the TOR agent for create_project with the pasted message unchanged", () => {
  const message = projectSetupTaskMessage({ text: "TOR body", channelId: "C1", messageTs: "9.9", threadTs: "9.9" });
  assert.match(message, /create_project/);
  assert.match(message, /Slack channel C1\./);
  assert.match(message, /Slack message ts 9\.9\./);
  assert.match(message, /User message: TOR body$/);
  assert.doesNotMatch(message, /Call load_tor_workspace first/);
});

test("startProjectSetup hands the message to the TOR agent and binds the thread to the setup project", async () => {
  const started = [];
  const card = setupCard("task-tracker-lite");
  const actor = { userId: "U0CFRUV378D", teamId: "T1", channelId: "C0CG6SG8PNW", threadTs: "9.9" };
  const setup = await startProjectSetup({
    text: "@ISO Workflows New project: Task Tracker Lite. TOR body",
    actor,
    channelId: "C0CG6SG8PNW",
    messageTs: "9.9",
    threadTs: "9.9",
    startAgent: async (input) => {
      started.push(input);
      return { agent: "tor", sessionId: "sess-setup", tool: "load_tor_workspace" };
    },
    readReply: async () => ({ reply: "Opened the setup pull request.", question: null, cards: [card] }),
  });
  assert.equal(started.length, 1);
  assert.equal(started[0].agent, "tor");
  assert.deepEqual(started[0].actor, actor);
  assert.match(started[0].message, /create_project/);
  assert.equal(setup.projectId, "task-tracker-lite");
  assert.deepEqual(setup.cards, [card]);
  const bound = phaseSessionFromThread([{ text: setup.binding }]);
  assert.equal(bound.projectId, "task-tracker-lite");
  assert.equal(bound.agent, "tor");
  assert.equal(bound.sessionId, "sess-setup");
});

test("startProjectSetup binds the setup session even before the TOR agent opened a setup pull request", async () => {
  const setup = await startProjectSetup({
    text: "@ISO Workflows hello",
    startAgent: async () => ({ agent: "tor", sessionId: "sess-ask", tool: "load_tor_workspace" }),
    readReply: async () => ({ reply: null, question: { interactionId: "ask-1", prompt: "Paste the TOR.", options: [] }, cards: [] }),
  });
  assert.equal(setup.projectId, null);
  // A pasted TOR in reply then reaches the same session.
  const bound = phaseSessionFromThread([{ text: setup.binding }]);
  assert.equal(bound.sessionId, "sess-ask");
  assert.equal(bound.projectId, null);
  assert.equal(setup.question.prompt, "Paste the TOR.");
});

test("deliverPhaseOutput posts each gate card with its buttons in the thread", async () => {
  const card = setupCard();
  const posts = [];
  await deliverPhaseOutput({
    binding: "binding",
    reply: "Opened.",
    cards: [card],
    threadTs: "9.9",
    post: async (payload) => posts.push(payload),
  });
  assert.deepEqual(posts.map((item) => item.text), ["This step started.\nbinding", "Opened.", card.text, "Next step for you: decide on the Project setup card above (pull request #101): Approve or Reject."]);
  assert.deepEqual(posts[2].blocks, card.blocks);
  assert.equal(posts[2].threadTs, "9.9");
});

test("a thread bound to a setup session continues it before the project is on the default branch", async () => {
  const binding = renderThreadProjectBinding({ projectId: "task-tracker-lite", threadTs: "9.9", agent: "tor", sessionId: "sess-setup" });
  const continued = [];
  const outcome = await handleSpecificationInbound({
    readTail: async () => -1,
    projectState: null,
    text: "The sponsor is the operations lead.",
    threadMessages: [{ text: binding }],
    startAgent: async () => assert.fail("a bound setup session is continued, not restarted"),
    continueAgent: async (input) => {
      continued.push(input);
      return { agent: "tor", sessionId: "sess-setup", tool: "load_tor_workspace" };
    },
    readReply: async () => ({ reply: "Noted.", question: null, cards: [] }),
  });
  assert.equal(continued.length, 1);
  assert.equal(continued[0].sessionId, "sess-setup");
  assert.equal(outcome.resumed, true);
  assert.equal(outcome.agent, "tor");
  assert.equal(outcome.reply, "Noted.");
});

function linesStream(lines, headers = {}) {
  const encoded = new TextEncoder().encode(lines.map((facts) => `${JSON.stringify({ at: "2026-11-29T00:00:00.000Z", facts })}\n`).join(""));
  return {
    ok: true,
    headers: { get: (name) => headers[name.toLowerCase()] ?? null },
    body: {
      getReader() {
        let sent = false;
        return {
          async read() {
            if (sent) return { done: true, value: undefined };
            sent = true;
            return { done: false, value: encoded };
          },
          async cancel() { sent = true; },
        };
      },
      async cancel() {},
    },
  };
}

test("readPhaseTailIndex reads the stream tail header without following the stream", async () => {
  const urls = [];
  const tail = await readPhaseTailIndex({
    agent: "tor",
    sessionId: "sess-tor",
    env,
    auth,
    fetchImpl: async (url) => {
      urls.push(url);
      return linesStream([], { "x-eve-stream-tail-index": "41" });
    },
  });
  assert.equal(tail, 41);
  assert.equal(urls[0], "https://factory.example/eve/tor/v1/session/sess-tor/stream?startIndex=-1&includeTailIndex=1");
  const missing = await readPhaseTailIndex({ agent: "tor", sessionId: "s", env, auth, fetchImpl: async () => linesStream([]) });
  assert.equal(missing, null);
});

test("a free-text answer gets the agent's next turn, not the first question again", async () => {
  // Live 2026-11-29: each thread reply re-posted the TOR agent's first question,
  // because the reply was read from the start of the session stream.
  const stream = [
    [{ type: "interaction.opened", data: { interactionId: "ask-1", request: { kind: "question", prompt: "Who is the customer contact?", options: [] } } }],
    [{ type: "turn.paused", data: { awaiting: [{ interactionId: "ask-1" }] } }],
    [{ type: "response.submitted", data: { interactionId: "ask-1" } }],
    [{ type: "interaction.opened", data: { interactionId: "ask-2", request: { kind: "question", prompt: "What is the delivery date?", options: [] } } }],
    [{ type: "turn.paused", data: { awaiting: [{ interactionId: "ask-2" }] } }],
  ];
  const tailBeforeAnswer = 1;
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    calls.push(`${method} ${url}`);
    if (url.includes("includeTailIndex=1")) return linesStream([], { "x-eve-stream-tail-index": String(tailBeforeAnswer) });
    if (method === "POST") return { ok: true, async json() { return { sessionId: "sess-tor", deliveryId: "d2" }; } };
    const start = Number(new URL(url).searchParams.get("startIndex") ?? "0");
    return linesStream(stream.slice(start));
  };
  const binding = renderThreadProjectBinding({ projectId: "task-tracker-lite-3", threadTs: "1.1", agent: "tor", sessionId: "sess-tor" });
  const outcome = await handleSpecificationInbound({
    projectState: { id: "task-tracker-lite-3", status: "active", workflowDefinition: "iso", tor: { status: "none" }, projectPlan: { status: "none" }, srs: { status: "none" } },
    text: "Just me. Role PM, internal team.",
    threadMessages: [{ text: binding }],
    continueAgent: (input) => continuePhaseSession({ ...input, env, auth, fetchImpl }),
    readReply: (invoked) => readPhaseReply({ ...invoked, env, auth, fetchImpl }),
    readTail: (target) => readPhaseTailIndex({ ...target, env, auth, fetchImpl }),
  });
  assert.equal(outcome.resumed, true);
  assert.equal(outcome.question.prompt, "What is the delivery date?");
  assert.deepEqual(calls.map((call) => call.replace("https://factory.example/eve/tor/v1/session/sess-tor", "")), [
    "GET /stream?startIndex=-1&includeTailIndex=1",
    "POST ",
    "GET /stream?startIndex=2",
  ]);
});

test("without a tail position nothing is sent and no older answer is read", async () => {
  // Live 2026-12-02: a failed tail lookup read the session from its start and
  // posted the agent's previous answer as the reply to a revision.
  const seen = [];
  const sent = [];
  let lookups = 0;
  const binding = renderThreadProjectBinding({ projectId: "p", threadTs: "1.1", agent: "tor", sessionId: "sess-tor" });
  await assert.rejects(handleSpecificationInbound({
    projectState: null,
    text: "answer",
    threadMessages: [{ text: binding }],
    continueAgent: async (input) => (sent.push(input), { agent: "tor", sessionId: "sess-tor", tool: "load_tor_workspace" }),
    readReply: async (invoked) => {
      seen.push(invoked);
      return { reply: "an older answer", question: null, cards: [] };
    },
    readTail: async () => { lookups += 1; throw new Error("tail unavailable"); },
    tailSleep: async () => undefined,
  }), /could not find where tor's output ends; the message was not sent/);
  assert.equal(lookups, 3, "the lookup is tried again before giving up");
  assert.deepEqual(sent, []);
  assert.deepEqual(seen, []);
  // A lookup that recovers on a retry sends the message and reads only after the tail.
  let attempt = 0;
  await handleSpecificationInbound({
    projectState: null,
    text: "answer",
    threadMessages: [{ text: binding }],
    continueAgent: async (input) => (sent.push(input), { agent: "tor", sessionId: "sess-tor", tool: "load_tor_workspace" }),
    readReply: async (invoked) => (seen.push(invoked), { reply: "ok", question: null, cards: [] }),
    readTail: async () => { attempt += 1; if (attempt < 2) throw new Error("flaky"); return 41; },
    tailSleep: async () => undefined,
  });
  assert.equal(sent.length, 1);
  assert.equal(seen[0].startIndex, 42);
});

test("after a phase is approved, a message in its thread starts the next phase", async () => {
  // Live 2026-11-29: the thread was still bound to the approved SRS session,
  // so "what is next?" went back to it instead of starting the design phase.
  const binding = renderThreadProjectBinding({
    projectId: "task-tracker-lite-3",
    threadTs: "9.9",
    agent: "specification",
    sessionId: "sess-srs",
    idempotencyKey: "srs-key",
    pr: 92,
  });
  const started = [];
  const outcome = await handleSpecificationInbound({
    readTail: async () => -1,
    projectState: {
      id: "task-tracker-lite-3",
      status: "active",
      workflowDefinition: "iso",
      tor: { status: "approved" },
      projectPlan: { status: "approved" },
      srs: { status: "approved" },
      architecture: { status: "none" },
    },
    text: "what is next?",
    threadMessages: [{ text: binding }],
    continueAgent: async () => assert.fail("the approved SRS session is not continued"),
    startAgent: async (input) => {
      started.push(input);
      return { agent: input.agent, sessionId: "sess-arch" };
    },
    readReply: async () => ({ reply: "Loading the approved SRS.", question: null, cards: [], ended: true }),
    recordSession: async () => assert.fail("the old gate's session record is not reused"),
  });
  assert.equal(started.length, 1);
  assert.equal(started[0].agent, "architecture");
  assert.match(started[0].message, /Call load_approved_srs first/);
  assert.equal(phaseSessionFromThread([{ text: outcome.binding }]).sessionId, "sess-arch");
  assert.equal(phaseSessionFromThread([{ text: outcome.binding }]).pr, null);

  // While the bound phase is still open, the message continues its session.
  const continued = [];
  await handleSpecificationInbound({
    projectState: { id: "task-tracker-lite-3", status: "active", workflowDefinition: "iso", tor: { status: "approved" }, projectPlan: { status: "approved" }, srs: { status: "none" } },
    text: "one more change",
    threadMessages: [{ text: binding }],
    continueAgent: async (input) => {
      continued.push(input);
      return { agent: input.agent, sessionId: input.sessionId };
    },
    readReply: async () => ({ reply: "Revised.", question: null, cards: [], ended: true }),
    readTail: async () => 3,
    startAgent: async () => assert.fail("an open phase keeps its session"),
  });
  assert.equal(continued[0].sessionId, "sess-srs");
});

test("a refused setup still binds the thread, so the owner's reply reaches the TOR session", async () => {
  // Live 2026-11-29: setup was refused, no binding was posted, and the reply
  // "Setup" in that thread got no answer.
  const setup = await startProjectSetup({
    text: "<@U0BOT> New project",
    channelId: "C0CG6SG8PNW",
    messageTs: "1.1",
    threadTs: "1.1",
    startAgent: async () => ({ agent: "tor", sessionId: "sess-setup" }),
    readReply: async () => ({ reply: "The project id already has an open branch.", question: null, cards: [], ended: true }),
  });
  assert.equal(setup.projectId, null);
  const bound = phaseSessionFromThread([{ text: setup.binding }]);
  assert.equal(bound.sessionId, "sess-setup");
  assert.equal(bound.agent, "tor");
  const continued = [];
  await handleSpecificationInbound({
    projectState: null,
    text: "Setup",
    threadMessages: [{ text: setup.binding }],
    continueAgent: async (input) => {
      continued.push(input);
      return { agent: input.agent, sessionId: input.sessionId };
    },
    readReply: async () => ({ reply: "Trying again.", question: null, cards: [], ended: true }),
    readTail: async () => 5,
    startAgent: async () => assert.fail("the setup session is continued"),
  });
  assert.equal(continued[0].sessionId, "sess-setup");
  const slack = await (await import("node:fs/promises")).readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(slack, /if \(projectId \|\| boundSetup\?\.sessionId\)/);
});

test("transport records are not counted, so a resumed read does not skip the gate card", async () => {
  // Live 2026-11-30 (project plan, pull request #158): the reply was posted
  // and the gate card was not. Heartbeats sent while the tool ran were counted
  // as stream lines, so the next read started past the tool's result.
  const card = { text: "Gate project-plan", blocks: [{ type: "actions", block_id: "gate:project-plan:158:bb527ea7e41a", elements: [] }] };
  const stored = [
    { at: "t", facts: [{ type: "interaction.opened", data: { interactionId: "ask-1", request: { kind: "question", prompt: "Estimator?", options: [] } } }] },
    { at: "t", facts: [{ type: "turn.paused", data: {} }] },
    { at: "t", facts: [{ type: "response.submitted", data: { interactionId: "ask-1" } }] },
    { at: "t", facts: [{ type: "call.settled", data: { outcome: "completed", output: { number: 158, card } } }] },
    { at: "t", facts: [{ type: "content.completed", data: { kind: "text", phase: "reply", value: "Plan opened as #158." } }] },
    { at: "t", facts: [{ type: "turn.settled", data: {} }] },
  ];
  const body = (records) => new Response(records.map((record) => `${JSON.stringify(record)}\n`).join(""));
  const starts = [];
  const fetchImpl = async (url) => {
    const start = Number(new URL(url).searchParams.get("startIndex") ?? "0");
    starts.push(start);
    // The first read stops while the tool is still running.
    if (starts.length === 1) return body([...stored.slice(0, 3), { $eve: "heartbeat" }, { $eve: "heartbeat" }, { $eve: "stream.lease-ended" }]);
    return body([{ $eve: "position", next: start }, ...stored.slice(start)]);
  };
  const turn = await readPhaseFollowUp({ agent: "project-planner", sessionId: "s", answeredInteractionId: "ask-1", env, auth, fetchImpl, budgetMs: 60_000, sleep: async () => {} });
  assert.deepEqual(starts, [0, 3]);
  assert.equal(turn.reply, "Plan opened as #158.");
  assert.equal(turn.cards.length, 1);
  assert.equal(turn.ended, true);
  assert.equal(turn.nextIndex, 6);
});
