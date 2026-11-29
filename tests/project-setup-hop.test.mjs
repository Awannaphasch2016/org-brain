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
import { gateCardFromOutput, projectSetupTaskMessage, readPhaseReply } from "../lib/phase-hop.mjs";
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

test("startProjectSetup posts no binding when the TOR agent opened no setup pull request", async () => {
  const setup = await startProjectSetup({
    text: "@ISO Workflows hello",
    startAgent: async () => ({ agent: "tor", sessionId: "sess-ask", tool: "load_tor_workspace" }),
    readReply: async () => ({ reply: null, question: { interactionId: "ask-1", prompt: "Paste the TOR.", options: [] }, cards: [] }),
  });
  assert.equal(setup.projectId, null);
  assert.equal(setup.binding, null);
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
  assert.deepEqual(posts.map((item) => item.text), ["binding", "Opened.", card.text]);
  assert.deepEqual(posts[2].blocks, card.blocks);
  assert.equal(posts[2].threadTs, "9.9");
});

test("a thread bound to a setup session continues it before the project is on the default branch", async () => {
  const binding = renderThreadProjectBinding({ projectId: "task-tracker-lite", threadTs: "9.9", agent: "tor", sessionId: "sess-setup" });
  const continued = [];
  const outcome = await handleSpecificationInbound({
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
