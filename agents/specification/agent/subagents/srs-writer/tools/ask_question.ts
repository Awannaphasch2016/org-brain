import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import { toAnswerWithResponder, toAskQuestionRequest } from "../../../../../../lib/ask-answer.mjs";
import { admitQuestion, capReachedResult, QUESTION_CAP } from "../../../../../../lib/question-budget.mjs";

// The Specification agent's ask_question, with a limit on how many questions
// one run of the SRS unit may put to the person (lib/question-budget.mjs).
export default defineWorkflowTool({
  description:
    "Ask the user a question and wait for the answer. Ask one focused question with the context needed to answer it. " +
    "For a decision, offer 2-3 mutually exclusive options, recommended first with \"(Recommended)\" at the end of its label; " +
    "never add an \"Other\" option, because the user can always type an answer. " +
    "A question is never a quiz: ask a genuine question without options, saying why you ask; or, for a decision, recommend one option and let each option's description make its case (why, or when it would be better, with any caveat). The result's `answer` is the chosen label " +
    "or the user's words, `responder` is the Slack user id of the person who answered (null when unknown), and `answeredAt` " +
    "is when the answer arrived. Record both in the elicitation log entry. " +
    "If the result says interrupted, respond to the new message instead. If the status is \"unavailable\", continue with your best judgment and state the assumption. " +
    `One run may ask at most ${QUESTION_CAP} questions, so group related decisions into one question. ` +
    "If the status is \"limit-reached\", do not ask again: record what is still open with open_items add.",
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
    if (!(await admit(ctx))) return capReachedResult();
    const answer = await ctx.ask(toAskQuestionRequest(input));
    return toAnswerWithResponder(answer);
  },
});

// The count is a file in this session's workspace. Eve's session state is not
// shared between a workflow tool's runs (tried locally: a counter kept with
// defineState never reached the limit). A new run of the unit opens a new
// writer session, so the count starts again.
// Counting must never stop the writer from asking: if the count cannot be
// read or written, the question goes through.
async function admit(ctx: WorkflowStepToolContext) {
  "use step";
  try {
    const sandbox = await ctx.getSandbox();
    const path = `.questions-asked-${String(ctx.session.id).replace(/[^A-Za-z0-9_-]/g, "")}`;
    let count = 0;
    try {
      count = Number.parseInt(String((await sandbox.readTextFile({ path })) ?? "0"), 10) || 0;
    } catch {
      count = 0;
    }
    const admitted = admitQuestion(count);
    if (admitted.ok) await sandbox.writeTextFile({ path, content: String(admitted.asked) });
    return admitted.ok;
  } catch {
    return true;
  }
}
