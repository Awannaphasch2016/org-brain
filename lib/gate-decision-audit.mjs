// Owner, 2026-12-15 (org-brain-ui #138): every gate decision that takes effect
// is written once to the platform database (audit_events, action
// "gate.decision"), with who decided: a person, or a delegate agent for a
// person. The Report page counts them over a period (decisionSummary), so it
// can show the share of a person's gate decisions a delegate agent made.
//
// Before this, a person's decision was found only as a Slack press, which is
// written before the gate checks it, and a decision on the web page was not
// written with who made it. Counting starts when this ships.
//
// Written inside the decision itself (lib/slack-gate.mjs, input.audit), before
// it takes effect, for a Slack click, a reason typed in Slack, the web page and
// the agent API. A replay (a repeated click, Slack's retry, the same
// idempotency key) is not a new decision and is not written again. ids and
// outcomes only, never a reason a person typed. Owner, 19 Dec 2026: a
// delegate agent's reason is kept (decider.reason, at most
// REASON_LIMIT characters), so its decision can be traced to why it was made.
// W0-5: this row is the only record of who decided, so the gate passes
// required: a write that fails throws, and the decision is refused before
// anything is commented, merged or closed. Without a platform database there
// is nothing to write and the decision goes ahead.
import { recordActedFor, recordActedForEffect } from "./acted-for.mjs";
import { recordOf } from "./control-records.mjs";
import { decisionRequestTrace } from "./request-trace.mjs";
import { runEvent } from "./obs.mjs";
import { assertNoBlockingObligations, confirmEffect, expectEffect, recordGateChecks, syncOpenItems } from "./obligations.mjs";
import { parseOpenItems, phaseIndex } from "./open-items.mjs";
import { SEND_BACK_REFUSAL_CODE, SEND_BACK_REFUSED, assertSendBackAllowed, openSendBack } from "./send-back.mjs";
import { GATE_ACTIONS } from "./permissions.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { trace } from "./trace.mjs";

export const DECISION_EVENT = "gate.decision";

// The gate's result status -> the action a person took and whether the phase
// is decided by it. "approval-recorded" is one person's approval of a phase
// that needs more approvers.
const OUTCOMES = Object.freeze({
  approved: { action: "approve", decided: true },
  "approval-recorded": { action: "approve", decided: false },
  rejected: { action: "reject", decided: true },
  "reject-draft": { action: "reject", decided: true },
  revise: { action: "revise", decided: true },
});

export const DECIDERS = Object.freeze({ person: "person", delegateAgent: "delegate-agent" });

export const REASON_LIMIT = 500;
// The longest a short field of the detail, or a logged error message, may be.
const TEXT_LIMIT = 160;
const text = (value) => (value === null || value === undefined || value === "" ? null : String(value).slice(0, TEXT_LIMIT));
const failureText = (error) => (error instanceof Error ? error.message.slice(0, TEXT_LIMIT) : "failed");

// The detail kept for one decision, or null when the result is not a
// decision that took effect.
//   status: the gate's result status; replay: true for a repeated decision
//   card: { projectId, stage, pr, headSha }
//   decider: { via: "slack" | "web" | "agent", slackUserId?, userId?, agent?: { id, name, grant }, reason? }
//   (reason is kept only for a delegate agent's decision)
export function decisionDetail({ status, replay = false, card = {}, decider = {} }) {
  const outcome = OUTCOMES[String(status ?? "")];
  if (!outcome || replay === true) return null;
  const agent = decider.agent ?? null;
  return {
    project: text(card.projectId),
    stage: text(card.stage),
    pr: Number(card.pr) || null,
    head: card.headSha ? String(card.headSha).slice(0, 12) : null,
    action: outcome.action,
    outcome: String(status),
    decided: outcome.decided,
    by: agent ? DECIDERS.delegateAgent : DECIDERS.person,
    via: text(decider.via) ?? "slack",
    slackUserId: text(decider.slackUserId),
    agentId: agent ? text(agent.id) : null,
    agentName: agent ? text(agent.name) : null,
    grant: agent ? text(agent.grant) : null,
    ...(agent ? { reason: String(decider.reason ?? "").trim().slice(0, REASON_LIMIT) || null } : {}),
  };
}

