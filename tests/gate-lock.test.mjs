// CD-032 (owner, 2026-12-02): while a step waits at its gate, an ordinary
// thread message reaches no agent and changes nothing.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { decisionLine, decisionRecord } from "../lib/decision-log.mjs";
import { buildDecision, renderDecisionComment } from "../lib/gate-decision.mjs";
import { gateLockNotice, latestGateCard, pendingGate } from "../lib/gate-lock.mjs";

const HEAD = "b".repeat(40);
const BOT = "factory-bot[bot]";
const card = (pr) => ({ text: `Testing: ready for your decision (pull request #${pr})`, bot_id: "B1", ts: `${pr}.0` });

test("the newest gate card in the thread names the pull request waiting for a decision", () => {
  assert.deepEqual(latestGateCard([card(287), { text: "hello", user: "U1" }, card(295)]), { pr: 295, ts: "295.0" });
  assert.equal(latestGateCard([{ text: "Testing: ready for your decision (pull request #9)", user: "U1" }]), null, "a person's message is not a card");
  assert.equal(latestGateCard([{ text: "nothing", bot_id: "B1" }]), null);
});

function github({ state = "open", decidedHead = null } = {}) {
  const comments = decidedHead
    ? [{ body: renderDecisionComment(buildDecision({ projectId: "demo", stage: "testing", repo: "o/r", pr: 295, headSha: decidedHead, action: "revise", decidedBy: "slack:T:U0CFRUV378D", decidedAt: "2026-12-02T19:00:00.000Z", slack: { channel: "C1", ts: "1", verification: "hmac", requestTimestamp: "1" }, idempotencyKey: "k" }), "bot"), user: { login: BOT } }]
    : [];
  return {
    owner: "o",
    repo: "r",
    identity: { botLogin: BOT },
    async request(method, path) {
      if (path === "/repos/o/r/pulls/295") return { number: 295, state, head: { sha: HEAD } };
      if (/\/pulls\/295\/(reviews|comments)$/.test(path)) return [];
      if (path === "/repos/o/r/issues/295/comments") return comments;
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
}

test("a gate is pending while its pull request is open and its current commit has no decision", async () => {
  const thread = [card(295)];
  assert.deepEqual(await pendingGate(github(), thread), { pr: 295, headSha: HEAD, cardTs: "295.0" });
  assert.equal(await pendingGate(github({ decidedHead: HEAD }), thread), null, "a decision for this commit ends the wait (the agent works again)");
  assert.deepEqual((await pendingGate(github({ decidedHead: "c".repeat(40) }), thread))?.pr, 295, "a decision for an older commit does not count");
  assert.equal(await pendingGate(github({ state: "closed" }), thread), null);
  assert.equal(await pendingGate(github(), [{ text: "hi", user: "U1" }]), null, "no card, no gate");
});

test("a message at a pending gate is refused privately, logged as refused, and never reaches the agent", async () => {
  assert.match(gateLockNotice({ pr: 295 }), /waiting for your decision on pull request #295, so this message was not passed to the agent and changed nothing\. Use the buttons on its card/);
  const refused = decisionRecord({ projectId: "demo", answer: "please also fix X", userId: "U0CFRUV378D", at: "2026-12-02T19:01:00.000Z", source: "refused" });
  assert.match(decisionLine(refused), /^Not accepted while the step waits for a decision/);
  const channel = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  const gateAt = channel.indexOf("await gate.consumeReasonReply(ctx, message)");
  const lockAt = channel.indexOf("pending = await waitingCard({ registry: cardRegistry(), createClient: createGateGithubClient, channelId: ctx.slack.channelId, threadTs: message.threadTs });");
  const routeAt = channel.indexOf("const projectId = projectIdFromThread(threadMessages)");
  assert.ok(gateAt > 0 && lockAt > gateAt && routeAt > lockAt, "the lock runs after the gate's own reason check and before any routing to an agent");
  const block = channel.slice(lockAt, routeAt);
  assert.match(block, /await whisper\(.*, message\.author\.userId, gateLockNotice\(pending\)\)/);
  assert.match(block, /source: "refused"/);
  assert.match(block, /return null;/);
});

// Owner, 2026-12-09 (#386): the card waiting in a thread is the registry's
// open card whose pull request is open with no decision for its head.
test("the waiting card comes from the card registry, and GitHub says whether it still waits", async () => {
  const { waitingCard } = await import("../lib/gate-lock.mjs");
  const row = { project_key: "demo", stage: "testing", pr: 295, head_sha: HEAD, repo: "o/r", message_ts: "295.0", state: "open" };
  const registry = (found) => ({ open: async () => found });
  const createClient = async () => github();
  assert.deepEqual(await waitingCard({ registry: registry(row), createClient, channelId: "C1", threadTs: "1.0" }), { pr: 295, headSha: HEAD, cardTs: "295.0", projectId: "demo", stage: "testing", repo: "o/r" });
  assert.equal(await waitingCard({ registry: registry(null), createClient, channelId: "C1", threadTs: "1.0" }), null, "no open card registered: nothing waits");
  assert.equal(await waitingCard({ registry: registry(undefined), createClient, channelId: "C1", threadTs: "1.0" }), null, "no database: nothing is guessed");
  assert.equal(await waitingCard({ registry: registry(row), createClient: async () => github({ decidedHead: HEAD }), channelId: "C1", threadTs: "1.0" }), null, "decided on GitHub: no longer waiting");
  const channel = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.doesNotMatch(channel, /pendingGate\(|latestGateCard\(/, "the Slack channel never finds a card by its text");
});
