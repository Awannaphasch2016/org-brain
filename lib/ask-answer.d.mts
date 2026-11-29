export function toAskQuestionRequest(input: {
  question: string;
  options?: readonly { label: string; description: string }[];
}): {
  allowFreeform: true;
  display: "text" | "select";
  prompt: string;
  options?: { description: string; id: string; label: string }[];
};

export function slackUserFromResponder(responder: { id?: string } | null | undefined): string | null;

export function toAnswerWithResponder(answer: unknown):
  | { status: "answered"; answer: string; responder: string | null; responderPrincipal: string | null }
  | { interrupted: true }
  | { status: "unavailable" };