// Who and which organisation, for the audit row: the platform user (the
// person, or the person a delegate agent acted for) and their organisation.
// A web or agent decision names both; a Slack click names a Slack user and the
// place, which the store resolves.
async function whoAndWhere(db, decider, card) {
  let orgId = decider.orgId ?? null;
  let userId = decider.userId ?? null;
  if (!userId && decider.slackUserId && db.userByIdentity) {
    userId = (await db.userByIdentity({ provider: "slack", tenant: decider.teamId ?? "", externalId: decider.slackUserId }))?.id ?? null;
  }
  if (!orgId && decider.channelId && db.organizationForPlace) {
    orgId = (await db.organizationForPlace({ kind: "slack", workspaceId: decider.teamId ?? "", channelId: decider.channelId }))?.id ?? null;
  }
  if (!orgId && card.projectId && db.projectsByKey) {
    const projects = await db.projectsByKey(String(card.projectId));
    if (projects.length === 1) orgId = projects[0].org_id;
  }
  return { orgId, userId };
}

// The card's project in the platform database, or null when the organisation
// or the project is not known.
async function projectOf(db, orgId, card) {
  return orgId && card.projectId && db.projectByKey ? db.projectByKey(orgId, String(card.projectId)) : null;
}

// Writes one decision. store: the platform store (tests pass one); without
// it, the platform database when one is connected. Returns true when written.
// required: a failed write throws instead of returning false.
export async function recordDecision({ status, replay = false, card = {}, decider = {} }, { store = null, enabled = databaseConfigured(), log = console.log, required = false } = {}) {
  const detail = decisionDetail({ status, replay, card, decider });
  if (!detail) return false;
  trace({ step: DECISION_EVENT, project: detail.project, stage: detail.stage, action: detail.action, by: detail.by, via: detail.via }, log);
  if (!store && !enabled) return false;
  try {
    const db = store ?? (await platform());
    const { orgId, userId } = await whoAndWhere(db, decider, card);
    await db.audit({ orgId, actorUserId: userId, action: DECISION_EVENT, target: `project:${detail.project ?? ""}`, detail: JSON.stringify(detail) });
    return true;
  } catch (error) {
    trace({ step: DECISION_EVENT, result: "not-logged", reason: error instanceof Error ? error.name : "failed" }, log);
    if (required) throw error;
    return false;
  }
}

// Counts over audit rows { actor_user_id, detail, at }: in total, by who
// decided, by action, and per person (a delegate agent's decisions count for
// the person it acted for).
export function summarizeDecisions(rows, { names = new Map() } = {}) {
  const total = { all: 0, person: 0, delegateAgent: 0 };
  const byAction = {};
  const people = new Map();
  for (const row of rows ?? []) {
    let detail;
    try {
      detail = typeof row.detail === "string" ? JSON.parse(row.detail) : row.detail;
    } catch {
      continue;
    }
    if (!detail || typeof detail !== "object") continue;
    const agent = detail.by === DECIDERS.delegateAgent;
    total.all += 1;
    total[agent ? "delegateAgent" : "person"] += 1;
    const action = String(detail.action ?? "unknown");
    byAction[action] ??= { person: 0, delegateAgent: 0 };
    byAction[action][agent ? "delegateAgent" : "person"] += 1;
    const id = row.actor_user_id ?? null;
    const key = id ?? "unknown";
    if (!people.has(key)) people.set(key, { userId: id, name: id ? names.get(id) ?? null : null, person: 0, delegateAgent: 0 });
    people.get(key)[agent ? "delegateAgent" : "person"] += 1;
  }
  return { total, byAction, people: [...people.values()].sort((a, b) => b.person + b.delegateAgent - (a.person + a.delegateAgent)) };
}

