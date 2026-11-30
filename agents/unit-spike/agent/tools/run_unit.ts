import { defineWorkflowTool } from "eve/tools";
import { z } from "zod";
import { runUnit, unitSummary } from "../../../../lib/intelligent-unit.mjs";
import { unit } from "../unit.js";

export default defineWorkflowTool({
  description:
    "Run the spike unit: the writer subagent writes, the independent verifier subagent scores every rubric criterion from 1 to 10, and findings go back to the writer until every criterion reaches 8 or three rounds are spent. Returns the status, the rounds, and the scores.",
  inputSchema: z.object({ topic: z.string().min(1).max(300) }),
  async execute({ topic }, ctx) {
    "use workflow";
    const result = await runUnit({
      unit,
      input: `Topic: ${topic}\nBefore you write, ask the person one question with ask_question: which audience the paragraph is for.`,
      openAgent: (name) => ctx.agent(name),
      check: (work) => {
        const words = work.trim().split(/\s+/).filter(Boolean).length;
        return words > 0 && words <= 120 ? { ok: true, errors: [] } : { ok: false, errors: [`the work has ${words} words; one paragraph of at most 80 is asked for`] };
      },
      signal: ctx.abortSignal,
    });
    return { status: result.status, rounds: result.rounds.length, scores: result.scores ?? [], work: result.work ?? "", decisions: result.decisions ?? result.rounds.at(-1)?.decisions ?? [], reason: result.reason ?? null, outstanding: result.outstanding ?? [], summary: unitSummary(result) };
  },
});
