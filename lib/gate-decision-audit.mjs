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
const text = (value) => (value === null || value === undefined || value === "" ? null : String(value).slice(0, 160));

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
