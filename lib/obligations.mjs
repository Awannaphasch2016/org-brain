// W1-4 (owner-approved plan, 19 Dec 2026): obligations.
//
// An obligation is something that must be done by someone other than the one
// who said it needs doing: a check the platform runs, an answer to a
// question, a person's decision, a confirmation that a decision took effect,
// or a piece of evidence. Each has a subject (a card, a run, a step, an
// acted-for record), a claimant (who claimed it is needed, or who did the
// thing to be confirmed), the kind of party that may discharge it, a due
// point (a time, a step's gate, or both), whether it blocks a gate, and a
// state: open, discharged, expired or waived (lib/vocabulary.mjs).
//
// Principles (foundations plan):
//   - claims are not facts: the claimant never discharges its own
//     obligation (checked here and by the database, migration 040);
//   - unknown is a value: a word nobody recognises reads as unknown;
//   - loops stop with a reason: an obligation past its due time does not
//     wait forever, it becomes expired and says so (sweepObligations);
//   - rules are enforced or retired: a gate does not open while an open
//     obligation blocks it (assertNoBlockingObligations).
//
// What is an obligation today:
//   - an open item of a project's register (projects/<id>/open-items.md):
//     a decision a person must make before the gate of the step that needs
//     it (obligationsOfOpenItems; the register stays the source of truth on
//     GitHub, and the gate mirrors it into the database: syncOpenItems);
//   - the effect of a gate decision (the merge after an approval, the close
//     after a rejection): a confirmation, due EFFECT_CONFIRMATION_DUE_MS
//     after the decision (expectEffect, confirmEffect);
//   - a step's required checks at its gate: a check (recordGateChecks);
//   - a phase agent's question: an answer, due ASK_DUE_MS after it was asked
//     (askObligation; read from the run record, not stored).
import { PHASES } from "./phases.mjs";
import { UNKNOWN, isWord, parseWord } from "./vocabulary.mjs";

// How long karant.ai has to confirm that a decision took effect.
export const EFFECT_CONFIRMATION_DUE_MS = 15 * 60_000;
// How long a phase agent's question waits for its answer before it is shown
// as expired. It is not answered for anyone: it stays on the list.
export const ASK_DUE_MS = 72 * 60 * 60_000;
// The run record notice an expired obligation raises (run_messages,
// structured.type).
export const OBLIGATION_EXPIRED = "obligation_expired";
// Who expires an obligation: the sweep, never a party to it.
export const SWEEP_REF = "platform:obligation-sweep";

export class ObligationRefused extends Error {
  constructor(message) {
    super(message);
    this.name = "ObligationRefused";
  }
}

const PHASE_IDS = PHASES.map((phase) => phase.id);
const phaseAt = (id) => PHASE_IDS.indexOf(String(id ?? ""));
const present = (value) => value !== null && value !== undefined && String(value).trim() !== "";

// A party as obligations name it: "<kind>:<id>", such as user:<uuid>,
// delegate_agent:<uuid>, phase_agent:<step>, person:<Slack id> or
// platform:<what>.
export const partyRef = (kind, id) => `${kind}:${String(id ?? "").trim() || UNKNOWN}`;

// Claims are not facts: the one who claimed an obligation cannot discharge it.
export function assertDischargerNotClaimant(claimant, by) {
  if (!present(by)) throw new ObligationRefused("an obligation is discharged by someone: discharged_by is missing");
  if (String(by).trim() === String(claimant ?? "").trim()) throw new ObligationRefused(`the claimant (${claimant}) cannot discharge its own obligation`);
}

// One obligation as the code reads it, from a database row or a plain shape.
export function obligationView(row) {
  return {
    id: row.id ?? null,
    key: row.key ?? null,
    kind: parseWord("obligationKind", row.kind),
    project: row.project_key ?? row.projectKey ?? null,
    subject: typeof row.subject === "string" ? JSON.parse(row.subject) : row.subject ?? {},
    step: row.step ?? null,
    claimant: row.claimant ?? null,
    dischargerKind: parseWord("dischargerKind", row.discharger_kind ?? row.dischargerKind),
    dueAt: row.due_at ? new Date(row.due_at).toISOString() : row.dueAt ?? null,
    blocksGate: (row.blocks_gate ?? row.blocksGate) === true,
    state: parseWord("obligationState", row.state),
    dischargedBy: row.discharged_by ?? row.dischargedBy ?? null,
  };
}

// --- writing ---------------------------------------------------------------

