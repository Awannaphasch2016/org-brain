// Org-brain-ui #99: approvals so far, the replacing card, an undelivered
// revision and the independent review, as Slack shows them on a card.
import assert from "node:assert/strict";
import test from "node:test";
import { buildDecision, renderDecisionComment } from "../lib/gate-decision.mjs";
import { renderDelivered } from "../lib/revision-delivery.mjs";
import { APPROVAL_KIND } from "../lib/slack-gate.mjs";
import { cardApprovals, independentReviewOf, newestCardOf, revisionNotDelivered } from "../lib/web-card-facts.mjs";

const ORG = "11111111-1111-1111-1111-111111111111";
const ANN = "22222222-2222-2222-2222-222222222222";
const BOB = "33333333-3333-3333-3333-333333333333";
const SHA = "a".repeat(40);
const BOT = "gate[bot]";
const card = { id: "c2", project_key: "acme", stage: "uat", pr: 9, head_sha: SHA, state: "open", decision: "", posted_at: "2026-12-12T01:00:00Z" };
const approval = (approvedBy, at) => ({ authorLogin: BOT, body: "<!-- factory-gate-approval v1 -->\n```json\n" + JSON.stringify({ kind: APPROVAL_KIND, pr: 9, headSha: SHA, approvedBy, approvedAt: at }) + "\n```" });

test("approvals so far count only people named now, Slack and web alike (CD-045)", () => {
  const comments = [approval(`web:${ORG}:${ANN}`, "2026-12-12T01:05:00Z"), approval("slack:T1:UBOB", "2026-12-12T01:06:00Z"), approval(`web:${ORG}:44444444-4444-4444-4444-444444444444`, "2026-12-12T01:07:00Z"), { authorLogin: "someone", body: approval(`web:${ORG}:${BOB}`, "x").body }];
  const approvers = [{ user_id: ANN, external_id: "UANN" }, { user_id: BOB, external_id: "UBOB" }];
  assert.deepEqual(cardApprovals(card, comments, BOT, approvers).map((entry) => entry.userId), [ANN, BOB]);
});

test("a replaced card names the card that replaced it", () => {
  const cards = [{ ...card, id: "c1", state: "replaced", posted_at: "2026-12-12T00:00:00Z" }, card, { ...card, id: "x", stage: "testing", posted_at: "2026-12-12T02:00:00Z" }];
  assert.equal(newestCardOf(cards[0], cards), "c2");
  assert.equal(newestCardOf(card, cards), null, "an open card has no newer one");
});

test("a recorded revision with no delivery record is not delivered (ST-REV-01)", () => {
  const revised = { ...card, state: "decided", decision: "revise" };
  const decision = buildDecision({ projectId: "acme", stage: "uat", repo: "org/acme", pr: 9, headSha: SHA, action: "revise", decidedBy: `web:${ORG}:${ANN}`, decidedAt: "2026-12-12T01:00:00Z", web: { cardId: "c2", orgId: ORG, requestTimestamp: 1 }, reason: "fix it", idempotencyKey: "k1", signingSecret: "test-secret" });
  const comments = [{ authorLogin: BOT, body: renderDecisionComment(decision) }];
  const now = Date.parse("2026-12-12T01:10:00Z");
  assert.equal(revisionNotDelivered(revised, comments, BOT, now), true);
  assert.equal(revisionNotDelivered(revised, comments, BOT, Date.parse("2026-12-12T01:01:00Z")), false, "within the grace period");
  const delivered = [...comments, { authorLogin: BOT, body: renderDelivered({ idempotencyKey: "k1", agent: "uat", sessionId: "s", at: "2026-12-12T01:02:00Z" }) }];
  assert.equal(revisionNotDelivered(revised, delivered, BOT, now), false);
  assert.equal(revisionNotDelivered(card, comments, BOT, now), false, "only a card sent back");
});

test("a Build card says whether its independent review ran (ST-BLD-08)", () => {
  const build = { ...card, stage: "implementation" };
  assert.equal(independentReviewOf(build, "Build ready.\nIndependent review: 3 met, 0 partly met, 0 not met, of 3 feature issues"), true);
  assert.equal(independentReviewOf(build, "Independent review: not available (timed out). Check the pull request yourself."), false);
  assert.equal(independentReviewOf(build, "Build ready."), false);
  assert.equal(independentReviewOf(card, "anything"), null, "only Build cards");
});
