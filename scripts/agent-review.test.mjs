// The gate reviewer's client (scripts/agent-review.mjs) builds a decision the
// agent API accepts, and refuses one it would refuse.
import assert from "node:assert/strict";
import test from "node:test";
import { decisionBody } from "./agent-review.mjs";

const SHA = "a".repeat(40);

test("a decision names the reviewed commit, carries a stable retry key, and always needs a reason", () => {
  const body = decisionBody({ cardId: "91eafa5c-1111-2222-3333-444455556666", action: "approve", headSha: SHA, reason: "Checks pass; the scope matches the ToR." });
  assert.deepEqual(body, { action: "approve", idempotencyKey: `review-91eafa5c1111-${SHA.slice(0, 12)}-approve`, expect: { headSha: SHA }, reason: "Checks pass; the scope matches the ToR." });
  // Owner, 19 Dec 2026: approve too says why.
  assert.throws(() => decisionBody({ cardId: "c", action: "approve", headSha: SHA }), /approve needs a reason/);
  assert.throws(() => decisionBody({ cardId: "c", action: "approve", headSha: SHA, reason: "   " }), /approve needs a reason/);
  assert.match(body.idempotencyKey, /^[A-Za-z0-9_-]{8,100}$/, "the API's idempotencyKey format");
  assert.deepEqual(decisionBody({ cardId: "c", action: "revise", headSha: SHA, reason: " Close OI-017 first. " }).reason, "Close OI-017 first.");
  assert.throws(() => decisionBody({ cardId: "c", action: "reject", headSha: SHA }), /needs a reason/);
  assert.throws(() => decisionBody({ cardId: "c", action: "merge", headSha: SHA }), /one of approve, reject, revise/);
  assert.throws(() => decisionBody({ cardId: "c", action: "approve", headSha: "abc", reason: "fine" }), /40-character/);
});
