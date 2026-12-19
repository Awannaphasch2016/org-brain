// A recorded Request revision reaches its agent exactly once (owner,
// 2026-12-02). Live 2026-12-02 the gate recorded two revisions of the test
// pull request, but neither was sent: the revision path dropped which thread
// messages were the app's, so an old "still working" notice looked current,
// and the gate re-read the agent's previous answer instead of sending the
// revision. Now a revision is always sent, its delivery is recorded on the
// pull request, and the phase watch re-sends a recorded revision that has no
// delivery record.
import { commentOnPullRequest, getPullRequestStatus, listIssueComments, readRepoTextFile } from "./github.mjs";
import { parseDecisionComment, parseFencedRecord } from "./gate-decision.mjs";
import { agentOfStage } from "./agent-stage.mjs";
import { deliverPhaseOutput, handleSpecificationInbound, newerStatusRun, notesRecorder, phaseRecordFromThread, phaseSessionFromThread, recordForRun, registerReader, renderThreadProjectBinding } from "./orchestrator.mjs";
import { actorFromDecision } from "./phase-actor.mjs";
import { continuePhaseSession, readPhaseReply, readPhaseTailIndex } from "./phase-hop.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { pendingFromThread, revisionInstruction, revisionToolVaries } from "./slack-gate.mjs";
import { finalNotice, runPhaseWork, workRef } from "./thread-work.mjs";
import { trace } from "./trace.mjs";
import { postRecord } from "./thread-messages.mjs";
import { clientFor, threadTarget } from "./thread-target.mjs";
import { definitionOf } from "./workflows.mjs";

// Owner, 2026-12-10: a step the step runner does (its harness's execution
// is claude-harness with the step-runner routine) is revised by starting the
// step runner again. { status: "not-step-runner" } for every other step.
async function reviseStepOnPlatform(input) {
  const { databaseConfigured, platform } = await import("./platform-db.mjs");
  const { projectStepRoutine, reviseStepRun, STEP_RUNNER, stepRunnerSettings } = await import("./step-runs.mjs");
  const store = databaseConfigured() ? await platform() : null;
  const routine = await projectStepRoutine({ store, stage: String(input.decision?.stage ?? ""), projectKey: String(input.decision?.projectId ?? ""), workflow: input.workflow ?? null });
  if (routine !== STEP_RUNNER) return { status: "not-step-runner" };
  return reviseStepRun({ ...input, store, settings: stepRunnerSettings() });
}

// The newest session of a phase agent on a project, from the platform's
// record of sessions (agent_sessions), or null.
async function stageSessionOnPlatform({ projectKey, agent }) {
  const { databaseConfigured, platform } = await import("./platform-db.mjs");
  if (!databaseConfigured()) return null;
  const row = await (await platform()).latestAgentSessionOf(projectKey, agent);
  return row?.session_id ? { agent: row.agent, sessionId: row.session_id } : null;
}

async function reviseDesignOnPlatform(input) {
  const { databaseConfigured, platform } = await import("./platform-db.mjs");
  const { designerSettings, reviseDesignRun } = await import("./design-runs.mjs");
  return reviseDesignRun({ ...input, store: databaseConfigured() ? await platform() : null, settings: designerSettings() });
}

// The project's workflow, from its project file at the pull request's head,
// when the stage's revision tool depends on it (the UI/UX workflow's SRS is
// revised by run_web_design_spec_loop, the ISO SRS by run_srs_unit), or when
// the step runner may do the step: which routine does it can depend on the
// workflow (closure runs on it only in the ISO workflow), and a project the
// platform has no record of still finds it. null when it cannot be read: the
// ISO tool is named, and it refuses a project that starts from a brief.
async function workflowFor(createClient, decision) {
  const stage = String(decision?.stage ?? "");
  const { stepMayUseRunner } = await import("./step-runs.mjs");
  if (!(revisionToolVaries(stage) || stepMayUseRunner(stage)) || !decision?.projectId || !decision?.headSha) return null;
  try {
    const client = await clientFor(createClient, decision);
    const yaml = await readRepoTextFile(client, `projects/${decision.projectId}/project.yaml`, String(decision.headSha));
    return yaml ? definitionOf(parseSimpleYaml(yaml))?.key ?? null : null;
  } catch {
    return null;
  }
}

