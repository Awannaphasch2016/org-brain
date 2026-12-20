import { defineWorkflowTool, type WorkflowStepToolContext, type WorkflowToolContext } from "eve/tools";
import { z } from "zod";
import { AUTHOR_SCHEMA, formatScore, roundLines, runGradeRefineLoop, scoreLines, type LoopOutcome, type Metric } from "../../../../lib/grade-refine-loop.mjs";
import { checkStepFiles, finishStepRun, keepStepVersion, keptDecisions, recordStepRun, saveStepVersion, startStepRun, stepLoop } from "../../../../lib/graded-run.js";
import { mechanismUnavailable, runStep, stepRunRecord, stepRunRequest } from "../../../../lib/step-execution.mjs";
import { authorRequestMessage, authorRevisionMessage, specGraderMessage } from "../../../../lib/web-spec-step.mjs";
import { projectScope, stepGraderRefusal, variantFor } from "../../../../lib/harness-runtime.js";
import { retryDecision } from "../../../../lib/model-test-retry.js";
import { toldDocument } from "../../../../lib/harness.mjs";
import { HARNESS } from "../../../../generated/harness/specification.js";
import { GRADER_TEXTS } from "../../../../generated/grader-texts/specification.js";
import { loadBriefWorkspace } from "../lib/brief-workspace.js";

const STEP = "srs";
// The mechanisms this run has an executor for (lib/step-execution.mjs).
const MECHANISMS_BUILT = ["eve-agent"];
type Authored = { summary: string[]; proposed: string[] };

// The web design specification of the UI/UX workflow (owner, 2026-12-08).
// The step's lead writes the first version from the brief in its own turn,
// where it may ask the person; this run then grades it with three
// independent web design specification graders and has an author (a copy of
// this agent, with the same harness) revise it from their merged findings
// until every metric's median is at 8 or more or the round cap is reached:
// the same loop as the UI/UX design's (lib/grade-refine-loop.mjs, through
// lib/graded-run.ts). The best version goes to the person's SRS gate,
// whatever its scores, and Request revision runs this again on the same
// pull request (CD-029).
export default defineWorkflowTool({
  availableInSubagents: false,
  description:
    "UI/UX workflow only. Grade the project's web design specification (projects/<id>/docs/srs.md, written from the brief) with three independent web design specification graders, have an author revise it from their merged findings until every metric is at 8 of 10 or the round cap is reached, and keep the best version. " +
    "Commits each graded version and the grading record to the SRS pull request and returns the gate card, whether or not every metric was met: the scores are decision support for the approver. " +
    "For a revision the approver requested, pass the reason: the run continues on the step's open pull request and the author applies the request first. Takes up to 45 minutes. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    revisionReason: z.string().max(2000).optional(),
  }),
  async execute({ projectId, revisionReason }, ctx) {
    "use workflow";
    // Only the step's own session runs the loop: the author and the graders
    // never start another one.
    if (ctx.session.parent) return { status: "refused", reason: "run_web_design_spec_loop runs only in the SRS step's own session." };
    // Owner, 2026-12-10: in a UI/UX model test workflow (lib/model-test.mjs)
    // a failed run is started again on its own, while that workflow has
    // retries left and the test's budget lasts. A run that found no
    // specification is not: the lead writes it first, in its own turn. Any
    // other workflow's run is never retried here.
    const retries: string[] = [];
    for (;;) {
      const result = await gradeOnce(ctx, projectId, revisionReason);
      if (result.status !== "failed" || !("pullRequest" in result) || String(result.reason ?? "").startsWith(NO_SPECIFICATION)) return retries.length ? { ...result, retries } : result;
      const again = await retryAfterFailure({ projectId, reason: String(result.reason ?? "") });
      if (!again.retry) return again.test ? { ...result, retries, notRetried: again.why } : result;
      retries.push(`Attempt ${again.attempt - 1} failed (${String(result.reason ?? "").slice(0, 300)}); started attempt ${again.attempt} of ${again.of}.`);
    }
  },
});

const NO_SPECIFICATION = "there is no specification to grade";

