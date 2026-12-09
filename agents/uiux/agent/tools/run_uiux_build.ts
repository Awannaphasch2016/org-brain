import { defineWorkflowTool, type WorkflowStepToolContext } from "eve/tools";
import { z } from "zod";
import { AUTHOR_SCHEMA, formatScore, roundLines, runGradeRefineLoop, scoreLines, type LoopOutcome, type Metric } from "../../../../lib/grade-refine-loop.mjs";
import { checkStepFiles, finishStepRun, keepStepVersion, keptDecisions, recordStepRun, saveStepVersion, startStepRun, stepLoop } from "../../../../lib/graded-run.js";
import { mechanismUnavailable, runStep, stepRunRecord, stepRunRequest } from "../../../../lib/step-execution.mjs";
import { builderMessage, builderRevisionMessage, uiGraderMessage } from "../../../../lib/uiux-step.mjs";
import { projectScope, variantFor } from "../../../../lib/harness-runtime.js";
import { HARNESS } from "../../../../generated/harness/uiux.js";
import { ensureBrowser } from "../lib/browser.js";
import { loadUiuxWorkspace } from "../lib/workspace.js";
import { environment } from "../sandbox/sandbox.js";

const STEP = "uiux";
// The mechanisms this run has an executor for (lib/step-execution.mjs).
const MECHANISMS_BUILT = ["eve-agent"];
type Authored = { summary: string[]; proposed: string[] };
type Browser = { ready: boolean; reason: string | null };

