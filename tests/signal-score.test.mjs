// The signal score sets a message's visual weight (docs/slack-message-style.md).
import assert from "node:assert/strict";
import test from "node:test";
import { signalScore, signalTier, tierOfKind } from "../lib/signal-score.mjs";

test("the score weighs impact and relevance most, and a transition makes a chapter", () => {
  assert.equal(signalScore({ impact: 3, urgency: 3, relevance: 3, novelty: 3 }), 30);
  assert.equal(signalScore({ impact: 9, urgency: -1 }), 9, "each factor is 0 to 3");
  assert.equal(signalTier({ transition: 3 }), 1);
  assert.equal(signalTier({ impact: 3, urgency: 3, relevance: 2 }), 2, "18 or more: act now");
  assert.equal(signalTier({ relevance: 2, novelty: 2 }), 3, "9 to 17: notable");
  assert.equal(signalTier({ relevance: 1, novelty: 1 }), 4, "under 9: ambient");
});

test("each kind of message lands in the tier the owner chose", () => {
  assert.deepEqual(["chapter", "decision", "question", "error", "done", "answered", "working", "progress"].map((kind) => tierOfKind(kind)), [1, 2, 2, 2, 3, 3, 4, 4]);
  assert.equal(tierOfKind("working", { urgency: 3, relevance: 3 }), 3, "a slow agent rises a tier");
});
