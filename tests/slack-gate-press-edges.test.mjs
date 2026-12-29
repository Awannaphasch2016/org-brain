// What a press on an approval card, or a reply under it, does before any
// decision is recorded: lib/slack-gate.ts createSlackGate, run with a fake
// Slack and no database. A refused press must never reach GitHub.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { CARD_CLOSED, NO_CARD_RECORD } from "../lib/gate-cards.mjs";
import { gateDecisionBlocks, reasonEntryBlocks } from "../lib/slack-gate.mjs";

// The source names its TypeScript neighbours with .js, as the build does.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && specifier.endsWith(".js") && context.parentURL?.endsWith(".ts")) {
      const typed = new URL(specifier.replace(/\.js$/, ".ts"), context.parentURL);
      if (existsSync(typed)) return next(typed.href, context);
    }
    return next(specifier, context);
  },
});
const { createSlackGate } = await import("../lib/slack-gate.ts");

const BUTTON = { projectId: "plant", stage: "srs", pr: 7, headSha: "0123456789abcdef0123456789abcdef01234567", repo: "org/plants" };
const TS = "1700000000.000100";
const PRESSER = "U0PRESS";

// A fake Slack that keeps every call. users: what users.info answers;
// thread: the messages conversations.replies answers.
function slack({ users = { ok: true, user: {} }, thread = [] } = {}) {
  const calls = [];
  const request = async (method, body) => {
    calls.push([method, body]);
    if (method === "users.info") return users;
    if (method === "conversations.replies") return thread instanceof Error ? Promise.reject(thread) : { ok: true, messages: thread };
    return { ok: true, ts: "1700000001.000100" };
  };
  const sent = (method) => calls.filter(([name]) => name === method).map(([, body]) => body);
  return { ctx: { slack: { channelId: "C1", threadTs: TS, teamId: "T1", request } }, calls, sent };
}

// The gate, with the projects it asked a GitHub client for and the approvers asked for.
function gate({ card = { state: "open" }, deciders = async () => [], policy = null, createClient = null } = {}) {
  const clients = [];
  const asked = [];
  const fake = { owner: "org", repo: "plants", identity: { botLogin: "karant[bot]" } };
  const handlers = createSlackGate({
    agent: "test",
    policy,
    deciders: async (input) => (asked.push(input), deciders(input)),
    allowedUserIds: [],
    allowedChannelIds: ["C1"],
    createClient: async (target) => (clients.push(target), createClient ? createClient() : fake),
    cards: { available: () => true, byMessage: async () => card, decide: async () => assert.fail("no card may be decided") },
  });
  return { handlers, clients, asked };
}
const press = (action, extra = {}) => ({ actionId: `gate:${action}`, value: JSON.stringify({ ...BUTTON, action }), messageTs: TS, user: { id: PRESSER }, ...extra });