// Opens an obligation (or returns the one the organisation already has under
// this key). Throws ObligationRefused when a value is missing or not a word
// of its closed set.
export async function openObligation(store, input) {
  const missing = [];
  if (!present(input?.key)) missing.push("key");
  if (!present(input?.orgId)) missing.push("org");
  if (!isWord("obligationKind", input?.kind) || input.kind === UNKNOWN) missing.push("kind");
  if (!present(input?.claimant)) missing.push("claimant");
  if (!isWord("dischargerKind", input?.dischargerKind) || input.dischargerKind === UNKNOWN) missing.push("discharger kind");
  if (missing.length) throw new ObligationRefused(`an obligation needs ${missing.join(", ")}`);
  return store.addObligation({
    key: String(input.key),
    orgId: input.orgId,
    projectId: input.projectId ?? null,
    projectKey: input.projectKey ?? null,
    kind: input.kind,
    subject: input.subject ?? {},
    step: input.step ?? null,
    claimant: String(input.claimant),
    dischargerKind: input.dischargerKind,
    dueAt: input.dueAt ? new Date(input.dueAt).toISOString() : null,
    blocksGate: input.blocksGate === true,
  });
}

// Discharges the obligation under key, by someone other than its claimant,
// with what shows it is done. Discharging one already discharged changes
// nothing. Returns the row, or null when there is no such obligation.
export async function dischargeObligation(store, { orgId, key, by, evidence = {}, note = null }) {
  const row = await store.obligationByKey(orgId, key);
  if (!row) return null;
  assertDischargerNotClaimant(row.claimant, by);
  if (row.state === "discharged" || row.state === "waived") return row;
  return store.addObligationEvent({ obligationId: row.id, state: "discharged", by: String(by), evidence, note });
}

// --- the sweep: past due -> expired, and said --------------------------------

// The words of the notice for one expired obligation.
export function expiredNotice(row) {
  const o = obligationView(row);
  const due = o.dueAt ? `${o.dueAt.slice(0, 16).replace("T", " ")} UTC` : "its due time";
  if (o.kind === "confirmation") {
    const what = o.subject.decision ? `${o.subject.decision} decision` : "decision";
    const pr = o.subject.pr ? ` on pull request #${o.subject.pr}` : "";
    return `karant.ai has not confirmed that the ${what} of ${o.step ?? "a step"}${pr} took effect: it was due by ${due}. Check the pull request: the decision may not have been carried out.`;
  }
  return `An obligation (${o.kind}) of ${o.step ?? "this project"} was not discharged by ${due}: ${o.key}.`;
}

// Marks every open obligation past its due time expired, and raises the
// alert for each: a log line "[obligation] EXPIRED ..." and, for a project's
// obligation, a notice in the project's run record (run_messages, kind
// "reply" from karant.ai, structured.type "obligation_expired"), which the
// project page shows as its conversation. Called every 2 minutes by the
// phase-watch schedule (agents/specification/agent/schedules/phase-watch.ts).
// Returns the expired rows.
export async function sweepObligations({ store, now = new Date(), log = console.error }) {
  const expired = [];
  for (const row of await store.overdueObligations(now)) {
    let after;
    try {
      after = await store.addObligationEvent({ obligationId: row.id, state: "expired", by: SWEEP_REF, evidence: { dueAt: new Date(row.due_at).toISOString(), at: new Date(now).toISOString() } });
    } catch {
      continue; // discharged meanwhile: the database refused the step
    }
    expired.push(after);
    const o = obligationView(after);
    log(`[obligation] EXPIRED kind=${o.kind} key=${o.key} project=${o.project ?? "-"} step=${o.step ?? "-"} due=${o.dueAt} claimant=${o.claimant}`);
    if (row.project_key && typeof store.addRunMessage === "function") {
      await store
        .addRunMessage({ projectKey: row.project_key, orgId: row.org_id, projectId: row.project_id ?? null, kind: "reply", agent: "karant.ai", body: expiredNotice(after), structured: { type: OBLIGATION_EXPIRED, obligation: row.id, kind: o.kind, phase: o.step, subject: o.subject } })
        .catch(() => undefined);
    }
  }
  return expired;
}

// --- gates -----------------------------------------------------------------

// The obligations that keep the gate of `stage` closed: open, blocking, and
// due by that step's gate (their step is that step or an earlier one).
export function blockingAt(obligations, stage) {
  const at = phaseAt(stage);
  if (at < 0) return [];
  return (obligations ?? []).filter((o) => o.state === "open" && (o.blocksGate ?? o.blocks_gate) === true && phaseAt(o.step) >= 0 && phaseAt(o.step) <= at);
}