// --- the acted-for record of a gate decision (W1-3, owner 19 Dec 2026) -------
//
// Every gate decision that takes effect also writes its acted-for record
// (lib/acted-for.mjs), in the same required write as the row above and before
// anything is commented, merged or closed: for a Slack click, a reason typed
// in Slack, the web page and a delegate agent. If either cannot be written,
// the decision is refused. A person's typed reason is not kept (the rule
// above); a delegate agent's is.

const CHANNELS = Object.freeze({ slack: "slack", web: "web", agent: "agent-api" });
const WHAT = Object.freeze({
  approved: "the pull request is merged with the GitHub App, and the next step starts",
  "approval-recorded": "the approval is recorded; the step waits for its other approvers",
  rejected: "the pull request is closed with the GitHub App",
  "reject-draft": "the pull request is closed with the GitHub App",
  revise: "the decision is written on the pull request and the phase agent of the step revises its work",
});

// The card a decision is about: the gate_cards row when the decider names it
// (the web, a delegate agent) or one is found for this pull request and
// commit; otherwise the pull request at its commit.
// W3-3: with the card's row, whose request trace id the decision carries.
async function cardOf(db, decider, card, orgId) {
  const row = async (id) => (db.gateCardById ? await db.gateCardById(String(id)).catch(() => null) : null);
  if (decider.cardId) return { id: String(decider.cardId), row: await row(decider.cardId) };
  const rows = card.projectId && db.gateCardsOf ? await db.gateCardsOf(String(card.projectId), { orgId }).catch(() => []) : [];
  const found = rows.filter((entry) => entry.stage === card.stage && Number(entry.pr) === Number(card.pr) && String(entry.head_sha) === String(card.headSha)).at(-1);
  return found ? { id: found.id, row: await row(found.id) } : { id: `pull/${Number(card.pr) || 0}@${String(card.headSha ?? "").slice(0, 12)}`, row: null };
}

// The acted-for record's input for one gate decision, or null when the
// result is not a decision that took effect.
async function gateActedFor(db, { status, replay, card, decider }, { orgId, userId }) {
  const detail = decisionDetail({ status, replay, card, decider });
  if (!detail) return null;
  const action = GATE_ACTIONS[status === "reject-draft" ? "reject-draft" : detail.action];
  const agent = decider.agent ?? null;
  const project = await projectOf(db, orgId, card);
  const shown = await cardOf(db, decider, card, orgId);
  return {
    action,
    orgId,
    projectId: project?.id ?? null,
    projectKey: card.projectId ? String(card.projectId) : null,
    subject: { card: shown.id, step: card.stage ? String(card.stage) : null, pr: Number(card.pr) || null, head: detail.head, decision: String(status) },
    // W3-3 (lib/request-trace.mjs): the work the card shows, else what started
    // this decision (decider.requestTraceId); else the record's own id.
    requestTraceId: decisionRequestTrace({ card: shown.row, started: decider.requestTraceId ?? null }),
    producedRun: shown.row?.run_id ?? null,
    actor: agent ? { kind: "delegate_agent", agentId: agent.id, agentKeyId: agent.keyId ?? null } : { kind: "person", userId },
    channel: CHANNELS[decider.via ?? "slack"] ?? null,
    forWhom: userId,
    authority: agent ? { kind: "grant", grantId: agent.grant } : { kind: "own_right" },
    producedStep: card.stage ? String(card.stage) : null,
    reason: agent ? decider.reason ?? null : null,
    execution: { by: "karant.ai", effect: WHAT[status] ?? String(status), check: agent ? "agentAuthority, again right before the decision is written" : "the person's own permission", guard: recordOf(action)?.execution.guard.name ?? null },
    outcome: "allowed",
  };
}