// One run of the loop: grade, revise, keep the best version, open the pull
// request.
async function gradeOnce(ctx: WorkflowToolContext, projectId: string, revisionReason: string | undefined) {
  const start = await prepare(ctx, projectId);
  if (start.stop) return { status: "stopped", reason: start.reason };
  const run = await startStepRun(ctx, { projectId, step: STEP });
  const written = await checkStepFiles(ctx, { projectId, step: STEP, required: ["docs/srs.md"] });
  if (!written.ok) return { status: "failed", reason: `${NO_SPECIFICATION}: ${written.reason}`, branch: run.branch, pullRequest: null };

  const author = ctx.agent("agent");
  // The first message the author gets introduces its role.
  let introduced = false;
  let firstProposed: string[] = [];
  if (revisionReason) {
    const requested = await (
      await author.send(authorRequestMessage({ projectId, reason: revisionReason, workflow: start.workflow }), { outputSchema: AUTHOR_SCHEMA, signal: ctx.abortSignal })
    ).result();
    if (requested.status !== "completed") return { status: "failed", reason: `the author did not apply the requested revision: ${requested.error?.message ?? requested.status}`, branch: run.branch, pullRequest: null };
    introduced = true;
    firstProposed = authored(requested.data).proposed;
    const kept = await checkStepFiles(ctx, { projectId, step: STEP, required: ["docs/srs.md"] });
    if (!kept.ok) return { status: "failed", reason: `the author's revision left no specification: ${kept.reason}`, branch: run.branch, pullRequest: null };
  }

  let previous = run.previous;
  const restored: string[] = [];
  // The team's grade-refine loop runs with the mechanism the step's
  // harness names; everything before and after it is the same for each.
  const request = stepRunRequest({ projectId, workflow: start.workflow, organization: start.organization, step: STEP, revisionReason, variant: start.variant, artifact: run.artifact, inputs: run.inputs, ref: start.ref, branch: { base: run.baseBranch, run: run.branch } });
  const ran = await runStep({
    request,
    executors: {
      // This workflow runs the loop: the author is a copy of this agent,
      // and each grader a hidden Eve subagent in a session of its own.
      "eve-agent": () =>
        runGradeRefineLoop({
          grader: start.loop.grader,
          settings: start.loop.settings,
          metrics: start.loop.metrics,
          openGrader: () => ctx.agent(start.loop.grader),
          gradeMessage: (round, _grader, commit) => specGraderMessage({ projectId, round, commit, requirements: toldDocument(start.variant, "grader"), workflow: start.workflow }),
          revise: async ({ round, findings }) => {
            const revised = await (
              await author.send(authorRevisionMessage({ projectId, round, findings, first: !introduced, workflow: start.workflow }), { outputSchema: AUTHOR_SCHEMA, signal: ctx.abortSignal })
            ).result();
            if (revised.status !== "completed") return { summary: [`The revision did not finish (${revised.error?.message ?? revised.status}), so the next round grades the same version.`], proposed: [] };
            introduced = true;
            return authored(revised.data);
          },
          snapshot: async (round) => {
            const saved = await saveStepVersion(ctx, { projectId, step: STEP, baseBranch: run.baseBranch, branch: run.branch, previous, ref: start.ref, message: `Web design specification ${projectId}: the version graded in round ${round}` });
            previous = saved.paths;
            for (const path of saved.restored) if (!restored.includes(path)) restored.push(path);
            return saved.commit;
          },
          restore: async (kept) => {
            const saved = await keepStepVersion(ctx, { projectId, step: STEP, baseBranch: run.baseBranch, branch: run.branch, previous, ref: String(kept.snapshot), round: kept.round });
            previous = saved.paths;
          },
          firstProposed,
          signal: ctx.abortSignal,
        }),
    },
  });
  await recordStepRun({ record: stepRunRecord({ request, ran, startedAt: run.startedAt }) });
  const outcome = ran.outcome;
  if (!outcome) return { status: "failed", reason: ran.failures[0]?.detail ?? "the step's team did not run", branch: run.branch, pullRequest: null };

  const decisions = await keptDecisions(ctx, { projectId, step: STEP });
  const report = outcome.report({ location: `on branch ${run.branch}`, proposed: decisions });
  if (outcome.status === "failed") {
    return { status: "failed", reason: outcome.stop, rounds: outcome.rounds.length, perRound: roundLines(outcome), branch: run.branch, pullRequest: null, report };
  }
  const opened = await finishStepRun(ctx, {
    projectId,
    step: STEP,
    baseBranch: run.baseBranch,
    branch: run.branch,
    report,
    title: `Web design specification: ${projectId}`,
    body: pullRequestBody({ projectId, outcome, report, restored }),
    note: gateFacts(outcome, { restored, decisions }).join("\n"),
    summary: "The web design specification is written from the brief and graded. Open docs/srs.md and the grading record, then decide below.",
  });
  return {
    status: outcome.status === "passed" ? "all-metrics-met" : "metrics-below-threshold",
    rounds: outcome.rounds.length,
    revisions: outcome.revisions.length,
    keptRound: outcome.selected?.round ?? null,
    stop: outcome.stop,
    perRound: roundLines(outcome),
    scores: keptScores(outcome, start.loop.metrics),
    proposed: decisions,
    report,
    ...opened,
  };
}

