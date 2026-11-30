// A limit on how many questions the SRS Writer may put to the person in one
// run of the SRS unit. The unit's rounds are capped at three; the questions
// inside them were not, so this was the one cost of a run with no limit.
// Eight a round for three rounds.
export const QUESTION_CAP = 24;

export function admitQuestion(asked, cap = QUESTION_CAP) {
  const count = Number.isInteger(asked) && asked >= 0 ? asked : 0;
  if (count >= cap) return { ok: false, asked: count, remaining: 0 };
  return { ok: true, asked: count + 1, remaining: cap - count - 1 };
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