// Writes one gate decision: its audit row and its acted-for record. Returns
// { written, actedFor }: actedFor is the record written ({ id, ...input }),
// for the effect that follows. required: a failed write throws.
export async function recordGateDecision({ status, replay = false, card = {}, decider = {} }, { store = null, enabled = databaseConfigured(), log = console.log, required = false } = {}) {
  if (!decisionDetail({ status, replay, card, decider })) return { written: false, actedFor: null };
  if (!store && !enabled) {
    trace({ step: DECISION_EVENT, project: card.projectId ?? null, stage: card.stage ?? null, result: "no-database" }, log);
    return { written: false, actedFor: null };
  }
  let actedFor = null;
  try {
    const db = store ?? (await platform());
    const who = await whoAndWhere(db, decider, card);
    const input = await gateActedFor(db, { status, replay, card, decider }, who);
    const row = await recordActedFor(db, input);
    actedFor = { ...input, id: row.id, requestTraceId: row.request_trace_id ?? input.requestTraceId ?? null };
    // W1-4: a decision karant.ai carries out afterwards (the merge, the
    // close) opens a confirmation obligation, due in
    // EFFECT_CONFIRMATION_DUE_MS: if the effect is never confirmed, the
    // sweep says so instead of the decision failing silently.
    await expectEffect(db, actedFor, { status });
    // W2-1: a Request revision opens an obligation of kind answer, which the
    // step's phase agent discharges when its revised work is back at the
    // gate (lib/send-back.mjs).
    if (status === "revise") await openSendBack(db, actedFor);
  } catch (error) {
    trace({ step: "acted-for", result: "not-written", reason: failureText(error) }, log);
    if (required) throw error;
    return { written: false, actedFor: null };
  }
  const written = await recordDecision({ status, replay, card, decider }, { store, enabled, log, required });
  return { written, actedFor };
}

// The effect of a recorded gate decision that completed later (the merge
// after an approval, the close after a rejection): a row that follows the
// decision's acted-for record. The effect already happened, so a write that
// fails is logged, never thrown.
export async function recordGateEffect(decision, effect, { store = null, enabled = databaseConfigured(), log = console.log } = {}) {
  if (!decision?.id || (!store && !enabled)) return null;
  let row = null;
  try {
    const db = store ?? (await platform());
    row = await recordActedForEffect(db, decision, effect);
    // W1-4: a confirmed effect discharges the decision's confirmation
    // obligation; a failed one leaves it open, to expire.
    await confirmEffect(db, decision, effect, row);
    return row;
  } catch (error) {
    trace({ step: row ? "obligation-confirm" : "acted-for-effect", result: "not-written", reason: failureText(error) }, log);
    return row;
  }
}

// W3-3: an effect of a gate decision that is not a controlled action of its
// own: the decision written on the pull request, the Slack card updated. A
// run event with the decision's request trace id, so the decision's story
// shows it. Never throws: the effect already happened.
//   decision: { id, requestTraceId, projectKey?, subject?: { step } }
//   effect: { name, outcome: confirmed | failed, what, detail? }
export async function recordGateEvent(decision, effect, { store = null, enabled = databaseConfigured(), log = console.log } = {}) {
  if (!decision?.id || (!store && !enabled)) return null;
  try {
    const db = store ?? (await platform());
    const record = runEvent({
      kind: "effect",
      name: effect.name,
      outcome: effect.outcome,
      projectKey: decision.projectKey ?? "",
      stage: decision.subject?.step ?? decision.producedStep ?? "",
      requestTraceId: decision.requestTraceId ?? decision.id,
      attrs: { actedFor: decision.id, what: String(effect.what ?? "") },
      ...(effect.outcome === "failed" ? { errorMessage: String(effect.detail ?? "it failed") } : {}),
    });
    await db.recordRunEvent(record);
    return record;
  } catch (error) {
    trace({ step: "gate-effect-event", result: "not-written", reason: failureText(error) }, log);
    return null;
  }
}

