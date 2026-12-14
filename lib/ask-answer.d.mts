export function toAskQuestionRequest(input: {
  question: string;
  options?: readonly { label: string; description: string }[];
}): {
  allowFreeform: true;
  display: "text" | "select";
  prompt: string;
  options?: { description: string; id: string; label: string }[];
};

export function webDeciderFromResponder(responder: { id?: string } | null | undefined): string | null;

export function slackUserFromResponder(responder: { id?: string } | null | undefined): string | null;

export function toAnswerWithResponder(answer: unknown, now?: Date):
  | { status: "answered"; answer: string; responder: string | null; responderPrincipal: string | null; decider: string | null; answeredAt: string }
  | { interrupted: true }
  | { status: "unavailable" };

export const OPEN_ITEM_HINT: string;
