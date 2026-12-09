// Owner, 2026-12-08: every press on a karant.ai card, what became of a press
// on an approval card, and every typed message karant.ai drops are written to
// the platform database (audit_events). A test made in Slack can then be
// checked from the database, without the platform's Vercel logs. Live
// 2026-12-08 (#385): Request revision did nothing, and nothing showed whether
// the press reached karant.ai at all.
//
// The same rule as lib/trace.mjs: ids, names and outcomes only, never what a
// person typed, and never a token. Logging never stops the work it describes.
import { databaseConfigured, platform } from "./platform-db.mjs";
import { trace } from "./trace.mjs";

export const INTERACTION = Object.freeze({
  press: "slack.press",
  result: "slack.press-result",
  dropped: "slack.message-dropped",
  lockCheck: "slack.lock-check",
});

const SAFE = /^[A-Za-z0-9._:/@ -]+$/;
const MAX = 160;

function safe(raw) {
  if (raw === null || raw === undefined || raw === "") return null;
  if (typeof raw === "boolean" || typeof raw === "number") return raw;
  const text = String(raw);
  if (/(ghs_|github_pat_|xox[a-z]-|Bearer)/i.test(text)) return "[redacted]";
  if (!SAFE.test(text)) return "[unsafe]";
  return text.length > MAX ? `${text.slice(0, MAX)}…` : text;
}

function parsed(text) {
  try {
    const value = JSON.parse(String(text ?? ""));
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

// What a press is about: the ids its button carries. A reason typed in an
// approval card's field arrives as the field's value, with the card's target
// in the block id (lib/slack-gate.mjs reasonEntryBlocks), so typed is true and
// the text itself is never kept.
export function pressTarget(action) {
  const button = parsed(action?.value);
  const block = button ? null : parsed(action?.blockId);
  const from = button ?? block ?? {};
  return {
    projectId: safe(from.projectId ?? from.project ?? null),
    stage: safe(from.stage ?? null),
    pr: safe(from.pr ?? null),
    head: safe(from.headSha ? String(from.headSha).slice(0, 12) : null),
    button: safe(from.action ?? null),
    typed: !button && Boolean(block) && action?.value !== undefined,
  };
}

// The detail kept with one event: a flat JSON object of safe values.
export function interactionDetail(fields) {
  const out = {};
  for (const [key, raw] of Object.entries(fields ?? {})) {
    const value = safe(raw);
    if (value !== null) out[key] = value;
  }
  return JSON.stringify(out);
}

// Writes one event. store: the platform store (tests pass one); without it,
// the platform database when one is connected. Also one trace line.
export async function recordInteraction(action, target, fields = {}, { store = null, enabled = databaseConfigured(), log = console.log } = {}) {
  trace({ step: action, project: target ?? null, ...Object.fromEntries(Object.entries(fields).filter(([, value]) => typeof value !== "object" || value === null)) }, log);
  if (!store && !enabled) return false;
  try {
    const db = store ?? (await platform());
    await db.audit({ orgId: null, actorUserId: null, action, target: String(target ?? ""), detail: interactionDetail(fields) });
    return true;
  } catch (error) {
    trace({ step: action, result: "not-logged", reason: error instanceof Error ? error.name : "failed" }, log);
    return false;
  }
}

// A press, as it arrives: who, where, which control, which card.
export function pressFields(action, slack) {
  const target = pressTarget(action);
  return {
    target: target.projectId,
    fields: {
      user: action?.user?.id ?? null,
      team: slack?.teamId ?? null,
      channel: slack?.channelId ?? null,
      thread: slack?.threadTs ?? null,
      message: action?.messageTs ?? null,
      control: action?.actionId ?? null,
      stage: target.stage,
      pr: target.pr,
      head: target.head,
      button: target.button,
      typed: target.typed,
    },
  };
}
