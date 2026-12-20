import { ciState } from "./gate-decision.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";
import {
  commentOnPullRequest,
  getCombinedStatus,
  getPullRequestStatus,
  listIssueComments,
  mergeRecordingPullRequest,
  readRepoTextFile,
  recordApprovedBaseline,
} from "./github.mjs";
import { startBuildRun } from "./build.mjs";
import { codeFixDefects } from "./testing.mjs";
import { renderThreadProjectBinding, startFromTransition, transitionStartsNext } from "./orchestrator.mjs";
import { PHASE_AGENT_TOOL, phaseTaskMessage, startPhaseAgent } from "./phase-hop.mjs";
import { ALL_STEPS, emptyProjectState, nextAgentAfter, SETUP_STAGE } from "./phases.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { inProjectRepository } from "./project-checks.mjs";
import { provisionProjectRepository } from "./project-home.mjs";
import { repositoryFor } from "./project-repository.mjs";
import { definitionOf, isLastStageIn, nextAgentIn, unassignedText } from "./workflows.mjs";
import { RECORDING_POINTER_KIND, TRANSITION_KIND, commentsAlreadyRecorded } from "./recording-pr.mjs";

export const PHASE_SESSION_KIND = "factory-phase-session";
// The step run an approval started on the Karant step runner.
export const STEP_RUN_KIND = "factory-step-run";

export { RECORDING_POINTER_KIND, TRANSITION_KIND };

const BLOCK_FOR_STAGE = Object.fromEntries(ALL_STEPS.map((phase) => [phase.stage, phase.block]));

// The agent that starts after this gate stage (lib/phases.mjs).
export function nextPhaseFor(stage) {
  return nextAgentAfter(stage);
}

async function waitForRecordingPointer(client, decision, { sleep, attempts }) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    await sleep(2_000);
    const comments = await listIssueComments(client, decision.pr);
    const found = comments
      .map((comment) => commentRecord(comment.body, RECORDING_POINTER_KIND))
      .find((record) => record?.idempotencyKey === decision.idempotencyKey);
    if (found?.recordingPr) return found.recordingPr;
  }
  return null;
}

