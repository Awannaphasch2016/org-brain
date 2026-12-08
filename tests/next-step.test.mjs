// Owner, 2026-12-04: every agent turn ends with the person's next step,
// worked out by karant.ai. Live 2026-12-03 (Task Tracker Lite 1675): the
// Tester's reply ended with two options and no way to pick either, and the
// status line said "Ready for you below" though no card came.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { nextStepLine, pendingDecisionReader } from "../lib/next-step.mjs";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { finalNotice } from "../lib/thread-work.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const HEAD = "a".repeat(40);
const card = (stage = "testing", pr = 302) => renderGateCard({ projectId: "demo", stage, repo: "o/r", pr, headSha: HEAD });

test("a turn with a card says to decide on it, with the card's own buttons", () => {
  assert.equal(nextStepLine({ cards: [card()] }), "*Next step for you:* decide on the Testing card above (pull request #302): Approve, Reject, or Request revision.");
  assert.equal(nextStepLine({ cards: [card("setup", 101)] }), "*Next step for you:* decide on the Project setup card above (pull request #101): Approve or Reject.");
  assert.equal(nextStepLine({ question: { interactionId: "i" } }), "*Next step for you:* answer the question above. The agent waits for your answer.");
  assert.equal(nextStepLine({ ended: false }), null, "still working: the working notice says what happens");
  assert.equal(nextStepLine({ failed: { outcome: "failed" } }), null, "failed: the failure notice says what to do");
});

test("a reply with no card points to the card still waiting earlier in the thread", () => {
  // The 1675 case: a reply about OI-015 while the Testing card for #302 waited.
  const line = nextStepLine({ pending: { pr: 302, step: "Testing", url: "https://github.com/o/r/pull/302" } });
  assert.equal(line, "*Next step for you:* the Testing card for <https://github.com/o/r/pull/302|pull request #302>, earlier in this thread, is waiting for your decision: Approve, Reject, or Request revision. Nothing else is needed from you before that.");
  assert.match(nextStepLine({}), /nothing is waiting for you\. karant.ai posts here when something needs you\. To give the agent an instruction, reply in this thread\.$/);
});

test("the waiting card is found from the thread and its pull request", async () => {
  const thread = [
    { ts: "1.0", user: "U1", text: "root" },
    { ts: "5.0", isMe: true, text: card().text },
    { ts: "6.0", user: "U1", text: "OI-015 is done" },
  ];
  const client = {
    owner: "o",
    repo: "r",
    identity: { botLogin: "factory[bot]" },
    async request(method, path) {
      if (path === "/repos/o/r/pulls/302") return { number: 302, state: "open", head: { sha: HEAD } };
      if (/\/pulls\/302\/(reviews|comments)$/.test(path) || path === "/repos/o/r/issues/302/comments") return [];
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  const read = pendingDecisionReader(async () => client);
  assert.deepEqual(await read(thread), { pr: 302, step: "Testing", url: "https://github.com/o/r/pull/302" });
  assert.equal(await read([]), null);
  assert.equal(pendingDecisionReader(null), null);
});

test("deliverPhaseOutput posts the next step last, and the status line says what came", async () => {
  const posts = [];
  const updates = [];
  const status = { startedAt: null, ref: null, update: async (payload) => updates.push(payload) };
  await deliverPhaseOutput({
    reply: "I marked OI-015 resolved.",
    ended: true,
    agent: "tester",
    sessionId: "s",
    threadMessages: [{ ts: "5.0", isMe: true, text: card().text }],
    pendingDecision: async (messages) => (messages.length ? { pr: 302, step: "Testing", url: null } : null),
    post: async (payload) => posts.push(payload),
    status,
    review: null,
  });
  assert.equal(posts[0].text, "I marked OI-015 resolved.");
  assert.equal(posts.at(-1).text, "Next step for you: the Testing card for pull request #302, earlier in this thread, is waiting for your decision: Approve, Reject, or Request revision. Nothing else is needed from you before that.");
  assert.equal(posts.at(-1).blocks[0].type, "context");
  assert.match(updates[0].text, /^Testing: done\. The reply is below\./);

  const withCard = [];
  const cardUpdates = [];
  await deliverPhaseOutput({ cards: [card()], ended: true, agent: "tester", sessionId: "s", post: async (payload) => withCard.push(payload), status: { update: async (payload) => cardUpdates.push(payload) }, review: null, pendingDecision: async () => assert.fail("a posted card is the next step") });
  assert.match(withCard.at(-1).text, /^Next step for you: decide on the Testing card above/);
  assert.match(cardUpdates[0].text, /^Testing: done\. Your decision is needed on the card below\./);
  assert.doesNotMatch(finalNotice({ agent: "tester", state: "done" }).text, /Ready for you below/);
});

test("every phase agent is told to say how each option is chosen, and to ask questions with ask_question", async () => {
  // Kept once in the shared extension (tests/shared-agent-context.test.mjs
  // checks that every phase agent mounts it).
  const shared = await readFile(new URL("../packages/iso-agent-shared/extension/instructions.md", import.meta.url), "utf8");
  assert.match(shared, /## When you offer the person a choice\n\nOwner, 2026-12-04: karant.ai ends every turn with the person's next step/);
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.equal((slack.match(/\n\s+threadMessages,\n/g) ?? []).length >= 2, true);
});

test("issue #380: when the card's deciders are known, the next-step line names them instead of telling every reader 'you'", () => {
  const one = nextStepLine({ cards: [card("uiux", 1)], deciders: ["U0CFRUV378D"] });
  assert.match(one, /^\*Next step:\* <@U0CFRUV378D> decides on the UI\/UX design card above \(pull request #1\): Approve, Reject, or Request revision\./);
  const two = nextStepLine({ cards: [card("release", 3)], deciders: ["U1", "U2", "U1"] });
  assert.match(two, /^\*Next step:\* <@U1> and <@U2> decide on the Release card above \(pull request #3\)/);
  assert.match(nextStepLine({ cards: [card("uiux", 1)] }), /^\*Next step for you:\* decide on the UI\/UX design card above/, "without named deciders it reads as before");
});
