// W2-1 (owner-approved foundations plan, 19 Dec 2026): the loop a person (or
// their delegate agent) runs with Request revision on a step's card.
//
// Before this, the loop had no cap: a step could be sent back without end.
// Now it is one of the loops of lib/loop-policy.mjs: a step of a project may
// be sent back HUMAN_SEND_BACK_LIMIT times in a row; the next Request
// revision is refused, and the person approves, rejects, or has the step's
// approver replaced. An approval or a rejection of the step ends the loop,
// so the count starts again after it.
//
// Each send-back also opens an obligation (lib/obligations.mjs) of kind
// answer: the reason is a request the step's phase agent answers with
// revised work. Its claimant is whoever sent it back, it is discharged by
// the phase agent of the step when the revised work comes back to the gate
// (a new card for the step), and it does not block the gate. The reason a
// person typed is not copied into it (lib/gate-decision-audit.mjs keeps
// only a delegate agent's reason): it is on the pull request's decision
// comment, which the obligation names.
//
// The count comes from the acted-for records (lib/acted-for.mjs) of the
// step's gate decisions: every Request revision that took effect, by a
// person or a delegate agent, on Slack, on the web or through the agent API.
// Automatic send-backs of failed checks are their own loop (autoRevision)
// and are not counted here.
import { LOOP_POLICIES, decideStop } from "./loop-policy.mjs";
import { dischargeObligation, openObligation, partyRef } from "./obligations.mjs";

export const SEND_BACK_POLICY = LOOP_POLICIES.humanSendBack;
export const SEND_BACK_LIMIT = SEND_BACK_POLICY.maxRounds;
// The start of the refusal (lib/slack-gate.mjs gateFailureText says it to
// the person; lib/web-api.mjs answers it 409 send_back_limit).
export const SEND_BACK_REFUSED = "send-back refused";
// The acted-for record's refusal code for a refused Request revision.
export const SEND_BACK_REFUSAL_CODE = "send_back_limit";

const ENDS_LOOP = new Set(["approved", "rejected", "reject-draft"]);
const subjectOf = (row) => (typeof row?.subject === "string" ? JSON.parse(row.subject) : row?.subject ?? {});

/**
 * The send-back loop's history for decideStop: one round per Request
 * revision of the step since its last approval or rejection.
 * decisions: the step's allowed gate decisions, oldest first, as acted-for
 * rows ({ action, subject: { decision } }) or plain { decision } entries.
 */
export function sendBackHistory(decisions) {
  const rounds = [];
  for (const row of decisions ?? []) {
    const decision = String(row?.decision ?? subjectOf(row).decision ?? "");
    if (ENDS_LOOP.has(decision)) rounds.length = 0;
    else if (decision === "revise") rounds.push({ passed: false });
  }
  return rounds;
}

/** Whether another Request revision of the step may be taken, and why not. */
export function sendBackDecision(decisions, policy = SEND_BACK_POLICY) {
  return decideStop(sendBackHistory(decisions), policy);
}

/** What the person is told when the cap is reached. */
export function sendBackRefusal(stage, count = SEND_BACK_LIMIT) {
  return `${SEND_BACK_REFUSED}: the ${stage} step has been sent back ${count} times in a row, the most a step may be. Approve it or reject it; if neither is right, ask the project's owner to name another approver for the step`;
}

/**
 * Throws the refusal when the step has reached the cap. Without a project
 * the platform knows, nothing is checked. Returns the decision.
 */
export async function assertSendBackAllowed(store, { orgId, projectId, stage }) {
  if (!store?.stepDecisionsOf || !orgId || !projectId || !stage) return null;
  const decided = sendBackDecision(await store.stepDecisionsOf({ orgId, projectId, step: String(stage) }));
  if (decided.stop) throw new Error(sendBackRefusal(stage, SEND_BACK_POLICY.maxRounds));
  return decided;
}

// --- the send-back's obligation --------------------------------------------

export const sendBackPrefix = (projectId, stage) => `send-back:${projectId}:${stage}:`;
export const sendBackKey = (projectId, stage, actedForId) => `${sendBackPrefix(projectId, stage)}${actedForId}`;

/**
 * Opens the obligation of a Request revision that took effect: its acted-for
 * record (lib/gate-decision-audit.mjs, with its id). null when the decision
 * is not about a step of a project the platform knows.
 */
export async function openSendBack(store, actedFor) {
  const step = actedFor?.subject?.step ?? actedFor?.producedStep ?? null;
  if (!actedFor?.id || !actedFor.orgId || !actedFor.projectId || !step) return null;
  const claimant = actedFor.actor?.kind === "delegate_agent" ? partyRef("delegate_agent", actedFor.actor.agentId) : partyRef("user", actedFor.actor?.userId);
  const pr = actedFor.subject?.pr ?? null;
  return openObligation(store, {
    key: sendBackKey(actedFor.projectId, step, actedFor.id),
    orgId: actedFor.orgId,
    projectId: actedFor.projectId,
    projectKey: actedFor.projectKey ?? null,
    kind: "answer",
    subject: { actedFor: actedFor.id, card: actedFor.subject?.card ?? null, step, pr, head: actedFor.subject?.head ?? null, reason: pr ? `the decision comment on pull request #${pr}` : "the decision record" },
    step,
    claimant,
    dischargerKind: "phase_agent",
    dueAt: null,
    blocksGate: false,
  });
}

/**
 * The revised work is back at the gate: a new card for the step. Discharges
 * every open send-back obligation of the step, by the step's phase agent,
 * with the card as the evidence. card: a gate_cards row. A card for the
 * commit that was sent back discharges nothing.
 */
export async function dischargeSendBacks(store, { orgId, card }) {
  if (!orgId || !card?.project_id || !card.stage) return [];
  const open = await store.openObligationsWithPrefix({ orgId, projectId: card.project_id, prefix: sendBackPrefix(card.project_id, card.stage) });
  const head = String(card.head_sha ?? "").slice(0, 12);
  const done = [];
  for (const row of open) {
    // A card for the very commit that was sent back is not revised work.
    if (head && subjectOf(row).head === head) continue;
    done.push(await dischargeObligation(store, { orgId, key: row.key, by: partyRef("phase_agent", card.stage), evidence: { card: card.id ?? null, pr: Number(card.pr) || null, head } }));
  }
  return done;
}