// Whether a failed run is started again: only in a UI/UX model test
// workflow, within its retries and the test's budget (lib/model-test.mjs).
async function retryAfterFailure(input: { projectId: string; reason: string }) {
  "use step";
  return retryDecision({ ...input, step: STEP });
}

function authored(data: unknown): Authored {
  const value = (data ?? {}) as Partial<Authored>;
  return { summary: Array.isArray(value.summary) ? value.summary.map(String) : [], proposed: Array.isArray(value.proposed) ? value.proposed.map(String) : [] };
}

function keptScores(outcome: LoopOutcome, metrics: readonly Metric[]) {
  const kept = outcome.selected?.result;
  return metrics.map((metric) => ({ metric: metric.name, score: formatScore(kept?.medians.find((entry) => entry.number === metric.number)?.median ?? null) }));
}

function gateFacts(outcome: LoopOutcome, { restored, decisions }: { restored: string[]; decisions: string[] }) {
  return [
    ...scoreLines(outcome),
    `Stopped: ${outcome.stop}`,
    decisions.length
      ? `${decisions.length} decision${decisions.length === 1 ? "" : "s"} marked Proposed in the specification: Approve accepts them; Request revision to change one.`
      : "No decision is marked Proposed in the specification.",
    ...(restored.length ? [`The author changed ${restored.join(", ")} in its workspace; the brief as given was put back before grading.`] : []),
  ];
}

function pullRequestBody({ projectId, outcome, report, restored }: { projectId: string; outcome: LoopOutcome; report: string; restored: string[] }) {
  return [
    `## Web design specification: ${projectId}`,
    "",
    `Written from the project's brief (\`projects/${projectId}/docs/brief.md\`, unchanged since it was given) for the UI/UX workflow. ${outcome.settings.graders} independent web design specification graders scored each version; their scores are decision support for the approver, not the approval. Once approved, the UI/UX step builds the screens from it.`,
    "",
    `- Specification: \`projects/${projectId}/docs/srs.md\`.`,
    `- Grading record: \`projects/${projectId}/docs/srs-grading.md\`.`,
    ...(restored.length ? [`- The author changed ${restored.join(", ")} in its workspace; the brief as given was put back before grading, and only the specification is committed.`] : []),
    "",
    report,
  ].join("\n");
}

// What the person and the lead read when the run cannot start.
const STOP_WORDS: Record<string, string> = {
  "not-a-brief-project": "this project does not start from a brief: its SRS is the ISO SRS, which run_srs_unit writes",
  "step-does-not-start-from-the-brief": "this project's workflow does not start its SRS from the brief",
  "brief-missing": "the project's brief (docs/brief.md) is missing",
  "brief-hash-mismatch": "the project's brief no longer matches the fingerprint recorded when it was given, so it is not read",
  "brief-path-refused": "the project file names a brief path outside the project",
};

// The person may work on the project, the project starts from its brief
// and the brief is as given, and the step's harness names the loop's grader.
async function prepare(ctx: WorkflowStepToolContext, projectId: string) {
  "use step";
  const workspace = await loadBriefWorkspace(ctx, projectId);
  if (workspace.stop) return { stop: true as const, reason: STOP_WORDS[workspace.reason] ?? workspace.reason };
  let scope: { workflow: string | null; organization: string | null } | null = null;
  try {
    scope = await projectScope(projectId);
  } catch {
    scope = null;
  }
  const organization = scope?.organization ?? null;
  const variant = variantFor(HARNESS, { workflow: workspace.workflow, organization });
  // Owner, 2026-12-10: no default settings for a project whose workflow is
  // not known; the run stops and says why.
  if (!variant) return { stop: true as const, reason: `project ${projectId}'s workflow is not recorded, so the SRS step cannot tell which settings to run with. It does not guess, and nothing was changed.` };
  const loop = stepLoop(HARNESS, variant);
  if (!loop) return { stop: true as const, reason: "the SRS step's harness names no grader for this workflow (harness/bindings.mjs)" };
  // CD-058: a step may only use a calibrated grader.
  const refused = await stepGraderRefusal(HARNESS, variant, GRADER_TEXTS);
  if (refused) return { stop: true as const, reason: refused };
  const unavailable = mechanismUnavailable(variant, { step: STEP, built: MECHANISMS_BUILT });
  if (unavailable) return { stop: true as const, reason: unavailable };
  return { stop: false as const, ref: workspace.ref, loop, variant, workflow: workspace.workflow ?? null, organization };
}
