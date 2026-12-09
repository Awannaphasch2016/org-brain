import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import rubric from "../../../../knowledge/guidelines/srs-verification-rubric.md?raw";
import { runUnit, unitSummary, type UnitResult } from "../../../../lib/intelligent-unit.mjs";
import { draftForGate, srsUnit } from "../../../../lib/srs-unit-core.mjs";
import { openVerifiedSrsPullRequest, readSrsDraft, srsStepRun } from "../../../../lib/srs-unit.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { readRepoTextFile } from "../../../../lib/github.mjs";
import { parseSimpleYaml } from "../../../../lib/project-yaml.mjs";

// The SRS unit (docs/agent-architecture/srs.md): the writer subagent drafts,
// the validator checks, the independent verifier subagent scores the rubric,
// and findings go back to the writer for up to three rounds. The result then
// goes to the approver's gate with the scores as decision support.
export default defineWorkflowTool({
  description:
    "Produce the project's SRS with the SRS unit: the SRS Writer drafts and asks the person what is open, validate_srs checks each draft, and the independent SRS Verifier scores it against the rubric. The unit makes up to three rounds to bring every criterion to 8 of 10. " +
    "It then opens the SRS pull request with the verification record and returns the gate card, whether or not every criterion was met: the scores are decision support for the approver, who approves or requests a revision. " +
    "For a revision the approver requested, pass the reason: the workflow finds the step's open SRS pull request, the writer starts from that draft and its findings, and the new commits land on that same pull request. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    revisionReason: z.string().max(2000).optional(),
  }),
  async execute({ projectId, revisionReason }, ctx) {
    "use workflow";
    const start = await prepare(ctx, projectId);
    if (start.brief) {
      return {
        status: "refused",
        reason: `Project ${projectId} starts from a brief (UI/UX workflow): its SRS is the web design specification. Write projects/${projectId}/docs/srs.md with the web-design-spec skill and call run_web_design_spec_loop instead.`,
      };
    }
    const branch = start.branch;
    const unit = srsUnit(rubric);
    const result = await runUnit({
      unit,
      input: [
        `Project id: ${projectId}.`,
        `Draft branch for submit_srs_draft: ${branch}.`,
        revisionReason ? `The approver requested a revision of the SRS: ${revisionReason}` : "",
        start.pullNumber ? `Start from the draft the approver reviewed: call load_previous_draft with pull request ${start.pullNumber}, then read docs/srs-verification.md for the findings that were still open.` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      openAgent: (name) => ctx.agent(name),
      check: (work) => checkDraft(ctx, projectId, work),
      signal: ctx.abortSignal,
    });
    const summary = unitSummary(result);
    // Every scored draft goes to the approver's gate; the scores are decision
    // support. Only a run with no validated, scored draft has nothing to submit.
    const gate = draftForGate(result);
    if (!gate.ok) {
      return { status: "failed", rounds: result.rounds.length, summary, reason: gate.reason, branch, pullRequest: null };
    }
    const opened = await openPullRequest(ctx, { projectId, baseBranch: start.baseBranch, branch, result });
    return { status: result.status === "accepted" ? "all-criteria-met" : "criteria-below-threshold", rounds: result.rounds.length, summary, scores: result.scores ?? [], outstanding: result.outstanding ?? [], ...opened };
  },
});

// CD-029: the workflow chooses the run's branch. A revision drafts on the
// step's open pull request, so its commits land on that pull request.
async function prepare(ctx: WorkflowStepToolContext, projectId: string) {
  "use step";
  const client = await githubClientFromContext(ctx, projectId);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  // The UI/UX workflow's SRS is written from the brief by another tool.
  const yaml = await readRepoTextFile(client, `projects/${projectId}/project.yaml`, String(repository.default_branch));
  if (yaml && parseSimpleYaml(yaml)?.startsFrom === "brief") return { brief: true as const };
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const run = await srsStepRun(client, { projectId, stamp });
  return { brief: false as const, baseBranch: String(repository.default_branch), branch: run.branch, pullNumber: run.pullNumber };
}

async function checkDraft(ctx: WorkflowStepToolContext, projectId: string, work: string) {
  "use step";
  if (!/^[0-9a-f]{40}$/.test(work.trim())) {
    return { ok: false, errors: [`the writer must return the commit that submit_srs_draft gave it; it returned: ${work.slice(0, 200)}`] };
  }
  const draft = await readSrsDraft(await githubClientFromContext(ctx, projectId), { projectId, ref: work.trim() });
  return { ok: draft.ok, errors: draft.errors, material: draft.material, blocking: draft.blocking ?? [] };
}

async function openPullRequest(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; baseBranch: string; branch: string; result: UnitResult },
) {
  "use step";
  return openVerifiedSrsPullRequest(await githubClientFromContext(ctx, input.projectId), { ...input, rubricMarkdown: rubric });
}
