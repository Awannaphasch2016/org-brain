import { defineWorkflowTool, type WorkflowStepToolContext, type WorkflowToolContext } from "eve/tools";
import { z } from "zod";
import { AUTHOR_SCHEMA, formatScore, roundLines, runGradeRefineLoop, scoreLines, type LoopOutcome, type Metric } from "../../../../lib/grade-refine-loop.mjs";
import { checkStepFiles, finishStepRun, keepStepVersion, keptDecisions, recordStepRun, saveStepVersion, startStepRun, stepLoop } from "../../../../lib/graded-run.js";
import { readStepFiles } from "../../../../lib/graded-step.mjs";
import { designerSettings, importNote, startDesignRun } from "../../../../lib/design-runs.mjs";
import { slackPlaceFromAuth } from "../../../../lib/phase-actor.mjs";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { mechanismUnavailable, runStep, stepRunRecord, stepRunRequest } from "../../../../lib/step-execution.mjs";
import { builderMessage, builderRevisionMessage, isScreensPath, JOURNEYS, JOURNEYS_PAGE, MAIN_SCREENS, screensFixMessage, screensFolderProblems, uiGraderMessage } from "../../../../lib/uiux-step.mjs";
import { projectScope, stepGraderRefusal, variantFor } from "../../../../lib/harness-runtime.js";
import { retryDecision } from "../../../../lib/model-test-retry.js";
import { HARNESS } from "../../../../generated/harness/uiux.js";
import { GRADER_TEXTS } from "../../../../generated/grader-texts/uiux.js";
import { ensureBrowser } from "../lib/browser.js";
import { loadUiuxWorkspace } from "../lib/workspace.js";
import { environment } from "../sandbox/sandbox.js";

const STEP = "uiux";
// The mechanisms this run has an executor for (lib/step-execution.mjs).
const MECHANISMS_BUILT = ["eve-agent"];
type Authored = { summary: string[]; proposed: string[] };
type Browser = { ready: boolean; reason: string | null };
type Place = { userId: string; teamId: string; channelId: string; threadTs: string };
// How often the builder is asked to fix screens that Figma cannot import as
// they are, before the run stops.
const SCREENS_FIXES = 2;

// The UI/UX design in one run (owner, 2026-12-08): a builder (a copy of this
// agent, with the step's harness: the team lead's routing to haiku-coder and
// sonnet-coder) designs the screens from the approved web design
// specification; three independent design graders score each version on
// their eight metrics; the builder revises from the merged findings until
// every metric's median is at 8 or more or the round cap is reached
// (lib/grade-refine-loop.mjs, the same loop as the web design
// specification's). The best version goes to the person's gate, whatever its
// scores: they are decision support, and Request revision runs this again on
// the same pull request (CD-029).
//
// Owner, 2026-12-09 (UI/UX v2): the screens are a Figma design. The builder
// writes them as self-contained HTML documents in design/ (lib/uiux-step.mjs
// says the rules), and after the pull request is opened the designer imports
// the kept version into a new Figma file unchanged (lib/design-runs.mjs, kind
// "import"). Its report adds the provenance record to the same pull request
// and posts the approval card with the Figma link. When the import cannot
// start, the card is returned here without it.
export default defineWorkflowTool({
  availableInSubagents: false,
  description:
    "Design the project's screens from its approved web design specification in one run: a builder writes the screens as HTML documents in projects/<id>/design/ and the design document, three independent design graders score every version on eight metrics, and the builder revises until every metric is at 8 of 10 or the round cap is reached. " +
    "The best version is committed to the UI/UX pull request, with the grading record, and imported into a new Figma file unchanged by the designer; the gate card, with the Figma link, follows in the thread when the import is done, whether or not every metric was met: the scores are decision support for the approver. " +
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
    // The project's thread, where the import's approval card goes.
    const place = slackPlaceFromAuth(ctx.session.auth.current);
    // Owner, 2026-12-10: in a UI/UX model test workflow (lib/model-test.mjs)
    // a failed run is started again on its own, while that workflow has
    // retries left and the test's budget lasts. Any other workflow's run is
    // never retried here.
    const retries: string[] = [];
    for (;;) {
      const result = await buildOnce(ctx, projectId, revisionReason, place);
      if (result.status !== "failed") return retries.length ? { ...result, retries } : result;
      const again = await retryAfterFailure({ projectId, reason: String(result.reason ?? "") });
      if (!again.retry) return again.test ? { ...result, retries, notRetried: again.why } : result;
      retries.push(`Attempt ${again.attempt - 1} failed (${String(result.reason ?? "").slice(0, 300)}); started attempt ${again.attempt} of ${again.of}.`);
    }
  },
});

