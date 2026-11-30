import { defineWorkflowTool } from "eve/tools";
import { z } from "zod";
import { toAnswerWithResponder, toAskQuestionRequest } from "../../../../../../lib/ask-answer.mjs";

// The same question tool the phase agents use, at a subagent's depth. The
// spike checks that a question asked here reaches the Slack thread and that
// the answer comes back with the responder.
export default defineWorkflowTool({
  description:
    "Ask the person one focused question and wait for the answer. Offer 2-3 options. The result's `answer` is the chosen label or the person's words, and `responder` is their Slack user id (null when unknown).",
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