// The UI/UX design in one run (owner, 2026-12-08): a builder (a copy of this
// agent, with the step's harness: the team lead's routing to haiku-coder and
// sonnet-coder) builds the screens from the approved web design
// specification; three independent code graders score each version on their
// eight metrics; the builder revises from the merged findings until every
// metric's median is at 8 or more or the round cap is reached
// (lib/grade-refine-loop.mjs, the same loop as the web design
// specification's). The best version goes to the person's gate, whatever its
// scores: they are decision support, and Request revision runs this again on
// the same pull request (CD-029).
export default defineWorkflowTool({
  availableInSubagents: false,
  description:
    "Build the project's screens from its approved web design specification in one run: a builder writes the web UI in projects/<id>/ui/ and the design document, three independent code graders score every version on eight metrics, and the builder revises until every metric is at 8 of 10 or the round cap is reached. " +
    "The best version is committed to the UI/UX pull request, with the grading record, and the gate card is returned whether or not every metric was met: the scores are decision support for the approver. " +
    "For a revision the approver requested, pass the reason: the run continues on the step's open pull request. Takes up to an hour. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    revisionReason: z.string().max(2000).optional(),
  }),
  async execute({ projectId, revisionReason }, ctx) {
    "use workflow";
    // Only the step's own session runs the loop: the builder and the graders
    // never start another one.
    if (ctx.session.parent) return { status: "refused", reason: "run_uiux_build runs only in the UI/UX step's own session." };
    const start = await prepare(ctx, projectId);
    if (start.stop) return { status: "stopped", reason: start.reason };
    const run = await startStepRun(ctx, { projectId, step: STEP });
    const browser = await installBrowser(ctx);
    const builder = ctx.agent("agent");
    const first = await (
      await builder.send(builderMessage({ projectId, browser: browser.ready, revisionReason }), { outputSchema: AUTHOR_SCHEMA, signal: ctx.abortSignal })
    ).result();
    if (first.status !== "completed") return { status: "failed", reason: `the builder did not finish: ${first.error?.message ?? first.status}`, branch: run.branch, pullRequest: null };
    const built = await checkStepFiles(ctx, { projectId, step: STEP, required: ["ui/index.html", "docs/uiux-design.md"] });
    if (!built.ok) return { status: "failed", reason: `the builder's work is incomplete: ${built.reason}`, branch: run.branch, pullRequest: null };

    let previous = run.previous;
    const restored: string[] = [];
    // The team's grade-refine loop runs with the mechanism the step's
    // harness names; everything before and after it is the same for each.
    const request = stepRunRequest({ projectId, workflow: start.workflow, organization: start.organization, step: STEP, revisionReason, variant: start.variant, artifact: run.artifact, inputs: run.inputs, ref: start.ref, branch: { base: run.baseBranch, run: run.branch } });
    const ran = await runStep({
      request,
      executors: {
        // This workflow runs the loop: the builder is a copy of this agent,
        // and each grader a hidden Eve subagent in a session of its own.
        "eve-agent": () =>
          runGradeRefineLoop({
            grader: start.loop.grader,
            settings: start.loop.settings,
            metrics: start.loop.metrics,
            openGrader: () => ctx.agent(start.loop.grader),
            gradeMessage: (round, grader, commit) => uiGraderMessage({ projectId, round, grader, commit, browser: browser.ready }),
            revise: async ({ round, findings }) => {
              const revised = await (
                await builder.send(builderRevisionMessage({ projectId, round, findings }), { outputSchema: AUTHOR_SCHEMA, signal: ctx.abortSignal })
              ).result();
              if (revised.status !== "completed") return { summary: [`The revision did not finish (${revised.error?.message ?? revised.status}), so the next round grades the same version.`], proposed: [] };
              return authored(revised.data);
            },
            snapshot: async (round) => {
              const saved = await saveStepVersion(ctx, { projectId, step: STEP, baseBranch: run.baseBranch, branch: run.branch, previous, ref: start.ref, message: `UI/UX design ${projectId}: the version graded in round ${round}` });
              previous = saved.paths;
              for (const path of saved.restored) if (!restored.includes(path)) restored.push(path);
              return saved.commit;
            },
            restore: async (kept) => {
              const saved = await keepStepVersion(ctx, { projectId, step: STEP, baseBranch: run.baseBranch, branch: run.branch, previous, ref: String(kept.snapshot), round: kept.round });
              previous = saved.paths;
            },
            firstProposed: authored(first.data).proposed,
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
      title: `UI/UX design: ${projectId}`,
      body: pullRequestBody({ projectId, outcome, report, browser, restored }),
      note: gateFacts(outcome, { browser, restored, decisions }).join("\n"),
      summary: "The screens are built from the approved specification and graded. Open the design document, and the screens as ui/README.md says, then decide below.",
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
      browser,
      report,
      ...opened,
    };
  },
});

function authored(data: unknown): Authored {
  const value = (data ?? {}) as Partial<Authored>;
  return { summary: Array.isArray(value.summary) ? value.summary.map(String) : [], proposed: Array.isArray(value.proposed) ? value.proposed.map(String) : [] };
}

function keptScores(outcome: LoopOutcome, metrics: readonly Metric[]) {
  const kept = outcome.selected?.result;
  return metrics.map((metric) => ({ metric: metric.name, score: formatScore(kept?.medians.find((entry) => entry.number === metric.number)?.median ?? null) }));
}

function gateFacts(outcome: LoopOutcome, { browser, restored, decisions }: { browser: Browser; restored: string[]; decisions: string[] }) {
  return [
    ...scoreLines(outcome),
    `Stopped: ${outcome.stop}`,
    browser.ready ? "Browser checks ran in Chromium at phone and desktop widths." : `Browser checks did not run: ${browser.reason ?? "no browser"}. Their metric is at most 7.`,
    decisions.length
      ? `${decisions.length} decision${decisions.length === 1 ? "" : "s"} marked Proposed in the design document: Approve accepts them; Request revision to change one.`
      : "No decision is marked Proposed in the design document.",
    ...(restored.length ? [`The builder changed ${restored.join(", ")} in its workspace; the approved text was put back before grading.`] : []),
  ];
}

function pullRequestBody({ projectId, outcome, report, browser, restored }: { projectId: string; outcome: LoopOutcome; report: string; browser: Browser; restored: string[] }) {
  return [
    `## UI/UX design: ${projectId}`,
    "",
    `Built in one run from the approved web design specification (\`projects/${projectId}/docs/srs.md\`, approved at the SRS gate). A builder agent built the screens in \`projects/${projectId}/ui/\` and wrote \`projects/${projectId}/docs/uiux-design.md\`. ${outcome.settings.graders} independent code graders scored each version; their scores are decision support for the approver, not the approval.`,
    "",
    `- How to open the screens: \`projects/${projectId}/ui/README.md\`.`,
    `- Browser checks: ${browser.ready ? "run in Chromium." : `not run (${browser.reason ?? "no browser"}).`}`,
    `- Grading record: \`projects/${projectId}/docs/uiux-grading.md\`.`,
    ...(restored.length ? [`- The builder changed ${restored.join(", ")} in its workspace; the approved text was put back before grading, and only the screens and the design document are committed.`] : []),
    "",
    report,
  ].join("\n");
}

// The person may work on the project, the specification is approved, and the
// step's harness names the loop's grader.
async function prepare(ctx: WorkflowStepToolContext, projectId: string) {
  "use step";
  const workspace = await loadUiuxWorkspace(ctx, projectId);
  if (workspace.stop) return { stop: true as const, reason: workspace.reason };
  let scope: { workflow: string | null; organization: string | null } | null = null;
  try {
    scope = await projectScope(projectId);
  } catch {
    scope = null;
  }
  const where = scope ?? { workflow: "uiux", organization: null };
  const variant = variantFor(HARNESS, where);
  const loop = stepLoop(HARNESS, variant);
  if (!loop) return { stop: true as const, reason: "the UI/UX step's harness names no grader for its loop (harness/bindings.mjs)" };
  const unavailable = mechanismUnavailable(variant, { step: STEP, built: MECHANISMS_BUILT });
  if (unavailable) return { stop: true as const, reason: unavailable };
  return { stop: false as const, ref: workspace.ref, loop, variant, workflow: where.workflow ?? null, organization: where.organization ?? null };
}

async function installBrowser(ctx: WorkflowStepToolContext): Promise<Browser> {
  "use step";
  try {
    return await ensureBrowser(await ctx.getSandbox(environment));
  } catch (error) {
    return { ready: false, reason: error instanceof Error ? error.message.slice(0, 300) : "the browser install failed" };
  }
}
