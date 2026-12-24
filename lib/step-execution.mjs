// How a graded step's team runs, whichever mechanism runs it
// (docs/agent-architecture/subagent-execution.md; owner, 2026-12-09). The
// step builds a run request; the mechanism its harness names
// (harness/bindings.mjs execution) runs the team and returns the
// grade-refine loop's outcome (lib/grade-refine-loop.mjs); the step then
// finishes the same way for every mechanism: grading record, pull request,
// gate card. Each run leaves a run record with the same fields for every
// mechanism, so runs can be compared.
//
//   eve-agent       Karant's workflow runs the loop; each subagent is an Eve agent
//   claude-harness  a Claude Code routine runs the lead and its subagents
//                   (built for the steps harness MECHANISM_STEPS lists, which
//                   the step runner does: lib/step-runs.mjs)
//
// Pure: no Node.js builtins, so a workflow body can import it.
import { loopSettings } from "./grade-refine-loop.mjs";
import { EXECUTION_DEFAULTS, MECHANISMS } from "./harness.mjs";

// The failures a run records, named the same for every mechanism.
export const FAILURE_CODES = Object.freeze([
  // The step's run is not built for the mechanism its harness names.
  "mechanism-unavailable",
  // The mechanism did not start, for example a routine that was not accepted.
  "start-failed",
  // No sign of progress within the time allowed, for example a quiet routine.
  "stalled",
  // A grader returned no usable verdict.
  "grader-failed",
  // A round had too few usable verdicts to judge.
  "round-unjudged",
  // What a mechanism reported disagrees with the loop's rule.
  "report-invalid",
  // The run went past its time limit.
  "timeout",
]);

const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

// Why the step's run cannot use the mechanism its harness names, or null.
// built: the mechanisms the step's run tool has an executor for.
export function mechanismUnavailable(variant, { step, built }) {
  const mechanism = variant?.execution?.mechanism ?? EXECUTION_DEFAULTS.mechanism;
  if (MECHANISMS.includes(mechanism) && built.includes(mechanism)) return null;
  return `the ${step} step's harness runs its team with "${mechanism}", which this step's run is not built for (built: ${built.join(", ") || "none"}); set execution.mechanism in harness/bindings.mjs to one of those`;
}

// The run request: what the step asks of whichever mechanism runs its team.
// It carries everything a mechanism needs and nothing tied to one:
//   variant   the step's harness for the project's workflow and organisation
//   artifact  { files, folders, document }: what the team writes, under the
//             project's folder (lib/graded-step.mjs)
//   inputs    the approved inputs under the project's folder, read at ref,
//             the commit they were approved at
//   branch    { base, run }: where the run's versions are committed
export function stepRunRequest({ projectId, workflow = null, organization = null, step, revisionReason = null, variant, artifact, inputs = [], ref = null, branch }) {
  if (!PROJECT_ID.test(String(projectId ?? ""))) throw new Error(`"${projectId}" is not a project id`);
  if (!variant?.loop) throw new Error(`step ${step}: its harness names no grade-refine loop, so it has no team to run`);
  const settings = loopSettings(variant.loop);
  return {
    projectId,
    workflow,
    organization,
    step,
    kind: revisionReason ? "revision" : "first",
    revisionReason: revisionReason || null,
    execution: { ...EXECUTION_DEFAULTS, ...(variant.execution ?? {}) },
    team: {
      core: variant.core,
      instructions: [...variant.instructions],
      skills: [...variant.skills],
      subagents: [...variant.subagents],
      grader: variant.loop.grader,
      model: variant.model,
      subagentModels: { ...variant.subagentModels },
    },
    loop: { graders: settings.graders, threshold: settings.threshold, maxRounds: settings.maxRounds },
    artifact: { files: [...(artifact?.files ?? [])], folders: [...(artifact?.folders ?? [])], document: artifact?.document ?? null },
    inputs: inputs.map((path) => ({ path: `projects/${projectId}/${path}`, ref })),
    branch: { base: branch?.base ?? null, run: branch?.run ?? null },
    harnessFingerprint: variant.fingerprint ?? null,
  };
}

// The failures a loop's outcome shows, in the shared codes.
export function loopFailures(outcome) {
  const failures = [];
  for (const round of outcome?.rounds ?? []) {
    for (const grade of round.grades ?? []) {
      if (grade && grade.verdict === null) failures.push({ code: "grader-failed", round: round.round, detail: String(grade.reason ?? "no structured verdict") });
    }
    if (round.result && !round.result.judged) failures.push({ code: "round-unjudged", round: round.round, detail: String(round.result.reason ?? "too few usable verdicts") });
  }
  return failures;
}

// Runs the request's team with the mechanism its harness names.
//   executors  { [mechanism]: (request) => Promise<LoopOutcome> }: the
//              mechanisms this step's run is built for
// Returns { mechanism, outcome, failures }. outcome is null, with a
// mechanism-unavailable failure, when the step's run is not built for it.
export async function runStep({ request, executors }) {
  const mechanism = request.execution.mechanism;
  const built = Object.keys(executors ?? {}).filter((name) => typeof executors[name] === "function");
  const reason = mechanismUnavailable({ execution: request.execution }, { step: request.step, built });
  if (reason) return { mechanism, outcome: null, failures: [{ code: "mechanism-unavailable", round: null, detail: reason }] };
  const outcome = await executors[mechanism](request);
  return { mechanism, outcome, failures: loopFailures(outcome) };
}

// The run record: one per run, with the same fields whichever mechanism ran
// it. A workflow body keeps no clock, so startedAt comes from the step that
// started the run, and endRecord stamps the end in the step that records
// it. usage stays null until a mechanism reports it.
export function stepRunRecord({ request, ran, startedAt = null, usage = null }) {
  const outcome = ran.outcome;
  return {
    event: "karant.step-run",
    project: request.projectId,
    workflow: request.workflow,
    organization: request.organization,
    step: request.step,
    kind: request.kind,
    mechanism: ran.mechanism,
    harnessFingerprint: request.harnessFingerprint,
    branch: request.branch.run,
    // What the run was given: each approved input with the commit it was
    // read at, and the branch the run's own branch was made from.
    base: request.branch.base ?? null,
    inputs: (request.inputs ?? []).map((input) => ({ path: input.path, ref: input.ref ?? null })),
    status: outcome?.status ?? "failed",
    rounds: (outcome?.rounds ?? []).map((round) => ({
      round: round.round,
      snapshot: round.snapshot ?? null,
      judged: Boolean(round.result?.judged),
      total: round.result?.judged ? round.result.total : null,
      passed: Boolean(round.result?.passed),
    })),
    keptRound: outcome?.selected?.round ?? null,
    stop: outcome?.stop ?? ran.failures[0]?.detail ?? null,
    failures: ran.failures,
    startedAt,
    endedAt: null,
    durationMs: null,
    usage,
  };
}

export function endRecord(record, endedAt) {
  const start = Date.parse(record.startedAt ?? "");
  const end = Date.parse(endedAt ?? "");
  return { ...record, endedAt, durationMs: Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, end - start) : null };
}
