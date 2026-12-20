// CD-058 (owner, 20 Dec 2026): the known verdict of a calibration item is the
// verdict a grader must give it. It is a label (a verdict with role "label"
// in calibration_verdicts, migration 050) confirmed by a rater allowed to:
// "make sure that this can also be delegated, so at least we can track taste
// of each model + harness that decide verdict".
//
// Who may confirm is an authority question, asked of the one authority
// policy (lib/authority.mjs mayDecide) with the catalogue's action
// platform.confirm_known_verdict (lib/permissions.mjs): the owner (role
// platform_owner), or a person the owner gives the platform role
// known_verdict_confirmer (a role assignment, kept with its history in
// authority_records). A delegate agent is asked the same question, and today
// mayDecide refuses it: a platform action cannot be given to a delegate
// agent (tests/control-records.test.mjs). A platform agent or a grader has no
// authority record, so its labels never count. Every label is recorded, so
// every rater's verdicts can be compared (evals/grader-calibration/taste.mjs),
// whether or not it counts.
//
// The known verdict of an item is its newest label by a rater allowed to
// confirm now. Authority is read now, not as of the label: when a person's
// authority is taken back, their confirmations stop counting.
import { mayDecide } from "./authority.mjs";

export const CONFIRM_ACTION = "platform.confirm_known_verdict";
export const RATER_KINDS = Object.freeze(["person", "delegate_agent", "platform_agent", "grader"]);
// Raters that are models: their verdicts carry a model, a reasoning effort
// and a harness fingerprint.
export const MODEL_RATERS = Object.freeze(["delegate_agent", "platform_agent", "grader"]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The identity the authority policy knows a rater by, or null.
//   person          a Slack user id with its workspace (rater_tenant), or an
//                   Org Brain user id
//   delegate_agent  its id
export function raterIdentity(row) {
  if (row.rater_kind === "person") {
    if (UUID.test(String(row.rater_id))) return { provider: "orgbrain", tenant: "", externalId: String(row.rater_id) };
    return { provider: "slack", tenant: row.rater_tenant ?? "", externalId: String(row.rater_id) };
  }
  if (row.rater_kind === "delegate_agent") return { provider: "agent", tenant: "", externalId: String(row.rater_id) };
  return null;
}

// Whether a rater may confirm known verdicts now. -> { allowed, reason, via }.
export async function mayConfirm(store, row) {
  const identity = raterIdentity(row);
  if (!identity) return { allowed: false, reason: `a ${String(row.rater_kind).replace("_", " ")} has no authority to confirm a known verdict`, via: null };
  const decided = await mayDecide(store, identity, CONFIRM_ACTION, {});
  return { allowed: decided.allowed === true, reason: decided.reason ?? null, via: decided.via ?? null };
}

export const raterKey = (row) => `${row.rater_kind}:${row.rater_tenant ? `${row.rater_tenant}/` : ""}${row.rater_id}`;

// The known verdict of each item, from its labels.
//   store   the platform store: labels (calibrationVerdicts) and authority
//   itemIds the items asked about
// -> Map item id -> { verdict, label } for items with a confirmed label, and
//    { verdict: null, ignored: [{ label, reason }] } for items without one.
export async function knownVerdicts(store, itemIds) {
  const ids = [...new Set(itemIds.map(String))];
  const labels = store ? await store.calibrationVerdicts({ role: "label", itemIds: ids }) : [];
  const authority = new Map();
  const allowedFor = async (row) => {
    const key = raterKey(row);
    if (!authority.has(key)) authority.set(key, await mayConfirm(store, row));
    return authority.get(key);
  };
  const out = new Map();
  for (const id of ids) {
    // Newest first.
    const mine = labels.filter((row) => row.item_id === id).sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime() || Number(b.seq) - Number(a.seq));
    const ignored = [];
    let found = null;
    for (const label of mine) {
      const allowed = await allowedFor(label);
      if (allowed.allowed) {
        found = { verdict: label.verdict, label, via: allowed.via };
        break;
      }
      ignored.push({ label, reason: allowed.reason });
    }
    out.set(id, found ?? { verdict: null, ignored });
  }
  return out;
}

// The message for items with no confirmed known verdict (the runner refuses
// to calibrate on them).
export function unconfirmedText(itemIds) {
  return `No confirmed known verdict for ${itemIds.join(", ")}. A grader is calibrated only on items whose known verdict the owner, or a person the owner gave the known_verdict_confirmer role, has confirmed. Record a confirmation with node evals/grader-calibration/label.mjs and apply its SQL.`;
}
