// eve's ask_question keeps only the answer text. ctx.ask() also returns the
// signed-in responder; the Project Planner needs it to tell the pinned gate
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

export function slackUserFromResponder(responder) {
  const id = typeof responder?.id === "string" ? responder.id : "";
  return id.match(SLACK_PRINCIPAL)?.[1] ?? null;
}

export function toAnswerWithResponder(answer) {
  if (answer?.status === "answered") {
    return {
      status: "answered",
      answer: answer.optionId ?? answer.text ?? "",
      responder: slackUserFromResponder(answer.responder),
      responderPrincipal: typeof answer.responder?.id === "string" ? answer.responder.id : null,
    };
  }
  if (answer?.status === "cancelled") return { interrupted: true };
  return { status: "unavailable" };
}
