import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import rubric from "../../../../knowledge/guidelines/architecture-verification-rubric.md?raw";
import { architectureUnit, draftForGate } from "../../../../lib/architecture-unit-core.mjs";
import { architectureStepRun, openVerifiedArchitecturePullRequest, readArchitectureDraft } from "../../../../lib/architecture-unit.mjs";
import { runUnit, unitSummary, type UnitResult } from "../../../../lib/intelligent-unit.mjs";
import { actorIdFromAuth } from "../../../../lib/authz.mjs";
import { revisionDecisionLine } from "../../../../lib/srs-unit-core.mjs";
import { branchHeadSha } from "../../../../lib/github.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { stepGraderRefusal } from "../../../../lib/harness-runtime.js";
import { HARNESS } from "../../../../generated/harness/architecture.js";
import { GRADER_TEXTS } from "../../../../generated/grader-texts/architecture.js";

// The architecture unit (docs/agent-architecture/architecture.md): the writer
// subagent drafts, the validator checks structure 2, the independent verifier
// subagent scores the rubric, and findings go back to the writer for up to
// three rounds. The result goes to the approver's gate with the scores as
// decision support. The body imports only modules with no Node.js builtins;
// everything that talks to GitHub runs in a step.
export default defineWorkflowTool({
  description:
    "Produce the project's architecture with the architecture unit: the Architecture Writer asks the person for the technology decisions and drafts, validate_architecture checks each draft in structure 2, and the independent Architecture Verifier scores it against the rubric. The unit makes up to three rounds to bring every criterion to 8 of 10 with no question left for the person. " +
    "It then opens the architecture pull request with the verification record and returns the gate card, whether or not every criterion was met: the scores are decision support for the approver. " +
    "For a revision the approver requested, pass the reason: the workflow finds the step's open architecture pull request, the writer starts from that draft, and the new commits land on that same pull request. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    revisionReason: z.string().max(2000).optional(),
  }),
  async execute({ projectId, revisionReason }, ctx) {
    "use workflow";
    const start = await prepare(ctx, projectId);
    if (start.stop) return { status: "stopped", reason: start.reason };
    const branch = start.branch;
    const unit = architectureUnit(rubric);
    const result = await runUnit({
      unit,
      input: [
        `Project id: ${projectId}.`,
        `Draft branch for submit_architecture_draft: ${branch}.`,
        revisionReason ? `The approver requested a revision of the architecture: ${revisionReason}` : "",
        revisionReason ? revisionDecisionLine(start.approver) : "",
        start.pullNumber ? `Start from the draft the approver reviewed: call load_previous_draft with pull request ${start.pullNumber}, then read docs/architecture-verification.md for the findings that were still open.` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      openAgent: (name) => ctx.agent(name),
      check: (work) => checkDraft(ctx, projectId, work),
      signal: ctx.abortSignal,
      // What the run was given: the writer loads the approved documents
      // itself, so the record names the commit they are read from.
      given: { project: projectId, base: { branch: start.baseBranch, commit: start.baseSha } },
      record: (event) => recordUnitEvent({ ...event, projectKey: projectId, stage: "architecture" }),
    });
    const summary = unitSummary(result);
    const gate = draftForGate(result);
    if (!gate.ok) {
      return { status: "failed", rounds: result.rounds.length, summary, reason: gate.reason, branch, pullRequest: null };
    }
    const opened = await openPullRequest(ctx, { projectId, baseBranch: start.baseBranch, branch, result });
    return { status: result.status === "accepted" ? "all-criteria-met" : "criteria-below-threshold", rounds: result.rounds.length, summary, scores: result.scores ?? [], outstanding: result.outstanding ?? [], ...opened };
  },
});

// One event of the unit's loop, stored by lib/obs.mjs (run_events). A step,
// because the workflow body may not reach the database.
async function recordUnitEvent(event: Record<string, unknown>) {
  "use step";
  const { emit } = await import("../../../../lib/obs.mjs");
  await emit(event);
}

// CD-029: the workflow chooses the run's branch. A revision drafts on the
// step's open pull request, so its commits land on that pull request.
async function prepare(ctx: WorkflowStepToolContext, projectId: string) {
  "use step";
  // CD-058: a step may only use a calibrated grader; nothing is made before.
  // The architecture-verifier is the same in every variant of the step.
  const refused = await stepGraderRefusal(HARNESS, null, GRADER_TEXTS);
  if (refused) return { stop: true as const, reason: refused };
  const client = await githubClientFromContext(ctx, projectId);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const run = await architectureStepRun(client, { projectId, stamp });
  // The commit the default branch points at as the run starts: null when it
  // cannot be read, never a guess.
  const baseSha = await branchHeadSha(client, String(repository.default_branch)).catch(() => null);
  // The person this turn acts for: on a revision, the approver who asked.
  return { stop: false as const, baseBranch: String(repository.default_branch), baseSha, branch: run.branch, pullNumber: run.pullNumber, approver: actorIdFromAuth(ctx.session.auth.current) };
}

async function checkDraft(ctx: WorkflowStepToolContext, projectId: string, work: string) {
  "use step";
  if (!/^[0-9a-f]{40}$/.test(work.trim())) {
    return { ok: false, errors: [`the writer must return the commit that submit_architecture_draft gave it; it returned: ${work.slice(0, 200)}`] };
  }
  const draft = await readArchitectureDraft(await githubClientFromContext(ctx, projectId), { projectId, ref: work.trim() });
  return { ok: draft.ok, errors: draft.errors, material: draft.material, blocking: draft.blocking ?? [] };
}

async function openPullRequest(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; baseBranch: string; branch: string; result: UnitResult },
) {
  "use step";
  return openVerifiedArchitecturePullRequest(await githubClientFromContext(ctx, input.projectId), { ...input, rubricMarkdown: rubric });
}