// One run of the step: the builder, the grade-refine loop, the pull request
// and the import into Figma.
async function buildOnce(ctx: WorkflowToolContext, projectId: string, revisionReason: string | undefined, place: Place | null) {
  const start = await prepare(ctx, projectId);
  if (start.stop) return { status: "stopped", reason: start.reason };
  const run = await startStepRun(ctx, { projectId, step: STEP });
  const browser = await installBrowser(ctx);
  const builder = ctx.agent("agent");
  const first = await (
    await builder.send(builderMessage({ projectId, browser: browser.ready, revisionReason, workflow: start.workflow }), { outputSchema: AUTHOR_SCHEMA, signal: ctx.abortSignal })
  ).result();
  if (first.status !== "completed") return { status: "failed", reason: `the builder did not finish: ${first.error?.message ?? first.status}`, branch: run.branch, pullRequest: null };
  const built = await checkStepFiles(ctx, { projectId, step: STEP, required: [MAIN_SCREENS, JOURNEYS, "docs/uiux-design.md"] });
  if (!built.ok) return { status: "failed", reason: `the builder's work is incomplete: ${built.reason}`, branch: run.branch, pullRequest: null };
  // Screens Figma cannot import as they are go back to the builder first.
  let problems = await checkScreens(ctx, projectId);
  for (let fix = 1; problems.length && fix <= SCREENS_FIXES; fix += 1) {
    const fixed = await (await builder.send(screensFixMessage({ projectId, problems }), { outputSchema: AUTHOR_SCHEMA, signal: ctx.abortSignal })).result();
    if (fixed.status !== "completed") break;
    problems = await checkScreens(ctx, projectId);
  }
  if (problems.length) return { status: "failed", reason: `the screens cannot be imported into Figma as they are: ${problems.slice(0, 5).join("; ")}`, branch: run.branch, pullRequest: null };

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
          gradeMessage: (round, grader, commit) => uiGraderMessage({ projectId, round, grader, commit, browser: browser.ready, workflow: start.workflow }),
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
  // The kept version is the one imported: it must keep the screens rules too.
  const keptProblems = await checkScreens(ctx, projectId);
  const facts = gateFacts(outcome, { browser, restored, decisions });
  const opened = await finishStepRun(ctx, {
    projectId,
    step: STEP,
    baseBranch: run.baseBranch,
    branch: run.branch,
    report,
    title: `UI/UX design: ${projectId}`,
    body: pullRequestBody({ projectId, outcome, report, browser, restored }),
    note: [...facts, ...(keptProblems.length ? [`Not imported into Figma: ${keptProblems.slice(0, 3).join("; ")}`] : [])].join("\n"),
    summary: `The screens are designed from the approved specification and graded. Open the design document and ${MAIN_SCREENS} in the pull request, then decide below.`,
  });
  // Owner, 2026-12-09: the kept screens go into Figma unchanged; the
  // approval card follows the import, with the Figma link.
  const figma = keptProblems.length
    ? { import: "not-started", reason: `the kept screens cannot be imported into Figma as they are: ${keptProblems.slice(0, 3).join("; ")}` }
    : await startImport({ projectId, headSha: opened.headSha, revised: Boolean(revisionReason) || Boolean(run.pullNumber), facts, place });
  const { card, ...pull } = opened;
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
    figma,
    ...pull,
    // The card is posted from here only when the import did not start;
    // otherwise the import posts it, with the Figma link.
    ...(figma.import === "started" ? {} : { card }),
  };
}

// Whether a failed run is started again: only in a UI/UX model test
// workflow, within its retries and the test's budget (lib/model-test.mjs).
async function retryAfterFailure(input: { projectId: string; reason: string }) {
  "use step";
  return retryDecision({ ...input, step: STEP });
}