// The gate needs a signing key before it looks at a press at all. Without
// DATABASE_URL no press is written to a platform database (lib/interaction-log.mjs).
const before = { SLACK_SIGNING_SECRET: process.env.SLACK_SIGNING_SECRET, DATABASE_URL: process.env.DATABASE_URL };
process.env.SLACK_SIGNING_SECRET = "test-signing-value";
delete process.env.DATABASE_URL;
test.after(() => {
  for (const [name, value] of Object.entries(before)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

test("a control that is not the gate's is left alone", async () => {
  const { handlers, clients } = gate();
  const { ctx, calls } = slack();
  await handlers.onInteraction({ actionId: "access_open", value: "", user: { id: PRESSER } }, ctx);
  assert.deepEqual([calls, clients], [[], []]);
});

test("a press on a card that is closed or was never registered is refused, and only the person who pressed is told", async () => {
  for (const [card, words] of [[{ state: "decided" }, CARD_CLOSED], [null, NO_CARD_RECORD]]) {
    const { handlers, clients } = gate({ card });
    const { ctx, calls } = slack();
    await handlers.onInteraction(press("approve"), ctx);
    assert.deepEqual(calls, [["chat.postEphemeral", { channel: "C1", user: PRESSER, text: words, thread_ts: TS }]]);
    assert.deepEqual(clients, []);
  }
});

test("a press by someone Slack cannot confirm goes no further", async () => {
  const { handlers, clients } = gate();
  const { ctx, sent } = slack({ users: { ok: false } });
  await handlers.onInteraction(press("approve"), ctx);
  assert.deepEqual(sent("chat.postMessage").map((body) => body.text), ["Gate could not confirm the Slack user, so the click was ignored."]);
  assert.deepEqual(clients, []);
});

test("a press by someone the policy refuses is told its words privately, and nothing is posted in the thread", async () => {
  const { handlers, clients, asked } = gate({ policy: async () => ({ allowed: false, reason: "not allowed", say: "You are not allowed to approve this." }) });
  const { ctx, sent } = slack();
  await handlers.onInteraction(press("approve"), ctx);
  assert.deepEqual(clients, [{ projectId: "plant", repo: "org/plants" }], "the client is the card's own repository");
  assert.deepEqual(asked, [{ teamId: "T1", channelId: "C1", action: "phase.approve", projectId: "plant", stage: "srs" }]);
  assert.deepEqual(sent("chat.postEphemeral").map((body) => [body.user, body.text]), [[PRESSER, "You are not allowed to approve this."]]);
  assert.deepEqual([sent("chat.postMessage"), sent("chat.update")], [[], []]);
});

test("a bot's press is ignored without a word", async () => {
  const { handlers } = gate({ policy: async () => assert.fail("the policy is not asked about a bot") });
  const { ctx, calls } = slack({ users: { ok: true, user: { is_bot: true } } });
  await handlers.onInteraction(press("approve"), ctx);
  assert.deepEqual(calls.map(([method]) => method), ["users.info"]);
});

test("a press that names no project asks for no approvers", async () => {
  const { handlers, asked, clients } = gate();
  const { ctx, sent } = slack();
  await handlers.onInteraction(press("approve", { value: "not json" }), ctx);
  assert.deepEqual([asked, clients], [[], [null]]);
  assert.equal(sent("chat.postEphemeral").length, 1);
  assert.deepEqual(sent("chat.postMessage"), []);
});

test("a failure is posted without its cause, and a token in it is not logged", async (t) => {
  const logged = t.mock.method(console, "error", () => {});
  const { handlers } = gate({ createClient: () => { throw new Error("GitHub refused ghs_abcDEF123 and github_pat_xyz_789"); } });
  const { ctx, sent } = slack();
  await handlers.onInteraction(press("approve"), ctx);
  assert.deepEqual(sent("chat.postMessage").map((body) => body.text), ["Gate could not record the decision."]);
  assert.deepEqual(logged.mock.calls.map((call) => call.arguments[0]), ["[slack-gate] agent=test GitHub refused [redacted] and [redacted]"]);
});

test("Cancel puts the decision buttons back in place of the reason field, and keeps the rest of the card", async () => {
  const summary = { type: "section", text: { type: "mrkdwn", text: "Summary" } };
  const footer = { type: "context", elements: [{ type: "mrkdwn", text: "footer" }] };
  const { handlers, clients } = gate();
  const { ctx, sent } = slack({ thread: [{ ts: TS, text: "card", blocks: [summary, ...reasonEntryBlocks({ ...BUTTON, action: "revise" }), footer] }] });
  await handlers.onInteraction(press("cancel-reason"), ctx);
  const [update] = sent("chat.update");
  assert.deepEqual([update.channel, update.ts, update.text], ["C1", TS, "card"]);
  assert.deepEqual(update.blocks, [summary, ...gateDecisionBlocks(BUTTON), footer]);
  assert.deepEqual(clients, []);
});

test("a reply is the gate's only when the app itself asked for a reason", async () => {
  const reply = { text: "fix the scope", ts: "1700000002.000100", threadTs: TS, channelId: "C1", teamId: "T1", author: { userId: PRESSER } };
  const quoted = [{ ts: TS, user: PRESSER, text: "what does factory-gate-pending mean?" }];
  for (const thread of [[], quoted, new Error("ratelimited")]) {
    const { handlers, clients } = gate();
    const { ctx, sent } = slack({ thread });
    assert.equal(await handlers.consumeReasonReply(ctx, reply), false);
    assert.deepEqual([clients, sent("chat.postMessage")], [[], []]);
  }
});
