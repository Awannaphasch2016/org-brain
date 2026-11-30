import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import rubric from "../../../../knowledge/guidelines/srs-verification-rubric.md?raw";
import { runUnit, unitSummary, type UnitResult } from "../../../../lib/intelligent-unit.mjs";
import { openVerifiedSrsPullRequest, readSrsDraft, recordSrsHandoff, srsDraftBranch, srsUnit } from "../../../../lib/srs-unit.mjs";
import { githubClientFromContext } from "../lib/github-token.js";

// The SRS unit (docs/agent-architecture/srs.md): the writer subagent drafts,
// the validator checks, the independent verifier subagent scores the rubric,
// and findings go back to the writer for up to three rounds. A pull request is
// opened only for a draft the verifier accepted.
export default defineWorkflowTool({
  description:
    "Produce the project's SRS with the SRS unit: the SRS Writer drafts and asks the person what is open, validate_srs checks each draft, and the independent SRS Verifier scores it against the rubric (every criterion must reach 8 of 10; up to three rounds). " +
    "When the verifier accepts, this opens the SRS pull request with the verification record and returns its gate card. When it does not, this returns status escalated with what is outstanding and opens no pull request. " +
    "Three rounds are the unit's best effort: when they end without acceptance it does not try again. It records the scores and findings on the draft branch and hands the SRS off to a developer. " +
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
      signal: ctx.abortSignal,
    });
    const summary = unitSummary(result);
    if (result.status !== "accepted") {
      // No pull request and no gate card. The draft branch keeps the last
      // draft and the verification record for the developer who takes over.
      const handoff = result.rounds.length > 0 ? await recordHandoff(ctx, { projectId, baseBranch: start.baseBranch, branch, result }) : null;
      return { status: result.status, rounds: result.rounds.length, summary, outstanding: result.outstanding ?? [], reason: result.reason ?? null, branch, handoff, pullRequest: null };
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

async function recordHandoff(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; baseBranch: string; branch: string; result: UnitResult },
) {
  "use step";
  return recordSrsHandoff(await githubClientFromContext(ctx), { ...input, rubricMarkdown: rubric });
}

async function openPullRequest(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; baseBranch: string; branch: string; result: UnitResult; supersededPullNumber?: number },
) {
  "use step";
  return openVerifiedSrsPullRequest(await githubClientFromContext(ctx), { ...input, rubricMarkdown: rubric });
}