// The start of the refusal (lib/slack-gate.mjs gateFailureText says it to
// the person; lib/web-api.mjs answers it 409 not_ready).
export const BLOCKED_PREFIX = "approval blocked";

// Throws when an open obligation blocks the gate of `stage` of the project.
export async function assertNoBlockingObligations(store, { orgId, projectId, stage }) {
  if (!orgId || !projectId || phaseAt(stage) < 0) return;
  const blocking = blockingAt(await store.openBlockingObligations({ orgId, projectId }), stage);
  if (!blocking.length) return;
  const named = blocking.slice(0, 5).map((o) => `${o.kind} ${o.subject?.openItem ?? o.key}`).join("; ");
  throw new Error(`${BLOCKED_PREFIX}: ${blocking.length} open obligation${blocking.length === 1 ? "" : "s"} ${blocking.length === 1 ? "blocks" : "block"} the ${stage} gate: ${named}${blocking.length > 5 ? "; …" : ""}`);
}

// Who closes an obligation the register or a newer commit made moot.
export const REGISTER_SYNC_REF = "platform:register-sync";

// Waives each open obligation of the project whose key starts with prefix
// and is not in keep: the thing it was about is no longer asked for.
async function waiveOthers(store, { orgId, projectId, prefix, keep, evidence }) {
  const waived = [];
  for (const row of await store.openObligationsWithPrefix({ orgId, projectId, prefix })) {
    if (keep.has(row.key)) continue;
    try {
      waived.push(await store.addObligationEvent({ obligationId: row.id, state: "waived", by: REGISTER_SYNC_REF, evidence }));
    } catch {
      // closed meanwhile: the database refused the step
    }
  }
  return waived;
}

// The step's required checks at its gate are an obligation of the phase
// agent's work, discharged by the platform's check of the card's commit
// (lib/readiness.mjs) when every required check has passed. One per project,
// step and commit; an open one for an older commit of the step is waived, so
// it never blocks a newer card.
export const checkKey = (projectId, stage, headSha) => `check:${projectId}:${stage}:${headSha}`;

export async function recordGateChecks(store, { orgId, projectId, projectKey, stage, pr, headSha, readiness }) {
  const key = checkKey(projectId, stage, headSha);
  await waiveOthers(store, { orgId, projectId, prefix: checkKey(projectId, stage, ""), keep: new Set([key]), evidence: { ref: headSha, reason: "a newer commit of the step was checked" } });
  await openObligation(store, { key, orgId, projectId, projectKey, kind: "check", subject: { step: stage, pr: Number(pr) || null, head: String(headSha ?? "").slice(0, 12) }, step: stage, claimant: partyRef("phase_agent", stage), dischargerKind: "platform", blocksGate: true });
  if (readiness?.state !== "passed") return store.obligationByKey(orgId, key);
  return dischargeObligation(store, { orgId, key, by: "platform:required-checks", evidence: { head: headSha, checks: (readiness.items ?? []).map((item) => ({ name: item.name, state: item.state })) } });
}

// --- open items --------------------------------------------------------------

// The party that raised an open item: the phase agent of the step it was
// raised in, or setup (the defaults catalogue).
function raiser(item) {
  if (!item.raisedIn) return partyRef("unknown", null);
  if (item.raisedIn === "setup") return "platform:setup";
  return partyRef("phase_agent", item.raisedIn);
}

// The person who resolved an item, from decided-by ("<Slack id or web id> <date>").
const decider = (item) => partyRef("person", String(item.decidedBy ?? "").split(" ")[0]);

// One open item as an obligation: a decision a person makes, due at the gate
// of the step that needs it, blocking that gate and every later one. `item`
// is kept so the open-items readers return the very items they read.
// Item ids (OI-001, ...) repeat across projects, so the key names the project.
export const openItemKey = (projectId, id) => `open-item:${projectId ?? "-"}:${id}`;

export function openItemObligation(item, { projectKey = null, projectId = null } = {}) {
  return {
    key: openItemKey(projectId, item.id),
    kind: "decision",
    projectKey,
    subject: { openItem: item.id, summary: item.summary, ...(item.proposed ? { proposed: item.proposed } : {}) },
    step: item.neededBy,
    claimant: raiser(item),
    dischargerKind: "person",
    dueAt: null,
    blocksGate: true,
    state: item.status === "open" ? "open" : item.status === "resolved" ? "discharged" : UNKNOWN,
    dischargedBy: item.status === "resolved" ? decider(item) : null,
    item,
  };
}

