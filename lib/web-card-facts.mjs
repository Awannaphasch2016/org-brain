// Org-brain-ui #99: what a review card on the web shows besides its checks,
// from the same sources Slack reads.
//   approvals             the approvals given so far on a step every approver
//                         must approve, by people named now (CD-045)
//   newestCardId          on a replaced card, the card that replaced it
//   revisionNotDelivered  a recorded revision that never reached its agent (ST-REV-01)
//   independentReview     a Build card posted without its independent review
//                         line, so the fallback review follows (ST-BLD-08)
import { parseDecisionComment } from "./gate-decision.mjs";
import { deliveredKeys, REDELIVERY_GRACE_MS } from "./revision-delivery.mjs";
import { approvalsOn } from "./slack-gate.mjs";

// approvers: the step's named approvers now, [{ user_id, external_id }].
export function cardApprovals(card, comments, botLogin, approvers) {
  const members = approvers.map((row) => ({ userId: row.user_id, externalId: row.external_id ?? null }));
  const named = new Set(members.map((member) => member.userId));
  return approvalsOn(comments, botLogin, Number(card.pr), card.head_sha, { members, as: "web" }).filter((entry) => named.has(entry.userId));
}

// The newest card of the same step after this one, for a replaced card.
export function newestCardOf(card, cards) {
  if (card.state !== "replaced") return null;
  const later = cards.filter((other) => other.stage === card.stage && other.id !== card.id && new Date(other.posted_at) >= new Date(card.posted_at));
  return later.at(-1)?.id ?? null;
}

// A revision recorded on this card that no delivery record follows, once
// the grace period for its first delivery has passed.
export function revisionNotDelivered(card, comments, botLogin, now = Date.now()) {
  if (card.decision !== "revise") return false;
  const delivered = deliveredKeys(comments, botLogin);
  return comments
    .filter((comment) => !botLogin || comment.authorLogin === botLogin)
    .map((comment) => parseDecisionComment(comment.body))
    .some((parsed) => {
      if (!parsed.ok || parsed.decision.action !== "revise" || Number(parsed.decision.pr) !== Number(card.pr)) return false;
      if (delivered.has(parsed.decision.idempotencyKey)) return false;
      const at = Date.parse(String(parsed.decision.decidedAt ?? ""));
      return !Number.isFinite(at) || now - at >= REDELIVERY_GRACE_MS;
    });
}

// A Build card's text carries "Independent review: …" when the review ran
// before it was posted (review-core.mjs reviewGateNote). Other cards: null.
export function independentReviewOf(card, summary) {
  if (card.stage !== "implementation") return null;
  const line = String(summary ?? "").match(/Independent review: (.*)/)?.[1] ?? null;
  return Boolean(line) && !line.startsWith("not available");
}
