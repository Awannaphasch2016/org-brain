import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import { OPEN_ITEM_HINT, toAnswerWithResponder, toAskQuestionRequest } from "../../../../../../lib/ask-answer.mjs";
import { admitQuestion, capReachedResult, countUnknownResult, QUESTION_CAP } from "../../../../../../lib/question-budget.mjs";
import { resolveAnsweredItem } from "../../../../../../lib/tools/resolve-open-item.js";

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
    "If the status is \"limit-reached\", do not ask again: record what is still open with open_items add. " +
    OPEN_ITEM_HINT,
  inputSchema: z.object({
    question: z.string().min(1).max(2000),
    options: z
      .array(z.object({ label: z.string().min(1).max(80), description: z.string().min(1).max(200) }))
      .min(2)
      .max(3)
      .optional(),
    // org-brain-ui #122: the open item this question settles. Its answer then
    // resolves the item at once, with the person who answered, so an answered
    // item never reaches the gate card still open.
    openItem: z
      .object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/), id: z.string().regex(/^OI-\d{3}$/) })
      .optional(),
  }),
  async execute(input, ctx) {
    "use workflow";
    const admitted = await admit(ctx);
    if (!admitted.ok) return admitted.reason === "count-unknown" ? countUnknownResult() : capReachedResult();
    const answer = await ctx.ask(toAskQuestionRequest(input));
    const result = toAnswerWithResponder(answer);
    if (input.openItem && "status" in result && result.status === "answered" && result.decider && result.answer) {
      const resolved = await resolveAnsweredItem(ctx, input.openItem, result.answer, result.decider);
      return { ...result, openItem: resolved };
    }
    return result;
  },
});

// The count is a file in this session's workspace. Eve's session state is not
// shared between a workflow tool's runs (tried locally: a counter kept with
// defineState never reached the limit). A new run of the unit opens a new
// writer session, so the count starts again.
// No file yet means no question yet: eve's readTextFile resolves to null only
// when the path does not exist. A count that cannot be read, is not a whole
// number, or cannot be written back is unknown, and an unknown count is not
// 0: the question is refused (W0-4, unknown stays unknown).
async function admit(ctx: WorkflowStepToolContext) {
  "use step";
  const unknown = { ok: false, reason: "count-unknown" } as const;
  try {
    const sandbox = await ctx.getSandbox();
    const path = `.questions-asked-${String(ctx.session.id).replace(/[^A-Za-z0-9_-]/g, "")}`;
    const text = await sandbox.readTextFile({ path });
    const count = text === null ? 0 : /^\d+$/.test(text.trim()) ? Number(text.trim()) : Number.NaN;
    const admitted = admitQuestion(count);
    if (admitted.ok) await sandbox.writeTextFile({ path, content: String(admitted.asked) });
    return admitted;
  } catch {
    return unknown;
  }
}
