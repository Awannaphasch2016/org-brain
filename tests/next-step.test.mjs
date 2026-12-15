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
import { readiness, withReadiness } from "../lib/readiness.mjs";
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

test("the line names the AI agents that may decide the card first, and only for a decision", () => {
  const agents = [{ name: "Review <bot>", forUser: "U1" }];
  assert.equal(nextStepLine({ cards: [card()], deciders: ["U1"], agents }), "*Next step:* <@U1> decides on the Testing card above (pull request #302): Approve, Reject, or Request revision. An AI agent may decide it first: Review &lt;bot&gt;, for <@U1>.");
  const two = nextStepLine({ cards: [card()], deciders: ["U1", "U2"], agents: [...agents, { name: "Other", forUser: "U2" }, ...agents] });
  assert.match(two, / AI agents may decide it first: Review &lt;bot&gt;, for <@U1>; Other, for <@U2>\.$/);
  assert.match(nextStepLine({ pending: { pr: 302, step: "Testing" }, agents }), /Nothing else is needed from you before that\. An AI agent may decide it first/);
  assert.equal(nextStepLine({ question: { interactionId: "i" }, agents }), "*Next step for you:* answer the question above. The agent waits for your answer.");
  assert.doesNotMatch(nextStepLine({ agents }), /AI agent/);
});

test("a reply with no card points to the card still waiting earlier in the thread", () => {
  // The 1675 case: a reply about OI-015 while the Testing card for #302 waited.
  const line = nextStepLine({ pending: { pr: 302, step: "Testing", url: "https://github.com/o/r/pull/302" } });
  assert.equal(line, "*Next step for you:* the Testing card for <https://github.com/o/r/pull/302|pull request #302>, earlier in this thread, is waiting for your decision: Approve, Reject, or Request revision. Nothing else is needed from you before that.");
  assert.match(nextStepLine({}), /nothing is waiting for you\. karant.ai posts here when something needs you\. To give the agent an instruction, reply in this thread\.$/);
});

test("the waiting card is found in the card registry and its pull request, never in the thread's text", async () => {
  // Owner, 2026-12-09 (#386): the thread's text is not read at all.
  const thread = [{ ts: "5.0", isMe: true, text: card().text }];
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
  const row = { project_key: "demo", stage: "testing", pr: 302, head_sha: HEAD, repo: "o/r", message_ts: "5.0", state: "open" };
  const asked = [];
  const registry = { open: async (where) => { asked.push(where); return where.threadTs === "1.0" ? row : null; } };
  const read = pendingDecisionReader(async () => client, { registry });
  assert.deepEqual(await read(thread, { channelId: "C1", threadTs: "1.0" }), { pr: 302, step: "Testing", url: "https://github.com/o/r/pull/302", projectId: "demo", stage: "testing" });
  assert.deepEqual(asked, [{ channelId: "C1", threadTs: "1.0" }]);
  assert.equal(await read(thread, { channelId: "C1", threadTs: "2.0" }), null, "a thread with no registered card has none waiting, whatever its text says");
  assert.equal(await read(thread), null, "without its thread, nothing is guessed");
  assert.equal(pendingDecisionReader(null), null);
});

