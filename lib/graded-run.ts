// The durable steps of a graded step's run, shared by the two workflow tools
// that run the grade-refine loop: the web design specification
// (agents/specification/agent/tools/run_web_design_spec_loop.ts) and the
// UI/UX design (agents/uiux/agent/tools/run_uiux_build.ts). Each function is
// a workflow step: it gets only serializable values, opens its own GitHub
// client and sandbox, and its result is recorded, so a replay never repeats
// a commit. lib/graded-step.mjs says what each step commits.
import type { WorkflowStepToolContext } from "eve/tools";
import type { HarnessVariant } from "./harness.mjs";
import { loopSettings, metricsOf } from "./grade-refine-loop.mjs";
import {
  commitStepVersion,
  gradedStep,
  gradedStepRun,
  gradingRecord,
  openGradedPullRequest,
  proposedDecisions,
  readStepFiles,
  readStepFilesAt,
  restoreInputs,
  writeStepFiles,
} from "./graded-step.mjs";
import { githubClientFromContext } from "./github-token.js";
import { endRecord, type StepRunRecord } from "./step-execution.mjs";

// The loop a step's harness sets: its grader, the settings, and the grader's
// metrics. null when the harness names no grader the step has.
export function stepLoop(harness: { subagents: Record<string, string> }, variant: HarnessVariant) {
  const grader = variant.loop?.grader ?? null;
  if (!grader || !variant.subagents.includes(grader) || !harness.subagents[grader]) return null;
  const settings = loopSettings(variant.loop);
  return { grader, settings: { graders: settings.graders, threshold: settings.threshold, maxRounds: settings.maxRounds }, metrics: metricsOf(harness.subagents[grader]) };
}

// CD-029: the workflow chooses the run's branch. A revision continues on the
// step's open pull request, starting from the version the approver saw.
// Also returns when the run started and what the step writes and reads
// (lib/graded-step.mjs), for its run request (lib/step-execution.mjs).
export async function startStepRun(ctx: WorkflowStepToolContext, input: { projectId: string; step: string }) {
  "use step";
  const client = await githubClientFromContext(ctx, input.projectId);
  const now = new Date();
  const config = gradedStep(input.step);
  const artifact = { files: [...config.files], folders: [...config.folders], document: config.document };
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const run = await gradedStepRun(client, { projectId: input.projectId, step: input.step, stamp });
  let previous: string[] = [];
  if (run.pullNumber) {
    const sandbox = await ctx.getSandbox();
    const files = await readStepFilesAt(client, { projectId: input.projectId, step: input.step, ref: run.branch });
    let current: string[] = [];
    try {
      current = (await readStepFiles(sandbox, { projectId: input.projectId, step: input.step })).files.map((file) => file.path);
    } catch {
      current = [];
    }
    await writeStepFiles(sandbox, { projectId: input.projectId, step: input.step, files, current });
    previous = files.map((file) => file.path);
  }
  return { baseBranch: run.baseBranch, branch: run.branch, pullNumber: run.pullNumber, previous, startedAt: now.toISOString(), artifact, inputs: [...config.inputs] };
}

// The run's record (lib/step-execution.mjs), stamped with when the team's
// run ended and written to the log as one JSON line: the same fields
// whichever mechanism ran the step, so runs can be compared.
export async function recordStepRun(input: { record: StepRunRecord }) {
  "use step";
  const record = endRecord(input.record, new Date().toISOString());
  console.log(JSON.stringify(record));
  return record;
}

// The files the author must leave before the first round, relative to the
// project folder.
export async function checkStepFiles(ctx: WorkflowStepToolContext, input: { projectId: string; step: string; required: string[] }) {
  "use step";
  try {
    const { files } = await readStepFiles(await ctx.getSandbox(), { projectId: input.projectId, step: input.step });
    const paths = new Set(files.map((file) => file.path));
    const missing = input.required.map((path) => `projects/${input.projectId}/${path}`).filter((path) => !paths.has(path));
    return missing.length ? { ok: false, reason: `${missing.join(" and ")} ${missing.length === 1 ? "was" : "were"} not written` } : { ok: true, reason: null };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : "the step's files could not be read" };
  }
}

// The version a round grades: the approved inputs put back as approved, then
// the step's files committed on the run's branch.
export async function saveStepVersion(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; step: string; baseBranch: string; branch: string; previous: string[]; ref: string; message: string },
) {
  "use step";
  const client = await githubClientFromContext(ctx, input.projectId);
  const sandbox = await ctx.getSandbox();
  const restored = await restoreInputs(client, sandbox, { projectId: input.projectId, step: input.step, ref: input.ref });
  const { files } = await readStepFiles(sandbox, { projectId: input.projectId, step: input.step });
  const commit = await commitStepVersion(client, { projectId: input.projectId, step: input.step, baseBranch: input.baseBranch, branch: input.branch, files, previous: input.previous, message: input.message });
  return { commit, paths: files.map((file) => file.path), restored };
}

// The kept version is an earlier round's: it becomes the workspace's version
// again and is committed on top, so history is never rewritten.
export async function keepStepVersion(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; step: string; baseBranch: string; branch: string; previous: string[]; ref: string; round: number },
) {
  "use step";
  const client = await githubClientFromContext(ctx, input.projectId);
  const sandbox = await ctx.getSandbox();
  const files = await readStepFilesAt(client, { projectId: input.projectId, step: input.step, ref: input.ref });
  const current = (await readStepFiles(sandbox, { projectId: input.projectId, step: input.step })).files.map((file) => file.path);
  await writeStepFiles(sandbox, { projectId: input.projectId, step: input.step, files, current });
  const commit = await commitStepVersion(client, {
    projectId: input.projectId,
    step: input.step,
    baseBranch: input.baseBranch,
    branch: input.branch,
    files,
    previous: input.previous,
    message: `${gradedStep(input.step).title} ${input.projectId}: keep the version graded in round ${input.round}, the highest total`,
  });
  return { commit, paths: files.map((file) => file.path) };
}

// The decisions the kept version's document still marks Proposed.
export async function keptDecisions(ctx: WorkflowStepToolContext, input: { projectId: string; step: string }) {
  "use step";
  try {
    const text = await (await ctx.getSandbox()).readTextFile({ path: `projects/${input.projectId}/${gradedStep(input.step).document}` });
    return proposedDecisions(text ?? "");
  } catch {
    return [];
  }
}

// The grading record committed, then the pull request and its gate card.
export async function finishStepRun(
  ctx: WorkflowStepToolContext,
  input: { projectId: string; step: string; baseBranch: string; branch: string; report: string; title: string; body: string; note: string; summary: string },
) {
  "use step";
  const client = await githubClientFromContext(ctx, input.projectId);
  const config = gradedStep(input.step);
  const record = gradingRecord({ projectId: input.projectId, step: input.step, branch: input.branch, report: input.report, at: new Date().toISOString() });
  await commitStepVersion(client, {
    projectId: input.projectId,
    step: input.step,
    baseBranch: input.baseBranch,
    branch: input.branch,
    files: [{ path: `projects/${input.projectId}/${config.report}`, content: record }],
    message: `${config.title} ${input.projectId}: grading record`,
  });
  const opened = await openGradedPullRequest(client, {
    projectId: input.projectId,
    step: input.step,
    baseBranch: input.baseBranch,
    branch: input.branch,
    title: input.title,
    body: input.body,
    note: input.note,
    summary: input.summary,
  });
  return { pullRequest: opened.number, url: opened.url, branch: opened.branch, headSha: opened.headSha, reused: opened.reused, card: opened.card };
}
