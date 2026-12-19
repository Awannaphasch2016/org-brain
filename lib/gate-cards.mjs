// Owner, 2026-12-09: a gate card's identity is kept apart from how it looks.
// Every card karant.ai posts carries its identity twice, both written by
// karant.ai itself and never read back from the card's text:
//   - Slack message metadata on the message (event type karant_gate_card),
//     sent with the card and with every edit of it;
//   - one row in the platform database (gate_cards), found by the card's
//     Slack message, with whether it still waits for a decision.
// Live 2026-12-08 and 2026-12-09 (#386): cards were found by matching their
// text, which the Slack framework rewrites, so a waiting card was never seen.
//
// A card without a row is refused, with a word to the person who pressed it:
// only new cards are registered, and nothing is guessed from text.
import { gateCardTarget } from "./gate-card-target.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { dischargeSendBacks } from "./send-back.mjs";
import { trace } from "./trace.mjs";

export const CARD_EVENT = "karant_gate_card";

// The metadata a card is posted and edited with.
export function cardMetadata(target) {
  if (!target?.projectId || !target?.stage || !target?.pr || !target?.headSha) return null;
  return {
    event_type: CARD_EVENT,
    event_payload: { project_id: String(target.projectId), stage: String(target.stage), pr: Number(target.pr), head_sha: String(target.headSha), repo: String(target.repo ?? "") },
  };
}

// The metadata for a payload that is a gate card with its decision buttons,
// or null for anything else (a closed card, a card showing its reason field).
export function metadataFor(payload) {
  if (payload?.metadata) return payload.metadata;
  return cardMetadata(gateCardTarget(payload));
}

// The identity a Slack message carries, from its metadata, or null.
export function cardIdentity(message) {
  const metadata = message?.metadata;
  if (metadata?.event_type !== CARD_EVENT || !metadata.event_payload) return null;
  const p = metadata.event_payload;
  return { projectId: p.project_id, stage: p.stage, pr: Number(p.pr), headSha: p.head_sha, repo: p.repo || null };
}

// The registry, on the platform database. store: a platform store (tests pass
// one); without it the platform database when one is connected, else none.
// Every method answers undefined when there is no database or the database
// failed (logged), and never throws: a card is still posted when it cannot be
// registered. null means the database answered that there is no such card.
export function cardRegistry({ store = null, enabled = databaseConfigured(), log = console.log } = {}) {
  const db = async () => (store ?? (enabled ? await platform() : null));
  const safe = async (step, work) => {
    try {
      const target = await db();
      return target ? ((await work(target)) ?? null) : undefined;
    } catch (error) {
      trace({ step: `gate-card-${step}`, result: "failed", reason: error instanceof Error ? error.name : "failed" }, log);
      return undefined;
    }
  };
  return {
    available: () => Boolean(store) || enabled,
    record: ({ target, channelId, threadTs, messageTs, metadataKept = false }) =>
      safe("record", async (s) => {
        if (!(target && channelId && threadTs && messageTs)) return null;
        const row = await s.recordGateCard({ projectKey: target.projectId, stage: target.stage, pr: target.pr, headSha: target.headSha, repo: target.repo ?? "", channelId, threadTs, messageTs, metadataKept });
        // W2-1: revised work is back at the gate, so the step's send-back
        // obligations are discharged (lib/send-back.mjs). Never stops the card.
        if (row?.state === "open" && row.project_id) await sendBackReturned(s, row, log);
        return row;
      }),
    byMessage: ({ channelId, messageTs }) => safe("read", (s) => s.gateCardByMessage({ channelId, messageTs })),
    open: ({ channelId, threadTs }) => safe("open", (s) => s.openGateCard({ channelId, threadTs })),
    decide: ({ channelId, messageTs, decision }) => safe("decide", (s) => s.decideGateCard({ channelId, messageTs, decision })),
  };
}

async function sendBackReturned(store, row, log) {
  try {
    const orgId = (await store.projectsByKey(String(row.project_key))).find((project) => project.id === row.project_id)?.org_id ?? null;
    const done = await dischargeSendBacks(store, { orgId, card: row });
    if (done.length) trace({ step: "send-back-returned", project: row.project_key, stage: row.stage, discharged: done.length }, log);
  } catch (error) {
    trace({ step: "send-back-returned", result: "failed", reason: error instanceof Error ? error.message.slice(0, 160) : "failed" }, log);
  }
}

// A card row as a gate target (lib/gate-card-target.mjs shape).
export function rowTarget(row) {
  return row ? { projectId: row.project_key, stage: row.stage, pr: Number(row.pr), headSha: row.head_sha, repo: row.repo || null } : null;
}

// What the person is told when they press a card karant.ai has no record of.
export const NO_CARD_RECORD = "This card has no karant.ai record, so nothing was recorded. Cards are registered from 9 December 2026 on; this one was posted before, or its registration failed. Ask karant.ai in this thread for a new card.";
// … and when the card was already decided or replaced by a newer one.
export const CARD_CLOSED = "This card is no longer open: it was decided, or a newer card replaced it. Nothing was recorded. Use the newest card in this thread.";
