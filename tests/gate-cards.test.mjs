// Owner, 2026-12-09: a gate card's identity is kept apart from how it looks.
// Each card is posted and edited with Slack message metadata and registered in
// the platform database; a decision is taken only on a registered open card.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { sendGateCard } from "../lib/card-delivery.mjs";
import { CARD_CLOSED, CARD_EVENT, NO_CARD_RECORD, cardIdentity, cardMetadata, cardRegistry, metadataFor, rowTarget } from "../lib/gate-cards.mjs";
import { closedCard, renderGateCard } from "../lib/slack-gate.mjs";
import { postRecord, reviseRecord } from "../lib/thread-messages.mjs";
import { platformFixture } from "./platform-harness.mjs";

const HEAD = "a77bef6ad013633f9b6c9ece1cf752e59147246e";
const target = { projectId: "clinic-booking-uiux", stage: "closure", pr: 6, headSha: HEAD, repo: "example-org/clinic-booking-uiux" };
const card = () => renderGateCard({ projectId: target.projectId, stage: target.stage, repo: target.repo, pr: target.pr, headSha: HEAD });
const recorder = () => {
  const calls = [];
  return { calls, slack: async (method, body) => { calls.push({ method, body }); return { ok: true, ts: "1796800507.259319", channel: body.channel, message: { metadata: body.metadata } }; } };
};

test("a card's identity is its metadata, made from the card's own target and never from its text", () => {
  const metadata = cardMetadata(target);
  assert.deepEqual(metadata, { event_type: CARD_EVENT, event_payload: { project_id: "clinic-booking-uiux", stage: "closure", pr: 6, head_sha: HEAD, repo: "example-org/clinic-booking-uiux" } });
  assert.deepEqual(cardIdentity({ metadata }), target);
  assert.deepEqual(metadataFor(card()), metadata, "a card with its decision buttons carries it");
  assert.equal(metadataFor(closedCard(card(), { status: "approved", userId: "U1" })), null, "a decided card no longer does");
  assert.equal(metadataFor({ text: "Closure: ready for your decision (pull request #6)" }), null, "text alone is never an identity");
  assert.equal(cardIdentity({ metadata: { event_type: "other", event_payload: {} } }), null);
  assert.equal(cardMetadata({ projectId: "p" }), null);
});

test("every post and edit of a card sends its metadata; other messages send none", async () => {
  const { calls, slack } = recorder();
  await postRecord(slack, { channelId: "C1", threadTs: "1.0" }, card());
  await reviseRecord(slack, { channelId: "C1" }, "2.0", card());
  await reviseRecord(slack, { channelId: "C1" }, "2.0", closedCard(card(), { status: "approved", userId: "U1" }));
  await postRecord(slack, { channelId: "C1", threadTs: "1.0" }, { text: "Approved: Closure (pull request #6)." });
  assert.deepEqual(calls.map((call) => [call.method, call.body.metadata?.event_type ?? null]), [["chat.postMessage", CARD_EVENT], ["chat.update", CARD_EVENT], ["chat.update", null], ["chat.postMessage", null]]);
});

test("a delivered card is registered by its Slack message, with whether Slack kept the metadata", async () => {
  const recorded = [];
  const registry = { record: async (row) => recorded.push(row) };
  const { calls, slack } = recorder();
  const sent = await sendGateCard({ post: (payload) => postRecord(slack, { channelId: "C1", threadTs: "1796687223.788509" }, payload), card: card(), threadTs: "1796687223.788509", slack: { channel: "C1", threadTs: "1796687223.788509" }, registry });
  assert.equal(sent.status, "delivered");
  assert.equal(calls[0].body.metadata.event_type, CARD_EVENT);
  assert.deepEqual(recorded, [{ target: { stage: "closure", pr: 6, headSha: HEAD, projectId: "clinic-booking-uiux", repo: "example-org/clinic-booking-uiux" }, channelId: "C1", threadTs: "1796687223.788509", messageTs: "1796800507.259319", metadataKept: true }]);
  // A message that is not a card is posted and not registered.
  await sendGateCard({ post: (payload) => postRecord(slack, { channelId: "C1" }, payload), card: { text: "hello", blocks: [] }, registry });
  assert.equal(recorded.length, 1);
  // A refused card is not registered.
  await sendGateCard({ post: async () => ({ ok: false, error: "invalid_blocks" }), card: card(), slack: { channel: "C1", threadTs: "1.0" }, registry, wait: async () => {} });
  assert.equal(recorded.length, 1);
});

test("the registry keeps one open card per step in a thread, finds it by message, and closes it on a decision", async () => {
  const { store } = await platformFixture();
  const cards = cardRegistry({ store, log: () => {} });
  const where = { channelId: "C1", threadTs: "1796687223.788509" };
  assert.equal(await cards.open(where), null);
  const first = await cards.record({ target, ...where, messageTs: "1.1", metadataKept: true });
  assert.deepEqual([first.state, first.pr, first.metadata_kept], ["open", 6, true]);
  assert.deepEqual(rowTarget(await cards.open(where)), target);
  // A new card for the same step (a revision, or a card made again) replaces it.
  await cards.record({ target: { ...target, headSha: "b".repeat(40) }, ...where, messageTs: "1.2" });
  assert.equal((await cards.byMessage({ channelId: "C1", messageTs: "1.1" })).state, "replaced");
  assert.equal((await cards.open(where)).message_ts, "1.2");
  // Another thread's card is not this thread's.
  await cards.record({ target, channelId: "C1", threadTs: "9.9", messageTs: "9.91" });
  assert.equal((await cards.open(where)).message_ts, "1.2");
  // A decision closes it.
  await cards.decide({ channelId: "C1", messageTs: "1.2", decision: "approved" });
  assert.deepEqual([(await cards.byMessage({ channelId: "C1", messageTs: "1.2" })).state, (await cards.byMessage({ channelId: "C1", messageTs: "1.2" })).decision], ["decided", "approved"]);
  assert.equal(await cards.open(where), null);
  assert.equal(await cards.byMessage({ channelId: "C1", messageTs: "no-such" }), null, "null: the database has no such card");
  // A failing database answers undefined, so a press is never refused for it.
  const broken = cardRegistry({ store: { gateCardByMessage: async () => { throw new Error("down"); } }, log: () => {} });
  assert.equal(await broken.byMessage({ channelId: "C1", messageTs: "1.2" }), undefined);
  assert.equal(cardRegistry({ enabled: false }).available(), false);
});

test("a decision is taken only on a registered open card, and a refusal is said", async () => {
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.match(gate, /const DECISION_ACTION = \/\^gate:\(approve\|reject\|revise\|reject-draft\)\$\/;/);
  assert.match(gate, /if \(row === null \|\| \(row && row\.state !== "open"\)\) \{[\s\S]{0,400}whisper\([^;]*row \? CARD_CLOSED : NO_CARD_RECORD\)[\s\S]{0,80}return;/);
  assert.match(gate, /await cards\?\.decide\(\{ channelId: ctx\.slack\.channelId, messageTs: action\.messageTs \?\? null, decision: result\.status \}\);/);
  assert.match(NO_CARD_RECORD, /nothing was recorded[\s\S]*Ask karant\.ai in this thread for a new card\./);
  assert.match(CARD_CLOSED, /Use the newest card in this thread\./);
});