export const obligationsOfOpenItems = (items, options) => (items ?? []).map((item) => openItemObligation(item, options));
export const itemsOfObligations = (obligations) => obligations.map((o) => o.item);

// Mirrors a register's items into the database as obligations: each item is
// opened once, and discharged by the person who resolved it. Then every open
// open-item obligation of the project that the register at this commit does
// not list as open is waived (by platform:register-sync): the register is the
// source of truth, so an obligation never blocks where the register check
// (assertOpenItemsResolved) allows. items: [] (no register at this commit)
// waives them all, as that check then checks nothing. ref: the commit the
// register was read at. Returns the rows of the items listed.
export async function syncOpenItems(store, { orgId, projectId, projectKey, items, ref = null }) {
  const rows = [];
  const open = new Set();
  for (const o of obligationsOfOpenItems(items, { projectKey, projectId })) {
    if (o.state === "open") open.add(o.key);
    if (o.state === UNKNOWN) continue;
    let row = await openObligation(store, { ...o, orgId, projectId });
    if (o.state === "discharged" && row.state !== "discharged") {
      row = await dischargeObligation(store, { orgId, key: o.key, by: o.dischargedBy, evidence: { register: "open-items.md", ref, decision: o.item.decision, decidedBy: o.item.decidedBy } });
    }
    rows.push(row);
  }
  await waiveOthers(store, { orgId, projectId, prefix: openItemKey(projectId, ""), keep: open, evidence: { ref, reason: items?.length ? "not open in the register" : "no register at this commit" } });
  return rows;
}

// --- effects of decisions --------------------------------------------------

// Gate decisions whose effect karant.ai carries out afterwards.
const EFFECTS = Object.freeze({ approved: "merge", rejected: "close", "reject-draft": "close" });
export const effectExpected = (status) => Object.hasOwn(EFFECTS, String(status ?? ""));
export const effectKey = (actedForId) => `effect:${actedForId}`;

// The decision's acted-for record (lib/acted-for.mjs input with its id) ->
// a confirmation obligation: whoever acted claims it will take effect, and
// karant.ai must confirm it did, within EFFECT_CONFIRMATION_DUE_MS.
export async function expectEffect(store, decision, { status, now = Date.now() } = {}) {
  if (!decision?.id || !effectExpected(status)) return null;
  const claimant = decision.actor?.kind === "delegate_agent" ? partyRef("delegate_agent", decision.actor.agentId) : partyRef("user", decision.actor?.userId);
  return openObligation(store, {
    key: effectKey(decision.id),
    orgId: decision.orgId,
    projectId: decision.projectId ?? null,
    projectKey: decision.projectKey ?? null,
    kind: "confirmation",
    subject: { actedFor: decision.id, card: decision.subject?.card ?? null, pr: decision.subject?.pr ?? null, decision: String(status), effect: EFFECTS[status] },
    step: decision.producedStep ?? decision.subject?.step ?? null,
    claimant,
    dischargerKind: "platform",
    dueAt: new Date(Number(now) + EFFECT_CONFIRMATION_DUE_MS),
    blocksGate: false,
  });
}

// The effect row written, confirmed: discharges the decision's confirmation
// obligation with the effect's acted-for record as the evidence. A failed
// effect discharges nothing: the obligation stays open and expires.
export async function confirmEffect(store, decision, effect, effectRow) {
  if (!decision?.id || effect?.state !== "confirmed") return null;
  return dischargeObligation(store, { orgId: decision.orgId, key: effectKey(decision.id), by: "platform:karant.ai", evidence: { actedFor: effectRow?.id ?? null, effect: String(effect.what ?? "") } });
}

// --- asks --------------------------------------------------------------------

// A phase agent's question as an obligation: an answer from a person, due
// ASK_DUE_MS after it was asked. Past due and still unanswered, it is
// expired: shown so, never answered for anyone.
export function askObligation({ createdAt, step = null, askedBy = null }, { now = new Date() } = {}) {
  const asked = Date.parse(String(createdAt ?? ""));
  if (!Number.isFinite(asked)) return { kind: "answer", step, claimant: askedBy, dueAt: null, state: UNKNOWN };
  const due = new Date(asked + ASK_DUE_MS);
  return { kind: "answer", step, claimant: askedBy, dueAt: due.toISOString(), state: new Date(now).getTime() > due.getTime() ? "expired" : "open" };
}
