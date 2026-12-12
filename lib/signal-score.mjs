// The signal score (docs/slack-message-style.md, "Visual hierarchy", owner
// 2026-12-12): how much visual weight a message gets. Five factors, each 0
// to 3; a transition of 3 makes a chapter whatever the score. The weights
// and thresholds are a first setting, to be tuned on real threads. This
// file imports nothing.

export const WEIGHTS = Object.freeze({ impact: 3, urgency: 2, relevance: 3, novelty: 2 });

// Default factors per kind of message.
export const KIND_FACTORS = Object.freeze({
  chapter: { transition: 3, impact: 1, urgency: 1, relevance: 2, novelty: 3 },
  decision: { transition: 0, impact: 3, urgency: 3, relevance: 3, novelty: 2 },
  question: { transition: 0, impact: 2, urgency: 3, relevance: 3, novelty: 2 },
  error: { transition: 0, impact: 2, urgency: 3, relevance: 3, novelty: 3 },
  done: { transition: 0, impact: 0, urgency: 0, relevance: 2, novelty: 2 },
  answered: { transition: 0, impact: 0, urgency: 0, relevance: 2, novelty: 2 },
  working: { transition: 0, impact: 0, urgency: 0, relevance: 1, novelty: 1 },
  progress: { transition: 0, impact: 0, urgency: 0, relevance: 1, novelty: 1 },
});

export const TIERS = Object.freeze({
  1: { name: "chapter", look: "coloured image heading, italic opening line, most space above", notifies: "posted to the channel too" },
  2: { name: "act now", look: "card with the decision or question colour bar, bold title", notifies: "@mention of whoever acts" },
  3: { name: "notable", look: "one plain line", notifies: "no" },
  4: { name: "ambient", look: "small italic grey line", notifies: "no" },
});

const clamp = (value) => Math.max(0, Math.min(3, Number.isFinite(value) ? Math.round(value) : 0));

// Score = 3 × impact + 2 × urgency + 3 × relevance + 2 × novelty, at most 30.
export function signalScore(factors) {
  return Object.entries(WEIGHTS).reduce((sum, [key, weight]) => sum + weight * clamp(factors?.[key]), 0);
}

// 1 chapter, 2 act now (18 or more), 3 notable (9 to 17), 4 ambient (under 9).
export function signalTier(factors) {
  if (clamp(factors?.transition) === 3) return 1;
  const score = signalScore(factors);
  return score >= 18 ? 2 : score >= 9 ? 3 : 4;
}

// A kind's tier, with any factors that differ from its defaults.
export function tierOfKind(kind, overrides = {}) {
  return signalTier({ ...(KIND_FACTORS[kind] ?? KIND_FACTORS.progress), ...overrides });
}
