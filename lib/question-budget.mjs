// A limit on how many questions the SRS Writer may put to the person in one
// run of the SRS unit. The unit's rounds are capped at three; the questions
// inside them were not, so this was the one cost of a run with no limit.
// Eight a round for three rounds.
export const QUESTION_CAP = 24;

// asked: how many questions this run has put so far. A count that is not a
// whole number of zero or more is unknown, and an unknown count is not 0:
// the question is refused (reason "count-unknown"), since the budget cannot
// be shown to have room.
export function admitQuestion(asked, cap = QUESTION_CAP) {
  if (!Number.isInteger(asked) || asked < 0) return { ok: false, asked: null, remaining: 0, reason: "count-unknown" };
  if (asked >= cap) return { ok: false, asked, remaining: 0, reason: "cap-reached" };
  return { ok: true, asked: asked + 1, remaining: cap - asked - 1 };
}

// What the writer is told when the count of its questions cannot be read.
export function countUnknownResult(cap = QUESTION_CAP) {
  return {
    status: "limit-reached",
    answer: null,
    responder: null,
    message:
      `How many questions you have asked in this run cannot be read, so whether you are still under the limit of ${cap} is unknown, and the question was not sent. Do not ask again. ` +
      "Record each decision you still need with open_items add, needed by srs, so it reaches the approver at the gate. " +
      "Write the SRS without deciding those points yourself.",
  };
}

export function capReachedResult(cap = QUESTION_CAP) {
  return {
    status: "limit-reached",
    answer: null,
    responder: null,
    message:
      `You have asked the person ${cap} questions in this run, which is the limit. Do not ask again. ` +
      "Record each decision you still need with open_items add, needed by srs, so it reaches the approver at the gate. " +
      "Write the SRS without deciding those points yourself.",
  };
}
