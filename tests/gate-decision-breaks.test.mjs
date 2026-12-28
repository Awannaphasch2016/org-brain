// A check found missing by a mutation check of lib/gate-decision.mjs: with the
// test of web.tokenVerified removed from parseDecisionComment, no existing test
// failed. A web decision whose session token was not verified must be refused.
import assert from "node:assert/strict";
import test from "node:test";
import { buildDecision, parseDecisionComment, renderDecisionComment } from "../lib/gate-decision.mjs";

const SECRET = "test-signing-secret";
const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const decision = buildDecision({ projectId: "demo", stage: "tor", repo: "o/r", pr: 12, headSha: "a".repeat(40), baseSha: "c".repeat(40), action: "approve", decidedBy: `web:${ORG}:${USER}`, decidedAt: "2026-12-10T12:00:00Z", web: { cardId: "33333333-3333-4333-8333-333333333333", orgId: ORG, requestTimestamp: "1" }, idempotencyKey: "k", signingSecret: SECRET });

test("a web decision as built is read back", () => {
  assert.equal(parseDecisionComment(renderDecisionComment(decision)).ok, true);
});

// Break: parseDecisionComment drops `parsed.web.tokenVerified !== true ||`.
test("a web decision whose session token was not verified is refused", () => {
  for (const tokenVerified of [false, undefined, "true"]) {
    const unverified = { ...decision, web: { ...decision.web, tokenVerified } };
    assert.deepEqual(parseDecisionComment(renderDecisionComment(unverified)), { ok: false, reason: "web session was not verified" }, String(tokenVerified));
  }
});
