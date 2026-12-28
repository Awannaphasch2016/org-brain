// Edges of what karant.ai posts in Slack and how a press is read back: gate
// cards (lib/gate-cards.mjs, lib/gate-actions.mjs), onboarding cards
// (lib/onboarding-slack.mjs) and the notice that a person is waited for
// (lib/agent-bus-notify.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { publishWaiting, threadUrl, waitingEvent } from "../lib/agent-bus-notify.mjs";
import { ACTION_LABELS, HUMAN_GATE_ACTIONS, RECORDING_STAGES, actionNeedsReason, actionsForStage, gateDenyIds, stageIsKnown } from "../lib/gate-actions.mjs";
import { cardIdentity, cardMetadata, cardRegistry, rowTarget } from "../lib/gate-cards.mjs";
import { ACTIONS, choiceCard, onboardingAction, pendingOnboarding, readMessage, readThread, stepCard } from "../lib/onboarding-slack.mjs";

const target = { projectId: "demo", stage: "srs", pr: 6, headSha: "a".repeat(40), repo: "o/r" };
const at = { channelId: "C1", threadTs: "1.0", messageTs: "2.0" };

test("a stage named like a built-in object property is unknown and offers no decision", () => {
  for (const stage of ["constructor", "toString", "__proto__", "no-such", undefined]) {
    assert.equal(stageIsKnown(stage), false, String(stage));
    assert.deepEqual(actionsForStage(stage, "open"), [], String(stage));
  }
});

test("a stage's actions are offered only while its card is open, and a caller cannot change the table", () => {
  assert.deepEqual(actionsForStage("srs", undefined), []);
  actionsForStage("setup", "open").push("revise");
  assert.deepEqual(actionsForStage("setup", "open"), ["approve", "reject"]);
});

test("every offered action has a label, only approve needs no reason, and a recording stage offers none", () => {
  for (const action of new Set(Object.values(HUMAN_GATE_ACTIONS).flat())) {
    assert.equal(typeof ACTION_LABELS[action], "string", action);
    assert.equal(actionNeedsReason(action), action !== "approve", action);
  }
  const without = Object.keys(HUMAN_GATE_ACTIONS).filter((stage) => HUMAN_GATE_ACTIONS[stage].length === 0);
  assert.deepEqual([...RECORDING_STAGES].sort(), without.sort());
});

test("the denied people are read from a comma list; blanks deny nobody", () => {
  assert.deepEqual(gateDenyIds({ FACTORY_GATE_DENY_SLACK_IDS: " U1, ,U2," }), ["U1", "U2"]);
  assert.deepEqual(gateDenyIds({ FACTORY_GATE_DENY_SLACK_IDS: "  " }), []);
  assert.deepEqual(gateDenyIds({}), []);
});

test("a card has an identity only when project, stage, pull request and commit are all known", () => {
  for (const key of ["projectId", "stage", "pr", "headSha"]) assert.equal(cardMetadata({ ...target, [key]: null }), null, key);
  assert.equal(cardIdentity({ metadata: cardMetadata({ ...target, repo: undefined }) }).repo, null);
  assert.equal(cardIdentity({ metadata: { event_type: "karant_gate_card" } }), null);
  assert.equal(cardIdentity(undefined), null);
  assert.equal(rowTarget(null), null);
  assert.deepEqual(rowTarget({ project_key: "demo", stage: "srs", pr: "6", head_sha: target.headSha, repo: "" }), { ...target, repo: null });
});

test("a card whose place in Slack is not known is not written to the registry", async () => {
  const written = [];
  const cards = cardRegistry({ store: { recordGateCard: async (row) => { written.push(row); return { state: "open" }; } }, log: () => {} });
  for (const key of ["channelId", "threadTs", "messageTs"]) assert.equal(await cards.record({ target, ...at, [key]: null }), null, key);
  assert.equal(await cards.record({ target: null, ...at }), null);
  assert.deepEqual(written, []);
  await cards.record({ target, ...at });
  assert.deepEqual(written, [{ projectKey: "demo", stage: "srs", pr: 6, headSha: target.headSha, repo: "o/r", ...at, metadataKept: false }]);
});

test("without a database every registry answer is undefined, never the null that means no such card", async () => {
  const cards = cardRegistry({ enabled: false, log: () => {} });
  assert.deepEqual(await Promise.all([cards.record({ target, ...at }), cards.byMessage(at), cards.open(at), cards.decide({ ...at, decision: "approved" })]), [undefined, undefined, undefined, undefined]);
});

test("a card is still registered when its send-back obligations cannot be read, and the failure is logged", async () => {
  const row = { id: 1, state: "open", project_id: 7, project_key: "demo", stage: "srs", pr: 6 };
  const lines = [];
  const store = { recordGateCard: async () => row, projectsByKey: async () => { throw new Error("read failed"); } };
  assert.equal(await cardRegistry({ store, log: (line) => lines.push(String(line)) }).record({ target, ...at }), row);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /send-back-returned/);
  assert.match(lines[0], /read failed/);
});

