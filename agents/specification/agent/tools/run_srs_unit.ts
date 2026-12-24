import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import rubric from "../../../../knowledge/guidelines/srs-verification-rubric.md?raw";
import { runUnit, unitSummary, type UnitResult } from "../../../../lib/intelligent-unit.mjs";
import { draftForGate, srsUnit, srsUnitInput, srsVerifierMaterial } from "../../../../lib/srs-unit-core.mjs";
import { PERSON_QUOTE_ASK, PERSON_QUOTE_DROPPED, SRS_REFUSALS, consistencyFindings, inputRefusalText, missingSrsInputs, quotesTheInputs } from "../../../../lib/srs-refusals.mjs";
import { openVerifiedSrsPullRequest, readSrsDraft, readSrsInputs, srsStepRun } from "../../../../lib/srs-unit.mjs";
import { actorIdFromAuth } from "../../../../lib/authz.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { branchHeadSha, readRepoTextFile } from "../../../../lib/github.mjs";
import { parseSimpleYaml } from "../../../../lib/project-yaml.mjs";
import { toldDocument } from "../../../../lib/harness.mjs";
import { projectScope, stepGraderRefusal, variantFor } from "../../../../lib/harness-runtime.js";
import { definitionOf } from "../../../../lib/workflows.mjs";
import { HARNESS } from "../../../../generated/harness/specification.js";
import { GRADER_TEXTS } from "../../../../generated/grader-texts/specification.js";

type Told = { writer: string | null; grader: string | null };

// The SRS unit (docs/agent-architecture/srs.md): the writer subagent drafts,
// the validator checks, the independent verifier subagent scores the rubric,
// and findings go back to the writer for up to three rounds. The result then
// goes to the approver's gate with the scores as decision support. Once the
// company's standard is approved, the writer and the verifier also get its
// requirements for the SRS, as the step's harness says (lib/standards.mjs).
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
    if (start.stop) return { status: "stopped", reason: start.reason };
    const branch = start.branch;
    const unit = srsUnit(rubric);
    const result = await runUnit({
      unit,
      input: srsUnitInput({ projectId, branch, revisionReason, pullNumber: start.pullNumber, requirements: start.told.writer, approver: start.approver }),
      openAgent: (name) => ctx.agent(name),
      check: (work) => checkDraft(ctx, projectId, work, start.told),
      signal: ctx.abortSignal,
      // What the run was given: the writer loads the approved documents
      // itself, so the record names the commit they are read from.
      given: { project: projectId, base: { branch: start.baseBranch, commit: start.baseSha } },
      // Off unless SRS_REFUSALS says otherwise (lib/srs-refusals.mjs).
      personQuote: SRS_REFUSALS.personQuote ? { quotes: quotesTheInputs, ask: PERSON_QUOTE_ASK, dropped: PERSON_QUOTE_DROPPED } : null,
      record: (event) => recordUnitEvent({ ...event, projectKey: projectId, stage: "srs" }),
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
  const client = await githubClientFromContext(ctx, projectId);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  // The UI/UX workflow's SRS is written from the brief by another tool.
  const yaml = await readRepoTextFile(client, `projects/${projectId}/project.yaml`, String(repository.default_branch));
  const project = yaml ? parseSimpleYaml(yaml) : null;
  if (project?.startsFrom === "brief") return { brief: true as const };
  // What the step's harness tells the writer and the verifier, for the
  // project's workflow and organisation: nothing until the company's standard
  // is approved (lib/standards.mjs requirementsFor). The same scope the
  // agent's own instructions are chosen by (lib/harness-runtime.ts
  // scopeForTurn): the platform's record of the project wins, then the
  // project's own workflow. Kept in this step: the harness runtime uses
  // Node.js, which the workflow body may not import.
  let record: { workflow: string | null; organization: string | null } | null = null;
  try {
    record = await projectScope(projectId);
  } catch {
    record = null;
  }
  const workflow = record?.workflow ?? definitionOf({ ...(project ?? {}), id: project?.id ?? projectId })?.key ?? null;
  const variant = variantFor(HARNESS, { workflow, organization: record?.organization ?? null });
  // Owner, 2026-12-10: no default settings for a project whose workflow is
  // not known. The run stops before it makes a branch, and says why.
  if (!variant) return { brief: false as const, stop: true as const, reason: `project ${projectId}'s workflow is not recorded, so the SRS step cannot tell which settings to run with. It does not guess, and nothing was changed.` };
  // CD-058: a step may only use a calibrated grader; nothing is made before.
  const refused = await stepGraderRefusal(HARNESS, variant, GRADER_TEXTS);
  if (refused) return { brief: false as const, stop: true as const, reason: refused };
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const run = await srsStepRun(client, { projectId, stamp });
  const told: Told = { writer: toldDocument(variant, "agent"), grader: toldDocument(variant, "grader") };
  // The commit the default branch points at as the run starts: null when it
  // cannot be read, never a guess.
  const baseSha = await branchHeadSha(client, String(repository.default_branch)).catch(() => null);
  // The input check, when it is on: the step does not start without what a
  // real run is given, and says what is missing.
  if (SRS_REFUSALS.inputCheck) {
    const missing = missingSrsInputs(await readSrsInputs(client, { projectId, ref: String(repository.default_branch) }));
    if (missing.length) return { brief: false as const, stop: true as const, reason: inputRefusalText(missing) };
  }
  return { brief: false as const, stop: false as const, baseBranch: String(repository.default_branch), baseSha, branch: run.branch, pullNumber: run.pullNumber, told, approver: actorIdFromAuth(ctx.session.auth.current) };
}

async function checkDraft(ctx: WorkflowStepToolContext, projectId: string, work: string, told: Told) {
  "use step";
  if (!/^[0-9a-f]{40}$/.test(work.trim())) {
    return { ok: false, errors: [`the writer must return the commit that submit_srs_draft gave it; it returned: ${work.slice(0, 200)}`] };
  }
  const draft = await readSrsDraft(await githubClientFromContext(ctx, projectId), { projectId, ref: work.trim() });
  // The consistency pass, when it is on: after the validator, before the verifier.
  const disagrees = SRS_REFUSALS.consistencyPass && draft.ok ? consistencyFindings(draft.srs ?? "", { traceability: draft.traceability ?? null }) : [];
  if (disagrees.length) return { ok: false, errors: disagrees.map((text) => `the document disagrees with itself: ${text}`), material: srsVerifierMaterial(draft.material, told), blocking: draft.blocking ?? [] };
  return { ok: draft.ok, errors: draft.errors, material: srsVerifierMaterial(draft.material, told), blocking: draft.blocking ?? [], ground: draft.ground ?? "" };
}

async function openPullRequest(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; baseBranch: string; branch: string; result: UnitResult },
) {
  "use step";
  return openVerifiedSrsPullRequest(await githubClientFromContext(ctx, input.projectId), { ...input, rubricMarkdown: rubric });
}