// The screens documents as they are in the workspace, checked against the
// rules for an import into Figma (lib/uiux-step.mjs).
async function checkScreens(ctx: WorkflowStepToolContext, projectId: string) {
  "use step";
  try {
    const { files } = await readStepFiles(await ctx.getSandbox(), { projectId, step: STEP });
    const root = `projects/${projectId}/`;
    const documents = Object.fromEntries(files.map((file) => [file.path.slice(root.length), file.content] as const).filter(([path]) => isScreensPath(path)));
    return screensFolderProblems(documents);
  } catch (error) {
    return [`the screens could not be read: ${error instanceof Error ? error.message.slice(0, 200) : "it failed"}`];
  }
}

// Starts the designer on the import of the screens at the pull request's
// head. Its report goes to the project's thread: the run's own place.
async function startImport(input: { projectId: string; headSha: string; revised: boolean; facts: string[]; place: Place | null }) {
  "use step";
  if (!input.place) return { import: "not-started" as const, reason: "this run was not started from a Slack thread, so the import's approval card would have nowhere to go" };
  const settings = designerSettings();
  if (!settings) return { import: "not-started" as const, reason: "the designer is not set up on this platform (KARANT_DESIGNER_TASK and KARANT_DESIGNER_TOKEN)" };
  if (!databaseConfigured()) return { import: "not-started" as const, reason: "the platform's database is not connected" };
  try {
    const run = await startDesignRun({
      store: await platform(),
      settings,
      projectKey: input.projectId,
      kind: "import",
      note: importNote({ ref: input.headSha, revised: input.revised, facts: input.facts }),
      threadTs: input.place.threadTs,
      channelId: input.place.channelId,
      workspaceId: input.place.teamId,
      startedBy: input.place.userId,
    });
    return { import: "started" as const, run: String(run.id), reason: null };
  } catch (error) {
    return { import: "not-started" as const, reason: error instanceof Error ? error.message.slice(0, 300) : "the designer could not be started" };
  }
}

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
    browser.ready ? `The graders rendered every screen in Chromium at its width (390 or 1280 px).${browser.reason ? ` Note: ${browser.reason}.` : ""}` : `The screens could not be rendered: ${browser.reason ?? "no browser"}. The metrics that need it are at most 7.`,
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
    `Designed in one run from the approved web design specification (\`projects/${projectId}/docs/srs.md\`, approved at the SRS gate). A builder agent designed the screens in \`projects/${projectId}/design/\` and wrote \`projects/${projectId}/docs/uiux-design.md\`. ${outcome.settings.graders} independent design graders scored each version; their scores are decision support for the approver, not the approval.`,
    "",
    `- The screens: \`projects/${projectId}/${MAIN_SCREENS}\` and any other document in \`design/\`, one \`<section class="screen">\` per screen. The kept version is imported into a new Figma file unchanged; the approval card links to it.`,
    `- The "${JOURNEYS_PAGE}" page: \`projects/${projectId}/${JOURNEYS}\`, the user journeys, one sitemap per journey, one sitemap that joins them, and the pieces they share. It is imported onto a Figma page of its own.`,
    `- Rendering: ${browser.ready ? `the graders rendered every screen in Chromium.${browser.reason ? ` Note: ${browser.reason}.` : ""}` : `not run (${browser.reason ?? "no browser"}).`}`,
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
  // The platform's record of the project wins, then the project's own
  // workflow: never an assumed one (owner, 2026-12-10).
  const where = { workflow: scope?.workflow ?? workspace.workflow ?? null, organization: scope?.organization ?? null };
  const variant = variantFor(HARNESS, where);
  if (!variant) return { stop: true as const, reason: `project ${projectId}'s workflow is not recorded, so the UI/UX step cannot tell which settings to run with. It does not guess, and nothing was changed.` };
  const loop = stepLoop(HARNESS, variant);
  if (!loop) return { stop: true as const, reason: "the UI/UX step's harness names no grader for its loop (harness/bindings.mjs)" };
  // CD-058: a step may only use a calibrated grader.
  const refused = await stepGraderRefusal(HARNESS, variant, GRADER_TEXTS);
  if (refused) return { stop: true as const, reason: refused };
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