test("a card registered as already decided leaves the send-back obligations alone", async () => {
  let asked = 0;
  const store = { recordGateCard: async () => ({ state: "decided", project_id: 7, project_key: "demo" }), projectsByKey: async () => { asked += 1; return []; } };
  await cardRegistry({ store, log: () => {} }).record({ target, ...at });
  assert.equal(asked, 0);
});

test("a Start or Continue press with a value of the wrong kind never names a workflow", () => {
  for (const value of ["null", "3", '"iso"', '{"definition":3}', undefined]) {
    assert.deepEqual(onboardingAction({ actionId: ACTIONS.proceed, value }), { kind: "continue", definition: null }, String(value));
    assert.equal(onboardingAction({ actionId: ACTIONS.start, value }), null, String(value));
  }
  assert.deepEqual(onboardingAction({ actionId: ACTIONS.start, value: '{"definition":"debug","source":5}' }), { kind: "start", definition: "debug", source: null });
  assert.deepEqual(onboardingAction({ actionId: ACTIONS.pick }), { kind: "pick", definition: null });
});

test("a workflow only admins may start is not offered to others, even when it is the proposal", () => {
  const dropdown = (card) => card.blocks.find((block) => block.block_id === "onboard_choice").elements[0];
  const others = choiceCard({ chosen: "debug", reason: "you asked", admin: false });
  assert.equal(dropdown(others).options.some((option) => option.value === "debug"), false);
  assert.equal(JSON.parse(others.blocks[1].elements[1].value).definition, null);
  assert.equal(dropdown(choiceCard({ chosen: "debug", admin: true })).initial_option.value, "debug");
});

test("Slack's limits hold: 100 projects in the dropdown, 75 characters shown, the whole key in the value", () => {
  const long = "p".repeat(90);
  const card = stepCard({ definition: "debug", sources: [{ key: long }, ...Array.from({ length: 120 }, (_, index) => ({ key: `p${index}` }))] });
  const { options } = card.blocks.find((block) => block.block_id === "onboard_step").elements[0];
  assert.equal(options.length, 100);
  assert.equal(options[0].text.text, "p".repeat(75));
  assert.equal(options[0].value, long);
});

test("a thread without onboarding blocks has nothing pending", () => {
  assert.equal(pendingOnboarding(null), false);
  assert.equal(pendingOnboarding([null, {}, { blocks: [null, { block_id: "gate:srs" }] }]), false);
});

test("a thread is read page by page until Slack stops, at most five pages, keeping what was read", async () => {
  const cursors = [];
  const endless = async (_method, body) => { cursors.push(body.cursor ?? null); return { ok: true, messages: [{ ts: String(cursors.length) }], response_metadata: { next_cursor: `n${cursors.length}` } }; };
  assert.deepEqual((await readThread(endless, at)).map((message) => message.ts), ["1", "2", "3", "4", "5"]);
  assert.deepEqual(cursors, [null, "n1", "n2", "n3", "n4"]);
  const pages = [{ ok: true, messages: [{ ts: "1" }], response_metadata: { next_cursor: "n" } }, { ok: false }];
  assert.deepEqual((await readThread(async () => pages.shift(), at)).map((message) => message.ts), ["1"]);
});

test("a message is found by its exact time, and one written by a bot is marked so", async () => {
  const messages = [{ ts: "1.0", user: "U1" }, { ts: "2.0", subtype: "bot_message", files: [{ id: "F1", name: "a.md", size: 3, url_private: "https://files/a" }] }];
  const request = async () => ({ ok: true, messages });
  assert.deepEqual(await readMessage(request, { channelId: "C1", ts: "2.0" }), { ts: "2.0", user: null, text: "", isBot: true, files: [{ id: "F1", name: "a.md", size: 3, url: "https://files/a" }] });
  assert.equal((await readMessage(request, { channelId: "C1", ts: "1.0" })).isBot, false);
  assert.equal(await readMessage(request, { channelId: "C1", ts: "3.0" }), null, "another message is never returned in its place");
});

test("a wait without a message time uses the clock, and without a project carries no project label", () => {
  const row = waitingEvent({ line: "*Next step for you:* answer the question above.", channelId: "C1", now: () => new Date(1500) });
  assert.equal(row.deliveryId, "slack:C1::1.500000:question");
  assert.deepEqual(row.labels, ["karant-waiting"]);
  assert.equal(row.title, "karant.ai waits for a person");
  assert.equal(row.url, "https://slack.com/archives/C1/p1500000");
  assert.equal(threadUrl("C1", null), null);
});

test("a long wait is cut to 600 characters in the summary and kept whole in the body", () => {
  const row = waitingEvent({ line: `*Next step:* answer the question above ${"x".repeat(700)}`, channelId: "C1" });
  assert.equal(row.summary.length, 600);
  assert.equal(row.body.length, "Next step: answer the question above ".length + 700);
});

test("publishing without any input is skipped and asks the bus nothing", async () => {
  let asked = 0;
  const sql = { query: async () => { asked += 1; return []; } };
  assert.deepEqual(await publishWaiting(undefined, { env: {}, sql }), { status: "skipped" });
  assert.equal(asked, 0);
  assert.deepEqual(await publishWaiting({ line: "*Next step:* answer the question above", channelId: "C1" }, { env: {}, sql }), { status: "published", workItems: 0 });
});