export const REVISION_DELIVERED_KIND = "factory-revision-delivered";

// The phase watch leaves a revision to the gate's own delivery for this long.
export const REDELIVERY_GRACE_MS = 3 * 60 * 1000;

export function renderDelivered({ idempotencyKey, agent, sessionId, at }) {
  return [
    `Revision sent to the ${agent} agent.`,
    "",
    `<!-- ${REVISION_DELIVERED_KIND} v1 -->`,
    "```json",
    JSON.stringify({ schema: 1, kind: REVISION_DELIVERED_KIND, idempotencyKey, agent, sessionId, at }, null, 2),
    "```",
    "",
  ].join("\n");
}

export function deliveredKeys(comments, botLogin = null) {
  const keys = new Set();
  for (const comment of comments ?? []) {
    if (botLogin && comment?.authorLogin && comment.authorLogin !== botLogin) continue;
    const record = parseFencedRecord(String(comment?.body ?? ""), REVISION_DELIVERED_KIND);
    if (record?.idempotencyKey) keys.add(record.idempotencyKey);
  }
  return keys;
}

// The recorded revision decision of a thread that has not reached its agent,
// or null. messages: the thread's Slack messages (app messages keep bot_id).
export async function undeliveredRevision(client, messages, { now = Date.now() } = {}) {
  const pending = pendingFromThread((messages ?? []).map((message) => ({ text: message?.text ?? "", isBot: Boolean(message?.bot_id || message?.botId || message?.isMe || message?.isBot) })));
  if (!pending || pending.action !== "revise" || !Number.isInteger(pending.pr)) return null;
  const comments = await listIssueComments(client, pending.pr);
  const botLogin = client.identity?.botLogin ?? null;
  if (deliveredKeys(comments, botLogin).has(pending.idempotencyKey)) return null;
  const decision = comments
    .filter((comment) => !botLogin || comment.authorLogin === botLogin)
    .map((comment) => parseDecisionComment(comment.body))
    .find((parsed) => parsed.ok && parsed.decision.idempotencyKey === pending.idempotencyKey && parsed.decision.action === "revise")?.decision;
  if (!decision) return null;
  const decidedAt = Date.parse(String(decision.decidedAt ?? ""));
  if (Number.isFinite(decidedAt) && now - decidedAt < REDELIVERY_GRACE_MS) return null;
  const pull = await getPullRequestStatus(client, pending.pr);
  if (pull.state !== "open") return null;
  return decision;
}