export function stampForDecision(decision) {
  return String(decision?.decidedAt ?? "").replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function fenced(kind, record) {
  return ["```json", JSON.stringify({ schema: 1, kind, ...record }, null, 2), "```", ""].join("\n");
}

export function renderTransition(event) {
  return ["Factory gate transition.", "", `<!-- ${TRANSITION_KIND} v1 -->`, fenced(TRANSITION_KIND, event)].join("\n");
}

export function renderPhaseSession(record) {
  return ["Phase session.", "", `<!-- ${PHASE_SESSION_KIND} v1 -->`, fenced(PHASE_SESSION_KIND, record)].join("\n");
}

export function renderStepRunRecord(record) {
  return ["Step run started on the Karant step runner.", "", `<!-- ${STEP_RUN_KIND} v1 -->`, fenced(STEP_RUN_KIND, record)].join("\n");
}

function renderPointer(record) {
  return ["Recording pull request opened.", "", `<!-- ${RECORDING_POINTER_KIND} v1 -->`, fenced(RECORDING_POINTER_KIND, record)].join("\n");
}

function commentRecord(body, kind) {
  return parseFencedRecord(body, kind);
}

// A recording pull request changes only project.yaml: the platform check decides.
function ciConclusion(combined, requiredCheckName = "check") {
  return ciState({ checkRuns: combined.checkRuns, requiredChecks: [requiredCheckName] });
}

export async function recordingAlreadyOpened(client, pullNumber) {
  return commentsAlreadyRecorded(await listIssueComments(client, pullNumber));
}

// For the decision notice: what the project's workflow definition starts
// after a stage ({ next }; null when nothing does), or {} when the project
// could not be read.
export async function workflowOutlook(client, decision) {
  const project = await projectStateForTransition(client, decision?.projectId);
  if (!project) return {};
  return { next: nextAgentIn(project, decision.stage) ?? null };
}

// What the thread says when a workflow's last phase is approved.
export function completionText(project) {
  const definition = definitionOf(project);
  if (!definition || definition.key === "iso") return "iteration complete";
  return `${definition.title} workflow complete: ${definition.phases.map((phase) => phase.title).join(", then ")}. No further step starts.`;
}

// The state record that says where the project lives from now on.
export function repositoryNotice(projectId, provisioned) {
  const what = provisioned.created ? "Repository created" : "Repository ready";
  const files = provisioned.imported ? ` ${provisioned.files} file${provisioned.files === 1 ? "" : "s"} copied as approved; every approved document matches its recorded fingerprint.` : " Its files were already there, and every approved document matches its recorded fingerprint.";
  return {
    text: `${what} for \`${projectId}\`: <${provisioned.url}|${provisioned.repo}>.${files} From here on, this project's code, issues, pull requests, and approvals are in that repository.`,
    blocks: [],
  };
}

export function deferGateChain(waitUntil, start) {
  const work = Promise.resolve().then(start).then(() => undefined);
  waitUntil(work);
  return work;
}

export async function runApprovedGateChain(input) {
  const decision = input.decision;
  if (decision?.stage === "setup") return runSetupTransition(input);
  const block = BLOCK_FOR_STAGE[decision?.stage];
  const notices = [];
  if (!block || !decision) return { status: "skipped", notices, event: null };
  const client = input.client;
  const recordBaseline = input.recordBaseline ?? recordApprovedBaseline;
  const mergeRecording = input.mergeRecording ?? mergeRecordingPullRequest;
  const sleep = input.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  const now = input.now ?? (() => Date.now());
  const intervalMs = input.intervalMs ?? 10_000;
  const timeoutMs = input.timeoutMs ?? 5 * 60_000;
  const comments = await listIssueComments(client, decision.pr);
  const existingTransition = comments
    .map((comment) => commentRecord(comment.body, TRANSITION_KIND))
    .find((record) => record?.idempotencyKey === decision.idempotencyKey);
  if (existingTransition) return recoverRecordedSession(input, existingTransition, notices);
  const pointer = comments
    .map((comment) => commentRecord(comment.body, RECORDING_POINTER_KIND))
    .find((record) => record?.idempotencyKey === decision.idempotencyKey);
  let recordingNumber = pointer?.recordingPr ?? null;
  // CD-030: open defects in an approved test report that need a code fix.
  const defects = decision.stage === "testing" ? await openCodeDefects(client, decision) : [];
  if (!recordingNumber) {
    try {
      const opened = await recordBaseline(client, {
        codeFixNeeded: defects.length > 0,
        // CD-036: the feature plan's record names the repository the project gets.
        repository: decision.stage === "planning" && !inProjectRepository(client) ? repositoryFor(decision.projectId, input.env ?? process.env) : null,
        projectId: decision.projectId,
        pullNumber: decision.pr,
        block,
        stamp: input.stamp ?? stampForDecision(decision),
        allowedUserIds: input.allowedUserIds,
        signingSecret: input.signingSecret,
        baseBranch: input.baseBranch,
      });
      recordingNumber = opened.number;
      await commentOnPullRequest(client, decision.pr, renderPointer({
        idempotencyKey: decision.idempotencyKey,
        recordingPr: recordingNumber,
        block,
      }));
    } catch (error) {
      // Live 2026-11-29 (#114): one Approve reached the gate twice, two chains
      // started, and the second failed on the recording branch the first was
      // opening. A run that loses that race follows the first run's recording
      // pull request instead of failing.
      recordingNumber = await waitForRecordingPointer(client, decision, { sleep, attempts: input.pointerAttempts ?? 10 });
      if (!recordingNumber) throw error;
    }
  }
  const started = now();
  let ciState = "pending";
  let merged = false;
  const steps = Math.max(1, Math.ceil(timeoutMs / intervalMs));
  for (let attempt = 0; attempt <= steps; attempt += 1) {
    const status = await getPullRequestStatus(client, recordingNumber);
    if (status.merged) {
      merged = true;
      ciState = "success";
      break;
    }
    const combined = await getCombinedStatus(client, status.headSha);
    ciState = ciConclusion(combined);
    if (ciState === "failure") break;
    if (ciState === "success") {
      try {
        await mergeRecording(client, {
          pullNumber: recordingNumber,
          allowedUserIds: input.allowedUserIds,
          signingSecret: input.signingSecret,
          env: input.env,
        });
      } catch (error) {
        // A second run for the same decision may have merged it first.
        if (!(await getPullRequestStatus(client, recordingNumber)).merged) throw error;
      }
      merged = true;
      break;
    }
    if (now() - started >= timeoutMs || attempt === steps) break;
    await sleep(intervalMs);
  }
  if (!merged) {
    const notice = { text: `recording PR #${recordingNumber} not merged: CI ${ciState}`, blocks: [] };
    notices.push(notice);
    return { status: "ci-blocked", notices, event: null, recordingPr: recordingNumber };
  }
  // CD-029: the build is one step run whose GitHub issues the workflow
  // creates when the run starts, so the approved plan's issues exist before
  // the build agent does. A failure is said in the thread and does not stop
  // the transition; the step is idempotent and runs again on a retry.
  // CD-036: Implementation begins by creating the project's own repository
  // and copying the project into it as approved. From here on the project
  // lives there. A failure stops before the build agent starts; every step is
  // safe to repeat, so approving the plan's card again finishes it.
  let home = client;
  if (decision.stage === "planning" && !inProjectRepository(client)) {
    try {
      const recording = await getPullRequestStatus(client, recordingNumber);
      const provisioned = await (input.provisionRepository ?? provisionProjectRepository)(client, {
        projectId: decision.projectId,
        sourceSha: recording.mergeCommitSha,
        env: input.env ?? process.env,
      });
      if (provisioned) {
        home = provisioned.client;
        notices.push(repositoryNotice(decision.projectId, provisioned));
      }
    } catch (error) {
      notices.push({ text: `The repository for \`${decision.projectId}\` is not ready: ${error instanceof Error ? error.message : "failed"}. Implementation has not started. Click Approve on the feature plan's card again to try again; what was already done is kept.`, blocks: [] });
      return { status: "repository-blocked", notices, event: null, recordingPr: recordingNumber };
    }
  }
  if (decision.stage === "planning") {
    try {
      await (input.startBuildRun ?? startBuildRun)(home, { projectId: decision.projectId, planPullRequest: home === client ? decision.pr : null, baseBranch: home === client ? input.baseBranch ?? null : null });
    } catch (error) {
      notices.push({ text: `The build's GitHub issues were not created: ${error instanceof Error ? error.message : "failed"}`, blocks: [] });
    }
  }
  const source = await getPullRequestStatus(client, decision.pr);
  // CD-037: what starts next comes from the project's workflow.
  const workflowState = await projectStateForTransition(home, decision.projectId);
  const event = {
    projectId: decision.projectId,
    completedStage: decision.stage,
    next: nextAgentIn(workflowState, decision.stage),
    baselineMergeCommit: source.mergeCommitSha,
    idempotencyKey: decision.idempotencyKey,
  };
  await commentOnPullRequest(client, decision.pr, renderTransition(event));
  const durable = (await listIssueComments(client, decision.pr))
    .map((comment) => commentRecord(comment.body, TRANSITION_KIND))
    .find((record) => record?.idempotencyKey === decision.idempotencyKey);
  const projectState = durable
    ? await projectStateForTransition(home, decision.projectId)
      ?? emptyProjectState(decision.projectId)
    : null;
  // CD-030: the build goes back for review, so the workflow starts a new build
  // run with the open defects as its input instead of the next phase.
  const defectRun = defects.length > 0 && projectState?.implementation?.status === "needs-review";
  if (defectRun) notices.push({ text: `Testing found ${defects.length} open defect${defects.length === 1 ? "" : "s"} that need a code fix (${defects.map((defect) => defect.id).join(", ")}). A new build run starts; testing runs again after it is approved.`, blocks: [] });
  const published = durable && projectState
    ? await publishPhaseSession(input, durable, projectState, defectRun ? defectBuildStart(input, durable, defects, projectState) : null)
    : { status: "transitioned", handoff: null };
  if (isLastStageIn(workflowState, decision.stage)) notices.push({ text: completionText(workflowState), blocks: [] });
  // No default workflow: a project that names no definition starts nothing next.
  else if (workflowState && !definitionOf(workflowState)) notices.push({ text: unassignedText(decision.projectId), blocks: [] });
  return { status: published.status, notices, event, recordingPr: recordingNumber, handoff: published.handoff, stepRun: published.stepRun ?? null };
}

async function runSetupTransition(input) {
  const decision = input.decision;
  const client = input.client;
  const notices = [];
  const comments = await listIssueComments(client, decision.pr);
  const existingTransition = comments
    .map((comment) => commentRecord(comment.body, TRANSITION_KIND))
    .find((record) => record?.idempotencyKey === decision.idempotencyKey);
  if (existingTransition) return recoverRecordedSession(input, existingTransition, notices);
  const source = await getPullRequestStatus(client, decision.pr);
  const event = {
    projectId: decision.projectId,
    completedStage: "setup",
    next: "tor",
    baselineMergeCommit: source.mergeCommitSha,
    idempotencyKey: decision.idempotencyKey,
  };
  await commentOnPullRequest(client, decision.pr, renderTransition(event));
  const durable = (await listIssueComments(client, decision.pr))
    .map((comment) => commentRecord(comment.body, TRANSITION_KIND))
    .find((record) => record?.idempotencyKey === decision.idempotencyKey);
  const projectState = durable
    ? await projectStateForTransition(client, decision.projectId) ?? emptyProjectState(decision.projectId)
    : null;
  const published = durable && projectState ? await publishPhaseSession(input, durable, projectState) : { status: "transitioned", handoff: null };
  return { status: published.status, notices, event, handoff: published.handoff, stepRun: published.stepRun ?? null };
}

export async function rememberPhaseSession(client, pullNumber, record) {
  const existing = await findPhaseSession(client, pullNumber, record?.idempotencyKey);
  if (existing?.sessionId) return existing;
  if (typeof record?.sessionId !== "string" || !record.sessionId) return null;
  await commentOnPullRequest(client, pullNumber, renderPhaseSession(record));
  return record;
}

async function recoverRecordedSession(input, event, notices) {
  const recorded = await findPhaseSession(input.client, input.decision.pr, event.idempotencyKey);
  if (recorded?.sessionId || !event.next) return { status: "already-transitioned", notices, event: null, handoff: null };
  const projectState = await projectStateForTransition(input.client, input.decision.projectId)
    ?? emptyProjectState(input.decision.projectId);
  const published = await publishPhaseSession(input, event, projectState);
  return {
    status: published.status === "session-pending" ? "session-pending" : "already-transitioned",
    notices,
    event: null,
    handoff: published.handoff,
    stepRun: published.stepRun ?? null,
  };
}

// For the approval notice: the open code-fix defects of the approved test
// report, or null when they cannot be read (lib/slack-gate.mjs decisionNotice).
export async function approvedCodeDefects(client, decision) {
  if (decision?.stage !== "testing") return undefined;
  try {
    const source = await getPullRequestStatus(client, decision.pr);
    const ref = source.mergeCommitSha ?? source.headSha ?? decision.headSha;
    if (!ref) return null;
    return codeFixDefects(await readRepoTextFile(client, `projects/${decision.projectId}/docs/defects.md`, ref));
  } catch {
    return null;
  }
}

// Open defects of an approved test report, read at its merge commit.
async function openCodeDefects(client, decision) {
  try {
    const source = await getPullRequestStatus(client, decision.pr);
    const ref = source.mergeCommitSha ?? source.headSha;
    if (!ref) return [];
    return codeFixDefects(await readRepoTextFile(client, `projects/${decision.projectId}/docs/defects.md`, ref));
  } catch {
    return [];
  }
}

// Starts the build agent for a defect run (CD-030), in place of the phase
// transition: the router sends the project to the build while it needs review.
// Its first message names the project's workflow, as every step's does
// (startFromTransition in lib/orchestrator.mjs), so the build session knows
// it and its model calls are counted under it (live 2026-12-11,
// lunch-poll-runner-1: a fix build's calls were stored with no workflow).
export function defectBuildStart(input, event, defects, projectState = null) {
  return async () => {
    const list = defects.map((defect) => `${defect.id} (${defect.severity}${defect.issue ? `, ${defect.issue}` : ""})`).join(", ");
    const message = phaseTaskMessage({
      agent: "implementation",
      projectId: event.projectId,
      threadTs: input.actor?.threadTs,
      workflow: definitionOf(projectState)?.key ?? null,
      text:`Testing found open defects that need a code fix (CD-030): ${list}. Their details are in projects/${event.projectId}/docs/defects.md. Fix them in this build run; testing runs again after the build is approved.`,
    });
    const invoked = await (input.startAgent ?? startPhaseAgent)({ agent: "implementation", message, actor: input.actor ?? null });
    return { advanced: true, agent: "implementation", invoked, event: { ...event, next: "implementation" }, messages: [{ role: "agent", agent: "implementation", source: "session", text: message }] };
  };
}

// The step an approval moves the project to, as its workflow runs it, or
// null (as nextAgentIn in lib/workflows.mjs).
function nextStepOf(projectState, event) {
  const phases = definitionOf(projectState)?.phases ?? [];
  if (event?.completedStage === SETUP_STAGE) return phases[0] ?? null;
  const index = phases.findIndex((phase) => phase?.stage === event?.completedStage);
  return index < 0 ? null : phases[index + 1] ?? null;
}

// The step runner's start for the next step, or { status: "not-step-runner" }
// when its Eve agent does it (as reviseStepOnPlatform in
// lib/revision-delivery.mjs).
async function startStepOnPlatform(input) {
  const { projectStepRoutine, startNextStepRun, STEP_RUNNER, stepMayUseRunner, stepRunnerSettings } = await import("./step-runs.mjs");
  if (!stepMayUseRunner(input.stage)) return { status: "not-step-runner" };
  const { databaseConfigured, platform } = await import("./platform-db.mjs");
  const store = databaseConfigured(input.env) ? await platform({ env: input.env }) : null;
  const routine = await projectStepRoutine({ store, stage: input.stage, projectKey: input.projectKey, workflow: input.workflow });
  if (routine !== STEP_RUNNER) return { status: "not-step-runner" };
  return startNextStepRun({ ...input, store, settings: stepRunnerSettings(input.env) });
}

// Owner, 2026-12-10: a step its harness gives to the Karant step runner
// (execution claude-harness, routine step-runner) starts there when an
// approval moves the project to it, never as its Eve agent
// (docs/agent-architecture/iso-step-runner.md). The run posts its own status
// message, so nothing is handed over. The run is recorded on the approved
// pull request, so the same approval never starts it twice. null when the
// step's Eve agent does it.
async function startOnStepRunner(input, event, projectState) {
  const step = nextStepOf(projectState, event);
  if (!step?.id || step.agent !== event.next || !transitionStartsNext(projectState, event)) return null;
  const post = input.post ?? (async () => null);
  if (await findStepRunRecord(input.client, input.decision.pr, event.idempotencyKey)) {
    return { status: "already-transitioned", handoff: null, stepRun: { status: "recorded", run: null } };
  }
  let outcome;
  try {
    outcome = await (input.startStep ?? startStepOnPlatform)({
      projectKey: event.projectId,
      stage: step.id,
      workflow: definitionOf(projectState)?.key ?? "",
      channelId: input.channelId ?? input.actor?.channelId ?? "",
      threadTs: input.threadTs ?? input.actor?.threadTs ?? "",
      workspaceId: input.actor?.teamId ?? "",
      startedBy: input.actor?.userId ?? "",
      // W3-3: the approval that starts the step (lib/request-trace.mjs).
      ...(input.requestTraceId ? { requestTraceId: input.requestTraceId } : {}),
      env: input.env ?? process.env,
      post,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "it failed";
    await Promise.resolve(post({ text: `${step.title} did not start: ${reason}. The approval is recorded; nothing else changed. Once the cause is fixed, write \`@karant.ai start\` in this thread to start the step.` })).catch(() => undefined);
    return { status: "step-run-failed", handoff: null, stepRun: { status: "failed", run: null } };
  }
  if (outcome?.status === "not-step-runner") return null;
  const run = outcome?.run?.id ?? null;
  const started = outcome?.status === "started" || outcome?.status === "running";
  if (started && run) {
    await commentOnPullRequest(input.client, input.decision.pr, renderStepRunRecord({ idempotencyKey: event.idempotencyKey, projectId: event.projectId, stage: step.id, run }));
  }
  return { status: started ? "transitioned" : "step-run-failed", handoff: null, stepRun: { status: outcome?.status ?? "failed", run } };
}

async function findStepRunRecord(client, pullNumber, idempotencyKey) {
  const comments = await listIssueComments(client, pullNumber);
  return comments
    .map((comment) => commentRecord(comment.body, STEP_RUN_KIND))
    .find((record) => record?.idempotencyKey === idempotencyKey && typeof record.run === "string" && record.run) ?? null;
}

async function publishPhaseSession(input, event, projectState, start = null) {
  const recorded = await findPhaseSession(input.client, input.decision.pr, event.idempotencyKey);
  if (recorded?.sessionId) {
    return { status: "already-transitioned", handoff: null };
  }
  if (!event?.next) return { status: "transitioned", handoff: null };
  // A start of its own (the defect run) is never the step runner's.
  if (!start) {
    const onRunner = await startOnStepRunner(input, event, projectState);
    if (onRunner) return onRunner;
  }
  let started;
  try {
    started = start ? await start() : await startFromTransition(projectState, event, input.startAgent, input.actor);
  } catch (error) {
    return {
      status: "session-pending",
      handoff: {
      // The project's workflow, so the next step's chapter is numbered by its
      // place in it (owner, 2026-12-15).
      workflow: definitionOf(projectState)?.key ?? null,
        agent: event.next,
        invoked: null,
        started: false,
        reply: null,
        messages: [],
        binding: threadBinding(input, event, null),
        error: error instanceof Error ? error.message : "hop failed",
      },
    };
  }
  const invoked = started?.invoked;
  if (!invoked?.sessionId) {
    if (!started?.advanced) return { status: "transitioned", handoff: null };
    return {
      status: "session-pending",
      handoff: {
      // The project's workflow, so the next step's chapter is numbered by its
      // place in it (owner, 2026-12-15).
      workflow: definitionOf(projectState)?.key ?? null,
        ...started,
        invoked: null,
        started: false,
        reply: null,
        binding: threadBinding(input, event, null),
      },
    };
  }
  const winner = await rememberPhaseSession(input.client, input.decision.pr, {
    idempotencyKey: event.idempotencyKey,
    projectId: event.projectId,
    agent: invoked.agent,
    sessionId: invoked.sessionId,
  });
  const sessionId = winner?.sessionId ?? invoked.sessionId;
  const agent = winner?.agent ?? invoked.agent;
  let reply = null;
  let question = null;
  let cards = [];
  let ended = true;
  let nextIndex = null;
  let failed = null;
  let activity = null;
  // The team the first read saw (lib/run-team.mjs): a helper that starts in
  // the step's first minutes is on the status from the start, not lost.
  let team = null;
  let recent = null;
  let notes = null;
  if (input.readReply && sessionId === invoked.sessionId) {
    try {
      const text = await input.readReply({ ...invoked, sessionId, agent });
      if (typeof text === "string") reply = text || null;
      else {
        reply = typeof text?.reply === "string" && text.reply ? text.reply : null;
        question = text?.question ?? null;
        cards = Array.isArray(text?.cards) ? text.cards : [];
        ended = text?.ended !== false;
        nextIndex = Number.isInteger(text?.nextIndex) ? text.nextIndex : null;
        failed = text?.failed ?? null;
        activity = text?.activity ?? null;
        team = text?.team ?? null;
        recent = text?.recent ?? null;
        notes = text?.notes ?? null;
      }
    } catch {
      reply = null;
    }
  }
  return {
    status: "transitioned",
    handoff: {
      // The project's workflow, so the next step's chapter is numbered by its
      // place in it (owner, 2026-12-15).
      workflow: definitionOf(projectState)?.key ?? null,
      ...started,
      agent,
      invoked: { ...invoked, agent, sessionId, tool: invoked.tool ?? PHASE_AGENT_TOOL[agent] },
      started: sessionId === invoked.sessionId,
      reply,
      question,
      cards,
      ended,
      nextIndex,
      failed,
      activity,
      team,
      recent,
      notes,
      binding: threadBinding(input, event, sessionId, agent),
    },
  };
}

function threadBinding(input, event, sessionId, agent = event?.next) {
  return renderThreadProjectBinding({
    projectId: event.projectId,
    threadTs: input.threadTs,
    agent,
    sessionId,
    idempotencyKey: event.idempotencyKey,
    pr: input.decision.pr,
    repo: input.client?.owner && input.client?.repo ? `${input.client.owner}/${input.client.repo}` : null,
  });
}

async function findPhaseSession(client, pullNumber, idempotencyKey) {
  const comments = await listIssueComments(client, pullNumber);
  return comments
    .map((comment) => commentRecord(comment.body, PHASE_SESSION_KIND))
    .find((record) => record?.idempotencyKey === idempotencyKey && typeof record.sessionId === "string" && record.sessionId) ?? null;
}

async function projectStateForTransition(client, projectId) {
  try {
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const ref = repository?.default_branch;
    if (typeof ref !== "string" || !ref) return null;
    const yaml = await readRepoTextFile(client, `projects/${projectId}/project.yaml`, ref);
    if (!yaml) return null;
    return parseSimpleYaml(yaml);
  } catch {
    return null;
  }
}