// Issue #435: a database note said the Build card "is waiting for your
// decision: Approve, Reject, or Request revision" while that card's check
// had failed (no Approve on it) and its work had gone back to the agent.
test("the line for a card earlier in the thread says what that card offers now", async () => {
  const where = { pr: 25, step: "Build", url: "https://github.com/o/r/pull/25", stage: "implementation" };
  const failed = { state: "failed", passed: 2, total: 3 };
  assert.equal(
    nextStepLine({ pending: { ...where, shown: failed, sentBack: true } }),
    "*Next step for you:* nothing yet. A mandatory check failed on the Build card for <https://github.com/o/r/pull/25|pull request #25>, earlier in this thread, and the work went back to the agent automatically; a new card follows when it pushes a fix. You can still decide now: Reject or Request revision.",
  );
  assert.equal(
    nextStepLine({ pending: { ...where, shown: failed, sentBack: false } }),
    "*Next step for you:* the Build card for <https://github.com/o/r/pull/25|pull request #25>, earlier in this thread, is waiting for your decision: Reject or Request revision. Approve is not offered because a mandatory check failed.",
  );
  assert.match(nextStepLine({ pending: { ...where, shown: { state: "running", passed: 1, total: 3 } } }), /is waiting for your decision: Approve, Reject, or Request revision\. Approve appears on it once its checks pass; the other buttons work now\. Nothing else is needed from you before that\.$/);
  assert.match(nextStepLine({ pending: { ...where, shown: { state: "passed", passed: 3, total: 3 } } }), /is waiting for your decision: Approve, Reject, or Request revision\. Nothing else is needed from you before that\.$/);

  // The reader takes what the card shows from the card's own message, named
  // by the registry's timestamp.
  const posted = withReadiness(card("implementation", 25), readiness({ stage: "implementation", projectId: "demo", checkRuns: [{ name: "check", status: "completed", conclusion: "success" }, { name: "project", status: "completed", conclusion: "failure" }, { name: "verify", status: "completed", conclusion: "success" }] }), { note: "Sent back to the agent automatically (attempt 1 of 2). A new card follows when it pushes a fix." });
  const client = {
    owner: "o",
    repo: "r",
    identity: { botLogin: "factory[bot]" },
    async request(method, path) {
      if (path === "/repos/o/r/pulls/25") return { number: 25, state: "open", head: { sha: HEAD } };
      if (/\/pulls\/25\/(reviews|comments)$/.test(path) || path === "/repos/o/r/issues/25/comments") return [];
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  const registry = { open: async () => ({ project_key: "demo", stage: "implementation", pr: 25, head_sha: HEAD, repo: "o/r", message_ts: "7.0", state: "open" }) };
  const read = pendingDecisionReader(async () => client, { registry });
  const thread = [{ ts: "6.0", bot_id: "B", text: "an earlier card", blocks: card("implementation", 24).blocks }, { ts: "7.0", bot_id: "B", text: posted.text, blocks: posted.blocks }];
  const pending = await read(thread, { channelId: "C1", threadTs: "1.0" });
  assert.deepEqual({ shown: pending.shown, sentBack: pending.sentBack }, { shown: { state: "failed", passed: 2, total: 3 }, sentBack: true });
  assert.match(nextStepLine({ pending }), /^\*Next step for you:\* nothing yet\. A mandatory check failed on the Build card for/);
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
  assert.match(updates[0].text, /^Testing: replied\. The reply is below; no approval card was posted\./);
  assert.equal(updates[0].line.state, "done", "a pending card without its step keeps the plain line");

  // Owner, 2026-12-09 (#386): with the waiting card known, the project's
  // message in the channel says it waits for a decision and names who decides.
  const asked = [];
  const pendingUpdates = [];
  const pendingPosts = [];
  await deliverPhaseOutput({
    reply: "The hand-over is waiting for your decision.",
    ended: true,
    agent: "release",
    sessionId: "s",
    threadTs: "1796687223.788509",
    actor: { userId: "U9", teamId: "T1", channelId: "C1", threadTs: "1796687223.788509" },
    pendingDecision: async (messages, where) => { asked.push(where); return { pr: 4, step: "Release", url: null, projectId: "clinic-booking-uiux", stage: "release" }; },
    approvalFor: async ({ projectId, stage }) => (projectId === "clinic-booking-uiux" && stage === "release" ? { mode: "named", rule: "any", approvers: ["U0CFRUV378D"], agents: [{ name: "Reviewer bot", forUser: "U0CFRUV378D" }] } : null),
    post: async (payload) => pendingPosts.push(payload),
    status: { update: async (payload) => pendingUpdates.push(payload) },
    review: null,
  });
  assert.deepEqual(asked, [{ channelId: "C1", threadTs: "1796687223.788509" }]);
  assert.deepEqual(pendingUpdates[0].line, { stage: "release", state: "decision", waitingFor: ["U0CFRUV378D"] });
  assert.match(pendingPosts.at(-1).text, / An AI agent may decide it first: Reviewer bot, for <@U0CFRUV378D>\.$/, "the plan's agents reach the posted line");

  const withCard = [];
  const cardUpdates = [];
  await deliverPhaseOutput({ cards: [card()], ended: true, agent: "tester", sessionId: "s", post: async (payload) => withCard.push(payload), status: { update: async (payload) => cardUpdates.push(payload) }, review: null, pendingDecision: async () => assert.fail("a posted card is the next step") });
  assert.match(withCard.at(-1).text, /^Next step for you: decide on the Testing card above/);
  assert.match(cardUpdates[0].text, /^Testing: done\. Your decision is needed on the card below\./);
  assert.doesNotMatch(finalNotice({ agent: "tester", state: "done" }).text, /Ready for you below/);
});

test("a turn that fails after posting its card ends as a decision: the error is named after the card, with no Try again (live 10 Dec, #435)", async () => {
  // The SRS run's tool posted its card; the agent's next model call then
  // failed on the OpenRouter key's limit. The status said "stopped with an
  // error" with Try again, and the project's line in the channel followed.
  const posts = [];
  const updates = [];
  await deliverPhaseOutput({
    cards: [card("srs", 6)],
    ended: true,
    failed: { outcome: "failed", message: "This request requires more credits, or fewer max_tokens." },
    agent: "specification",
    sessionId: "s",
    threadTs: "1.0",
    actor: { userId: "U9", teamId: "T1", channelId: "C1", threadTs: "1.0" },
    approvalFor: async () => ({ mode: "named", rule: "any", approvers: ["U0CFRUV378D"] }),
    pendingDecision: async () => assert.fail("the card this turn posted is the one to decide"),
    post: async (payload) => posts.push(payload),
    status: { update: async (payload) => updates.push(payload) },
    review: null,
  });
  assert.equal(updates.length, 1);
  assert.equal(updates[0].text, "Requirements (SRS): done. Your decision is needed on its approval card. Waiting for <@U0CFRUV378D>. The agent stopped with an error after posting the card: This request requires more credits, or fewer max_tokens. That does not change the card, so Try again is not needed.");
  assert.deepEqual(updates[0].line, { agent: "specification", state: "decision", waitingFor: ["U0CFRUV378D"] });
  assert.doesNotMatch(JSON.stringify(updates[0].blocks), /run_retry/, "no Try again under a card that waits");
  assert.match(posts.at(-1).text, /^Next step: <@U0CFRUV378D> decides on the Requirements \(SRS\) card above \(pull request #6\)/);

  // Without a status message, the notice is posted and the channel line still follows.
  const followed = [];
  const plain = [];
  await deliverPhaseOutput({ cards: [card("srs", 6)], ended: true, failed: { outcome: "failed", message: "boom" }, agent: "specification", sessionId: "s", approvalFor: async () => null, followLine: (line) => followed.push(line), post: async (payload) => plain.push(payload), review: null });
  assert.ok(plain.some((payload) => /^Requirements \(SRS\): done\. Your decision is needed on its approval card\. The agent stopped with an error after posting the card: boom\./.test(payload.text)));
  assert.deepEqual(followed, [{ agent: "specification", state: "decision", waitingFor: [] }]);

  // A turn that fails with no card still says it stopped, with Try again.
  const stopped = [];
  await deliverPhaseOutput({ ended: true, failed: { outcome: "failed", message: "model call failed" }, agent: "specification", sessionId: "s", post: async () => {}, status: { update: async (payload) => stopped.push(payload) }, review: null });
  assert.match(stopped[0].text, /^Requirements \(SRS\) stopped with an error: model call failed\./);
  assert.match(JSON.stringify(stopped[0].blocks), /run_retry/);
  assert.equal(stopped[0].line.state, "failed");
});

test("every phase agent is told to say how each option is chosen, and to ask questions with ask_question", async () => {
  // Kept once in the harness registry (tests/shared-agent-context.test.mjs
  // checks that every phase agent is given it).
  const shared = await readFile(new URL("../harness/instructions/slack-writing.md", import.meta.url), "utf8");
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

test("the UAT agent never asks for or records a password (org-brain-ui #15, ST-UAT-08)", async () => {
  const core = await readFile(new URL("../agents/acceptance/agent/core.md", import.meta.url), "utf8");
  assert.match(core, /Never ask for a password, token or other secret, and never write one in a question, the thread, the register or the report/);
});
