// eve's ask_question keeps only the answer text. ctx.ask() also returns the
// signed-in responder. Every phase agent records who answered and when in its
// elicitation log, and the Project Planner uses it to tell the pinned gate
// approver's final figures (resolution: approved) from anyone else's input.
const SLACK_PRINCIPAL = /^slack:(?:[^:]+:)?([UW][A-Z0-9]+)$/;

export function toAskQuestionRequest(input) {
  const options = input.options?.map((option) => ({ description: option.description, id: option.label, label: option.label }));
  return {
    allowFreeform: true,
    display: options === undefined ? "text" : "select",
    prompt: input.question,
    ...(options !== undefined ? { options } : {}),
  };
}

export function webDeciderFromResponder(responder) {
  const id = typeof responder?.id === "string" ? responder.id : "";
  const match = id.match(/^orgbrain:([0-9a-f-]{36}):([0-9a-f-]{36})$/);
  return match ? `web:${match[1]}:${match[2]}` : null;
}

export function slackUserFromResponder(responder) {
  const id = typeof responder?.id === "string" ? responder.id : "";
  return id.match(SLACK_PRINCIPAL)?.[1] ?? null;
}

// answeredAt is when the answer resumed the tool; eve does not report the
// click time itself.
export function toAnswerWithResponder(answer, now = new Date()) {
  if (answer?.status === "answered") {
    return {
      status: "answered",
      answer: answer.optionId ?? answer.text ?? "",
      responder: slackUserFromResponder(answer.responder),
      responderPrincipal: typeof answer.responder?.id === "string" ? answer.responder.id : null,
      // Who answered, as a register's decided-by takes it: their Slack id, or
      // an Org Brain user's web id (orgbrain:<org>:<user> -> web:<org>:<user>).
      decider: slackUserFromResponder(answer.responder) ?? webDeciderFromResponder(answer.responder),
      answeredAt: now.toISOString(),
    };
  }
  if (answer?.status === "cancelled") return { interrupted: true };
  return { status: "unavailable" };
}
