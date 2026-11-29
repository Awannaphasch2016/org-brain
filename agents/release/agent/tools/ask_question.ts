import { defineWorkflowTool } from "eve/tools";
import { z } from "zod";
import { toAnswerWithResponder, toAskQuestionRequest } from "../../../../lib/ask-answer.mjs";

// Same question and buttons as eve's ask_question, plus who answered and when.
// `responder` is the answering person's verified Slack user id, or null when the
// channel did not authenticate one. Every phase agent uses this same file
// (tests/ask-answer.test.mjs keeps the copies identical).
export default defineWorkflowTool({
  description:
    "Ask the user a question and wait for the answer. Ask one focused question with the context needed to answer it. " +
    "For a decision, offer 2-3 mutually exclusive options, recommended first with \"(Recommended)\" at the end of its label; " +
    "never add an \"Other\" option, because the user can always type an answer. The result's `answer` is the chosen label " +
    "or the user's words, `responder` is the Slack user id of the person who answered (null when unknown), and `answeredAt` " +
    "is when the answer arrived. Record both in the elicitation log entry. " +
    "If the result says interrupted, respond to the new message instead. If the status is \"unavailable\", continue with your best judgment and state the assumption.",
  inputSchema: z.object({
    question: z.string().min(1).max(2000),
    options: z
      .array(z.object({ label: z.string().min(1).max(80), description: z.string().min(1).max(200) }))
      .min(2)
      .max(3)
      .optional(),
  }),
  async execute(input, ctx) {
    "use workflow";
    const answer = await ctx.ask(toAskQuestionRequest(input));
    return toAnswerWithResponder(answer);
  },
});