// Sends a recorded revision to the thread's bound agent session and follows
// it like any agent run: a working notice first, then the agent's output, and
// a delivery record on the pull request once it is sent.
// slack: (method, body) => Promise<Slack response>.
export async function deliverRecordedRevision({
  slack,
  channelId,
  threadTs,
  threadMessages,
  decision,
  createClient,
  attachDocument = null,
  findPreview = null,
  continueAgent = continuePhaseSession,
  readReply = readPhaseReply,
  readTail = readPhaseTailIndex,
  attempt = null,
  actor: actorGiven = null,
  now = () => new Date().toISOString(),
  reviseDesign = reviseDesignOnPlatform,
  reviseStep = reviseStepOnPlatform,
  stageSession = stageSessionOnPlatform,
  // W1-5, W3-3: the gate decision's correlation id (the work's, else the
  // decision's own record id), which the new run carries; null when the
  // caller does not have it (lib/correlation.mjs).
  correlationId = null,
}) {
  const correlated = correlationId ? { correlationId } : {};
  const workflow = await workflowFor(createClient, decision);
  const instruction = revisionInstruction(decision, { workflow });
  const where = { project: String(decision?.projectId ?? ""), thread: threadTs ?? null, pr: Number(decision?.pr) || null };
  // Owner, 2026-12-10: a step the step runner does has no agent session: its
  // revision starts the step runner again with the reviewer's words
  // (lib/step-runs.mjs reviseStepRun), and the delivery is recorded the same
  // way as an agent's.
  if (decision?.stage !== "uiux" && Number.isInteger(decision?.pr)) {
    const post = (payload) => postRecord(slack, { channelId, threadTs }, payload);
    const outcome = await reviseStep({ decision, channelId, threadTs, post, workflow, ...correlated });
    if (outcome.status !== "not-step-runner") {
      trace({ ...where, step: "revision-handoff", result: `step-runner-${outcome.status}` });
      if (outcome.status === "sent" || outcome.status === "running") {
        const client = await clientFor(createClient, decision);
        await commentOnPullRequest(client, Number(decision.pr), renderDelivered({ idempotencyKey: decision.idempotencyKey, agent: "step-runner", sessionId: String(outcome.run?.id ?? ""), at: now() }));
      }
      return { status: outcome.status === "sent" || outcome.status === "running" ? "sent" : outcome.status };
    }
  }
  // A UI/UX design drawn by the designer (UI/UX v1, and the first revision
  // of the UI/UX workflow) has no agent session: its revision starts the
  // designer (lib/design-runs.mjs), and the delivery is recorded the same
  // way. A design the uiux agent made (UI/UX v2) is revised by its session,
  // like any step; its revised screens are imported into Figma again.
  if (decision?.stage === "uiux" && Number.isInteger(decision?.pr) && phaseSessionFromThread(threadMessages ?? [])?.agent !== "uiux") {
    const post = (payload) => postRecord(slack, { channelId, threadTs }, payload);
    const outcome = await reviseDesign({ decision, channelId, threadTs, post, ...correlated });
    trace({ ...where, step: "revision-handoff", result: `design-${outcome.status}` });
    if (outcome.status === "sent" || outcome.status === "running") {
      const client = await clientFor(createClient, decision);
      await commentOnPullRequest(client, Number(decision.pr), renderDelivered({ idempotencyKey: decision.idempotencyKey, agent: "designer", sessionId: String(outcome.run?.id ?? ""), at: now() }));
    }
    return { status: outcome.status === "sent" || outcome.status === "running" ? "sent" : outcome.status };
  }
  if (!instruction) return { status: "no-instruction" };
  let messages = threadMessages ?? [];
  // The thread's run is the one handleSpecificationInbound sends to: a newer
  // status naming another run wins over the thread's record (issue #435).
  const found = phaseRecordFromThread(messages);
  const newer = newerStatusRun(found, messages);
  let bound = newer ? recordForRun(found.record, newer).bound : (found?.record ?? null);
  // A revision is for the agent of the card's step. Live 15 Dec
  // (lunch-poll-runner-3): twice a UAT revision went to the SRS session,
  // because a finished run leaves no marker in the thread and the only record
  // there was the SRS agent's. When the thread names another agent, the
  // newest session of the step's agent (agent_sessions) is bound for this
  // send: a record naming it is added as the newest message.
  const wanted = agentOfStage(String(decision?.stage ?? ""));
  if (wanted && bound?.agent !== wanted) {
    const session = await Promise.resolve(stageSession({ projectKey: String(decision?.projectId ?? ""), agent: wanted })).catch(() => null);
    if (session?.sessionId) {
      trace({ ...where, step: "revision-bind", from: bound?.agent ?? null, to: wanted, session: session.sessionId });
      const record = renderThreadProjectBinding({ projectId: String(decision.projectId), threadTs: threadTs ?? null, agent: wanted, sessionId: session.sessionId });
      messages = [...messages, { ts: String(Date.now() / 1000), text: record, botId: "karant" }];
      bound = { projectId: String(decision.projectId), agent: wanted, sessionId: session.sessionId };
    }
  }
  const post = (payload) => postRecord(slack, { channelId, threadTs }, payload);
  if (!bound?.sessionId) {
    trace({ ...where, step: "revision-handoff", result: "no-session" });
    await post({ text: `No agent session is bound to this thread. ${instruction}` });
    return { status: "no-session" };
  }
  trace({ ...where, step: "revision-handoff", result: "to-session", agent: bound.agent ?? null, session: bound.sessionId });
  // An automatic send-back (CD-034) has no deciding person: it runs as the
  // thread's owner, like the phase watch.
  const actor = actorGiven ?? actorFromDecision(decision, { channelId, threadTs });
  // A re-send by the phase watch is a new run (attempt), so the thread's
  // duplicate check does not skip it.
  const ref = workRef("r", `${String(decision.idempotencyKey ?? decision.headSha ?? "")}${attempt ? `.${attempt}` : ""}`);
  let outcomeStatus = "sent";
  await runPhaseWork({
    slack: { request: slack },
    channelId,
    threadTs,
    ref,
    post,
    work: async (status) => {
      try {
        const outcome = await handleSpecificationInbound({
          projectState: null,
          text: instruction,
          threadMessages: messages,
          actor,
          continueAgent,
          readReply,
          readTail,
          mustSend: true,
        });
        if (outcome.invoked?.sessionId) {
          const client = await clientFor(createClient, decision);
          await commentOnPullRequest(client, Number(decision.pr), renderDelivered({ idempotencyKey: decision.idempotencyKey, agent: outcome.invoked.agent, sessionId: outcome.invoked.sessionId, at: now() }));
        }
        await deliverPhaseOutput({
          reply: outcome.reply,
          question: outcome.question,
          cards: outcome.cards,
          ended: outcome.ended,
          nextIndex: outcome.nextIndex,
          failed: outcome.failed ?? null,
          activity: outcome.activity ?? null,
          actor,
          agent: outcome.invoked?.agent,
          sessionId: outcome.invoked?.sessionId,
          threadTs,
          post,
          readRegister: registerReader(createClient),
          recordNotes: notesRecorder(createClient),
          attachDocument,
          findPreview,
          status,
          threadMessages: messages,
        });
        trace({ ...where, step: "revision-turn", agent: outcome.invoked?.agent ?? null, session: outcome.invoked?.sessionId ?? null, reply: Boolean(outcome.reply), cards: outcome.cards?.length ?? 0, ended: outcome.ended ?? null, failed: Boolean(outcome.failed) });
      } catch (error) {
        outcomeStatus = "failed";
        trace({ ...where, step: "revision-turn", result: "error" });
        console.error(`[revision] ${error instanceof Error ? error.message.slice(0, 200) : "failed"}`);
        await post({ text: "Gate recorded the revision, but could not reach the agent. karant.ai tries again in a few minutes." });
        if (status) await status.update(finalNotice({ state: "failed", ref })).catch(() => undefined);
      }
    },
  });
  return { status: outcomeStatus };
}

// For the phase watch: re-send a thread's recorded revision that never
// reached its agent. Returns null when there is nothing to send.
// documentsFor: ({ channelId, threadTs }) => the draft-document attacher for
// that thread, so a revision sent late still ends in a card with its draft.
export function revisionRedeliverer({ createClient, attachDocument = null, documentsFor = null, findPreview = null, deliver = deliverRecordedRevision }) {
  return async ({ slack, channelId, threadTs, messages, now = Date.now() }) => {
    const client = await clientFor(createClient, threadTarget(messages));
    const decision = await undeliveredRevision(client, messages, { now });
    if (!decision) return null;
    trace({ project: decision.projectId ?? null, thread: threadTs, pr: Number(decision.pr) || null, step: "revision-redeliver" });
    const attach = attachDocument ?? (typeof documentsFor === "function" ? documentsFor({ channelId, threadTs }) : null);
    return deliver({ slack, channelId, threadTs, threadMessages: messages, decision, createClient, attachDocument: attach, findPreview, attempt: String(Math.floor(now / 60000)) });
  };
}