// W1-4: the gate's required evidence as obligations, checked before an
// approval is recorded (lib/slack-gate.mjs assertApprovable, after the
// required checks and the register have passed as before). The register's
// items are mirrored at the card's commit, the step's required checks are
// recorded as discharged by the platform's check, and then the approval is
// refused while any open obligation blocks this gate. Without a platform
// database, or for a project it does not have, nothing is checked here.
export async function checkGateEvidence({ card = {}, register = null, readiness = null, decider = {} }, { store = null, enabled = databaseConfigured() } = {}) {
  if (!store && !enabled) return;
  const db = store ?? (await platform());
  const { orgId } = await whoAndWhere(db, decider, card);
  const project = await projectOf(db, orgId, card);
  if (!project) return;
  const at = { orgId, projectId: project.id, projectKey: project.key };
  // No register at this commit: the register check checks nothing, so no
  // open item may block either (syncOpenItems waives them all).
  // A gate that is not a step's (the register was not read) changes nothing.
  if (phaseIndex(String(card.stage ?? "")) >= 0) await syncOpenItems(db, { ...at, items: register === null || register === undefined ? [] : parseOpenItems(register), ref: card.headSha ?? null });
  if (readiness) await recordGateChecks(db, { ...at, stage: card.stage, pr: card.pr, headSha: card.headSha, readiness });
  await assertNoBlockingObligations(db, { orgId, projectId: project.id, stage: card.stage });
}

// W2-1: the send-back loop's cap, checked before a Request revision is
// recorded (lib/slack-gate.mjs, input.sendBack). At the cap it throws the
// refusal (lib/send-back.mjs sendBackRefusal) and keeps an acted-for record
// of the refused action. Without a platform database, for a project it does
// not have, or when the count cannot be read, nothing is refused here: the
// decision's own record (input.audit) is still required.
export async function checkSendBack({ card = {}, decider = {} }, { store = null, enabled = databaseConfigured(), log = console.log } = {}) {
  if (!store && !enabled) return;
  let db = null;
  let who = null;
  let project = null;
  try {
    db = store ?? (await platform());
    who = await whoAndWhere(db, decider, card);
    project = await projectOf(db, who.orgId, card);
    if (!project) return;
    await assertSendBackAllowed(db, { orgId: who.orgId, projectId: project.id, stage: card.stage });
  } catch (error) {
    const refused = error instanceof Error && error.message.startsWith(SEND_BACK_REFUSED);
    if (!refused) {
      trace({ step: "send-back-limit", result: "not-checked", reason: failureText(error) }, log);
      return;
    }
    trace({ step: "send-back-limit", project: card.projectId ?? null, stage: card.stage ?? null, result: "refused", stopReason: "needs_decision" }, log);
    try {
      const input = await gateActedFor(db, { status: "revise", replay: false, card, decider }, who);
      if (input) await recordActedFor(db, { ...input, outcome: "refused", refusalCode: SEND_BACK_REFUSAL_CODE, execution: { ...input.execution, effect: "nothing: the step reached its send-back cap" } });
    } catch (failure) {
      trace({ step: "acted-for", result: "not-written", reason: failureText(failure) }, log);
    }
    throw error;
  }
}

// The hooks the gate takes (lib/slack-gate.mjs input.audit,
// input.auditEffect and input.gateEvidence) for one decider: the decision
// written before it takes effect (required), its effect after, the
// gate's obligations checked before an approval (W1-4), and the send-back
// cap checked before a Request revision (W2-1).
export function gateAuditHooks(decider, { store = null, enabled = databaseConfigured(), log = console.log } = {}) {
  return {
    audit: async ({ status, card }) => (await recordGateDecision({ status, card, decider }, { store, enabled, log, required: true })).actedFor,
    auditEffect: async ({ decision, state, what, detail = null }) => recordGateEffect(decision, { state, what, detail }, { store, enabled, log }),
    // W3-3: the decision's comment on the pull request, as a run event.
    noteEffect: async ({ decision, name, outcome, what, detail = null }) => recordGateEvent(decision, { name, outcome, what, detail }, { store, enabled, log }),
    gateEvidence: async ({ card, register, readiness }) => checkGateEvidence({ card, register, readiness, decider }, { store, enabled }),
    sendBack: async ({ card }) => checkSendBack({ card, decider }, { store, enabled, log }),
  };
}
