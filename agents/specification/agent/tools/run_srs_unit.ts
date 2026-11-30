import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import rubric from "../../../../knowledge/guidelines/srs-verification-rubric.md?raw";
import { toAnswerWithResponder } from "../../../../lib/ask-answer.mjs";
import { gateApproverIds } from "../../../../lib/gate-actions.mjs";
import { runUnit, unitSummary, type UnitResult } from "../../../../lib/intelligent-unit.mjs";
import { openVerifiedSrsPullRequest, readSrsDraft, srsDraftBranch, srsUnit } from "../../../../lib/srs-unit.mjs";
import { githubClientFromContext } from "../lib/github-token.js";

// The SRS unit (docs/agent-architecture/srs.md): the writer subagent drafts,
// the validator checks, the independent verifier subagent scores the rubric,
// and findings go back to the writer for up to three rounds. A pull request is
// opened only for a draft the verifier accepted.
export default defineWorkflowTool({
  description:
    "Produce the project's SRS with the SRS unit: the SRS Writer drafts and asks the person what is open, validate_srs checks each draft, and the independent SRS Verifier scores it against the rubric (every criterion must reach 8 of 10; up to three rounds). " +
    "When the verifier accepts, this opens the SRS pull request with the verification record and returns its gate card. When it does not, this returns status escalated with what is outstanding and opens no pull request. " +
    "When three rounds end without acceptance it stops and asks the gate approver whether to authorize another iteration of three rounds. " +
    "For a revision the owner requested, pass the reason and the superseded pull request number. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    revisionReason: z.string().max(2000).optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute({ projectId, revisionReason, supersededPullNumber }, ctx) {
    "use workflow";
    const start = await prepare(ctx);
    const branch = srsDraftBranch(projectId, start.stamp);
    const unit = srsUnit(rubric);
    const result = await runUnit({
      unit,
      input: [
        `Project id: ${projectId}.`,
        `Draft branch for submit_srs_draft: ${branch}.`,
        revisionReason ? `The owner asked for a revision of the SRS: ${revisionReason}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      openAgent: (name) => ctx.agent(name),
      check: (work) => checkDraft(ctx, projectId, work),
      // An iteration is three rounds. When it is used up, the unit stops and
      // the gate approver decides whether another iteration may start.
      authorizeIteration: async ({ iteration, summary }) => {
        const answer = toAnswerWithResponder(
          await ctx.ask({
            title: "SRS not yet accepted",
            prompt: `Iteration ${iteration} of the SRS unit (3 rounds) ended and the independent verifier has not accepted the SRS.\n\n${summary}\n\nAuthorize another iteration of 3 rounds?`,
            display: "select",
            options: [
              { id: "authorize", label: "Authorize another iteration", description: "The writer revises and the verifier scores again, for up to 3 more rounds.", style: "primary" },
              { id: "stop", label: "Stop here", description: "No pull request is opened. The outstanding findings are reported." },
            ],
          }),
        );
        return "status" in answer && answer.status === "answered" && answer.answer === "authorize" && gateApproverIds().includes(String(answer.responder ?? ""));
      },
      signal: ctx.abortSignal,
    });
    const summary = unitSummary(result);
    if (result.status !== "accepted") {
      return { status: result.status, rounds: result.rounds.length, iterations: result.iterations ?? 1, summary, outstanding: result.outstanding ?? [], reason: result.reason ?? null, branch, pullRequest: null };
    }
    const opened = await openPullRequest(ctx, { projectId, baseBranch: start.baseBranch, branch, result, supersededPullNumber });
    return { status: "accepted", rounds: result.rounds.length, summary, ...opened };
  },
});

async function prepare(ctx: WorkflowStepToolContext) {
  "use step";
  const client = await githubClientFromContext(ctx);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  return {
    baseBranch: String(repository.default_branch),
    stamp: new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z"),
  };
}

async function checkDraft(ctx: WorkflowStepToolContext, projectId: string, work: string) {
  "use step";
  if (!/^[0-9a-f]{40}$/.test(work.trim())) {
    return { ok: false, errors: [`the writer must return the commit that submit_srs_draft gave it; it returned: ${work.slice(0, 200)}`] };
  }
  const draft = await readSrsDraft(await githubClientFromContext(ctx), { projectId, ref: work.trim() });
  return { ok: draft.ok, errors: draft.errors, material: draft.material };
}

async function openPullRequest(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; baseBranch: string; branch: string; result: UnitResult; supersededPullNumber?: number },
) {
  "use step";
  return openVerifiedSrsPullRequest(await githubClientFromContext(ctx), { ...input, rubricMarkdown: rubric });
}
