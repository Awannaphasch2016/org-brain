import { generateText } from "ai";
import { DEFAULT_MODEL } from "../../../../lib/harness-runtime.js";
import { ROUTE_ACTIONS, answerQuestion, answerReply, routeReply, routeTopLevel } from "../../../../lib/top-router.mjs";
import { sendSignInLinks } from "../../../../lib/sign-in-links.mjs";
import { randomUUID } from "node:crypto";
import { isWebChannel, projectOfWebChannel, webChannelOf } from "../../../../lib/web-thread.mjs";
import { webThreadRequest } from "../../../../lib/web-thread-live.mjs";
import { isWebId } from "../../../../lib/people.mjs";
import { defaultSlackAuth, slackChannel } from "eve/channels/slack";
import { specificationConfig } from "../../../../generated/config.js";
import { createSlackGate } from "../../../../lib/slack-gate.js";
import { rememberPhaseSession } from "../../../../lib/gate-chain.mjs";
import { carryRunRecord, deliverAnsweredPhase, readBoundTurn, renderThreadProjectBinding, deliverPhaseOutput, registerReader, notesRecorder, dispatchSpecificationInbound, handleSpecificationInbound, isNewProjectRequest, loadOrchestratorProject, phaseSessionFromThread, routeFor, projectIdFromSlackText, projectIdFromThread } from "../../../../lib/orchestrator.mjs";
import { chapterMessage } from "../../../../lib/chapters.mjs";
import { phaseAnswerFromAction } from "../../../../lib/phase-actor.mjs";
import { continuePhaseSession, phaseTaskMessage, readPhaseReply, startPhaseAgent } from "../../../../lib/phase-hop.mjs";
import { DEBUG_USAGE, parseDebugCommand, startDebugRun } from "../../../../lib/debug-workflow.mjs";
import { decideWithoutDatabase } from "../../../../lib/authority.mjs";
import { accessPolicy, adminCommand, debugSources, decidersFor, orgSettings, projectAccess, projectSetup } from "../../../../lib/access.js";
import { SETUP, approvalsRecord, cancelSetupButton, cancelledLine, connectionProblems, connectionsStepCard, createCard, createFailedCard, inputStepCard, memberCard as teamMemberCard, projectCreatedRecord, projectLine, projectMenuCard, projectNamedLine, renameCard, requestPointer, setupAction, setupRecord, setupState, stepHead, stepRecord, teamCard, teamSummary } from "../../../../lib/project-setup-slack.mjs";
import { memberSteps, setupBlocker, workflowSteps, type TeamView } from "../../../../lib/project-team.mjs";
import { inputTitle, nameFrom, setupProject, startingInput, suggestProjectId, type StartingInput } from "../../../../lib/project-start.mjs";
import { designerSettings, restartAction, restartDesignRun, startDesignRun, stoppedRunNotice } from "../../../../lib/design-runs.mjs";
import { channelRequestTrace, slackRequestTrace } from "../../../../lib/request-trace.mjs";
import { designImportReply, isDesignImportRequest, requestDesignImport } from "../../../../lib/design-import-request.mjs";
import { optionAnswer, optionNeedsText, projectStepRoutine, stepAnswerFor, recordStepAnswer, restartStepRun, startingStepText, startStepRun, STEP_RUNNER, stepAnswerAction, stepRestartAction, stepRunnerSettings, stepTitle, stoppedStepNotice } from "../../../../lib/step-runs.mjs";
import { editInRun, postToRun } from "../../../../lib/step-platform.js";
import { databaseConfigured, platform } from "../../../../lib/platform-db.mjs";
import { recordPersonAct } from "../../../../lib/acted-for.mjs";
import { INTERACTION, pressFields, recordInteraction } from "../../../../lib/interaction-log.mjs";
import { MENU, NOTHING_TO_START, SETTINGS, addPersonCard, checkingCard, connectionsCard, definitionCard, definitionWords, definitionsCard, memberCard, membersCard, menuCard, notYours, removeConfirmCard, settingsAction, settingsCard, settingsRecord, settingsState } from "../../../../lib/org-settings-slack.mjs";
import { jobRoleTitle } from "../../../../lib/job-roles.mjs";
import { ACCESS, RULES_GONE, RULES_RETIRED, accessAction, accessCard, accessRecord, addMemberCard, approverState, approversCard, cardProject, isAccessCommand, isRulesCommand, phaseCard, removeMemberCard } from "../../../../lib/project-access-slack.mjs";
import { approvalPlanFor } from "../../../../lib/approval-plan.mjs";
import { gateCardTarget } from "../../../../lib/gate-card-target.mjs";
import { withApprovers } from "../../../../lib/slack-gate.mjs";
import { definitionsFor, isDefinitionOffered, namedDefinition, proposeDefinition, requestFrom, setupRequestFrom } from "../../../../lib/onboarding.mjs";
import { helpFacts, isHelpRequest, isProjectRequest, projectHelp, setupHelp, topLevelHelp } from "../../../../lib/help.mjs";
import { choiceCard, chosenRecord, onboardingAction, readMessage, readThread, startedRecord, stepCard } from "../../../../lib/onboarding-slack.mjs";
import { projectIdFrom, startsFromBrief } from "../../../../lib/brief-start.mjs";
import { askedByStep, stepById } from "../../../../lib/phases.mjs";
import { parseAdminCommand, withoutMentions } from "../../../../lib/slack-install.mjs";
import { definitionOf, startsWithDesigner, unassignedText, WORKFLOW_DEFINITIONS } from "../../../../lib/workflows.mjs";
import { sessionScopeGuidance } from "../../../../lib/harness.mjs";
import { runPhaseWork, workRef, type StatusHandle } from "../../../../lib/thread-work.mjs";
import { RUN_CHECK, RUN_RETRY, adoptRunStatus, pendingResume, postRecord, reviseRecord, tellOnePerson, notMemberNotice, whisper, whisperCard } from "../../../../lib/thread-messages.mjs";
import { checkedWords, watchThread } from "../../../../lib/phase-watch.mjs";
import { slackBotToken, slackCredentials, slackWebApi } from "../../../../lib/slack-token.js";
import { downloadReplyFile, pickReplyFiles, refusedFilesNotice, storeReplyFiles, withReplyFiles } from "../../../../lib/reply-files.mjs";
import { pressedAnswerEntry, recordRun } from "../../../../lib/run-log.mjs";
import { documentAttacher } from "../../../../lib/document-delivery.mjs";
import { previewFinder, vercelClient, vercelConfig, vercelOnApproval, vercelProjectName } from "../../../../lib/vercel-previews.mjs";
import { neonClient, neonConfig, provisionDatabase } from "../../../../lib/neon-projects.mjs";
import { readRepoTextFile } from "../../../../lib/github.mjs";
import { downloadTorFile, pickTorFile } from "../../../../lib/tor-file.mjs";
import { createGateGithubClient, projectHomeFor, projectLocation } from "../../../../lib/github-token.js";
import { deploymentOnApproval } from "../../../../lib/deployment.mjs";
import { trace } from "../../../../lib/trace.mjs";
import { gateLockNotice, waitingCard } from "../../../../lib/gate-lock.mjs";
import { cardRegistry } from "../../../../lib/gate-cards.mjs";
import { limitThread, readThread as readWholeThreadWithin, readWholeThread, threadMessage, type ThreadMessage } from "../../../../lib/thread-reader.mjs";
import { answeredCard, decisionLine, decisionLogFromMessages, decisionLogRecord, decisionRecord, logDecision, threadDecisionContext, type DecisionRecord } from "../../../../lib/decision-log.mjs";

export { postSrsGateCard } from "../../../../lib/srs-gate.mjs";

const THREAD_GUIDANCE =
  "You are continuing an existing specification thread. The message does not mention you. " +
  "Reply only when it continues the specification work. Otherwise call no_reply.";

function allowUser(userId: string | undefined) {
  const allow = specificationConfig.allowedUserIds;
  return allow.length > 0 && Boolean(userId && allow.includes(userId));
}

function allowChannel(channelId: string | undefined) {
  const allow = specificationConfig.allowedChannelIds;
  return allow.length > 0 && Boolean(channelId && allow.includes(channelId));
}

// Owner, 2026-12-08 (#379): who may continue a project setup.
const SETUP_REFUSED = "Only a member whose role includes starting a project can continue this setup. Ask an organization admin for that role. Nothing was changed.";

// CD-039: who may act. With the platform's permission check, the place's
// organisation, the person's membership and roles decide. Without it (no
// database connected) the earlier allow-lists apply: one user, one channel.
const policy = accessPolicy();

async function mayAct(where: { teamId?: string | null; channelId?: string; userId?: string }, action: string, projectId: string | null = null) {
  if (!policy) return { allowed: allowUser(where.userId) && allowChannel(where.channelId), reason: null as string | null, organization: null as string | null };
  const decided = await policy({ teamId: where.teamId ?? null, channelId: where.channelId ?? null, userId: where.userId ?? null, action, projectId });
  const organization = (decided as { org?: { name?: string } | null }).org?.name ?? null;
  return { allowed: decided.allowed === true, reason: decided.reason ?? null, organization };
}

// PR-7: a gate's document as a PDF in the thread, made from the commit being
// decided. Slack's upload calls are form-encoded (slackWebApi).
const documentsIn = ({ teamId = null, channelId, threadTs }: { teamId?: string | null; channelId: string; threadTs: string | null }) =>
  documentAttacher({ createClient: createGateGithubClient, slack: slackWebApi(fetch, teamId), channelId, threadTs });

// CD-031: every human decision goes to the project's decision log (a GitHub
// issue). Logging never stops the work; a failure is traced.
// knownIssue: the log issue the thread remembers; a newly created log issue
// is remembered by posting its quiet record in the thread.
async function logInBackground(record: DecisionRecord, knownIssue: number | null = null, remember: ((payload: { text: string; blocks?: readonly Record<string, unknown>[] }) => Promise<unknown>) | null = null) {
  if (!record.projectId) {
    trace({ thread: null, step: "decision-log", result: "no-project", source: record.source });
    return;
  }
  try {
    const logged = await logDecision(await createGateGithubClient(record.projectId), record, { knownIssue });
    if (logged?.created && remember) await remember(decisionLogRecord(record.projectId, logged.issue));
    trace({ project: record.projectId, step: "decision-log", result: "logged", source: record.source, issue: logged?.issue ?? null });
  } catch {
    trace({ project: record.projectId, step: "decision-log", result: "failed", source: record.source });
  }
}

// PR-8: Vercel previews and production, only when the platform has a Vercel
// token (FACTORY_VERCEL_TOKEN).
const vercelSettings = vercelConfig();
const neonSettings = neonConfig();
const vercel = vercelSettings ? vercelClient(vercelSettings) : null;
const findPreview = vercel ? previewFinder({ vercel }) : null;
// Where each project runs is said in its thread for every project, whatever
// its host (lib/deployment.mjs). Vercel is the one host the platform deploys
// to itself, and only when it has a Vercel token (FACTORY_VERCEL_TOKEN).
const vercelHost = vercel
  ? vercelOnApproval({
      vercel,
      createClient: createGateGithubClient,
      readText: readRepoTextFile,
      // CD-036: the Vercel project follows the project to its own repository.
      locate: projectLocation,
      // A Neon project per karant.ai project, when the platform has a Neon
      // organisation key (FACTORY_NEON_API_KEY, FACTORY_NEON_ORG_ID).
      database: neonSettings
        ? (projectId: string) => (setVariables: (variables: Record<string, unknown>[]) => Promise<unknown>) =>
            provisionDatabase(neonClient({ apiKey: neonSettings.apiKey }), { name: vercelProjectName(projectId), orgId: neonSettings.orgId, region: neonSettings.region, setVariables })
        : null,
    })
  : null;
const onApproved = deploymentOnApproval({
  createClient: createGateGithubClient,
  readText: readRepoTextFile,
  hosts: vercelHost ? { vercel: vercelHost } : {},
  // CD-033: karant.ai creates a project's database only when its
  // architecture chose Neon and the platform has a Neon key.
  neonConnected: Boolean(neonSettings),
});

// Also used by the web channel (org-brain-ui #38): a decision on Org Brain UI
// is followed in the project's Slack thread like a click there.
export const gate = createSlackGate({
  agent: "specification",
  policy,
  deciders: decidersFor(),
  allowedUserIds: specificationConfig.allowedUserIds,
  allowedChannelIds: specificationConfig.allowedChannelIds,
  createClient: createGateGithubClient,
  documents: documentsIn,
  onApproved,
  findPreview,
  logDecisions: true,
});

// Where and for whom a piece of work is started: from a message, or from a
// click on an onboarding card (CD-043).
type Post = (payload: { text: string; blocks?: readonly Record<string, unknown>[]; threadTs?: string | null }) => Promise<unknown>;
type Launch = {
  slack: { request: (method: string, body: Record<string, unknown>) => Promise<unknown> };
  teamId: string | null | undefined;
  channelId: string;
  threadTs: string;
  ref: string;
  post: Post;
  actor: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null };
  threadMessages?: readonly Record<string, unknown>[] | null;
};

function deliveryFor(at: Launch) {
  return {
    actor: at.actor,
    threadTs: at.threadTs,
    post: at.post,
    readRegister: registerReader(createGateGithubClient),
    recordNotes: notesRecorder(createGateGithubClient),
    attachDocument: documentsIn({ teamId: at.teamId, channelId: at.channelId, threadTs: at.threadTs }),
    findPreview,
    threadMessages: at.threadMessages ?? null,
  };
}

// CD-037: a debug run, from its command or from the Debug onboarding.
async function launchDebug(at: Launch, run: { source: string; phases: readonly string[] }) {
  return runPhaseWork({
    slack: at.slack,
    channelId: at.channelId,
    threadTs: at.threadTs,
    ref: at.ref,
    post: at.post,
    ack: null,
    work: async (status) => {
      let started;
      try {
        const origin = await createGateGithubClient(null);
        started = await startDebugRun({
          origin,
          // CD-041: the debug project belongs to this place's organisation.
          home: await projectHomeFor(origin, { teamId: at.teamId, channelId: at.channelId, userId: "userId" in at.actor ? at.actor.userId : `web:${at.actor.orgId}:${at.actor.webUserId}`, definition: "debug" }),
          source: run.source,
          phases: run.phases,
          actor: at.actor,
          threadTs: at.threadTs,
          startAgent: startPhaseAgent,
          taskMessage: phaseTaskMessage,
          // Hosting and database, as after an ISO project's plan approval.
          afterSeed: (seeded: { projectId: string; repo: string; branch: string }) => onApproved({ decision: { stage: "planning", projectId: seeded.projectId, repo: seeded.repo }, mergeCommit: seeded.branch }),
        });
      } catch (error) {
        await at.post({ text: `The debug run was not started: ${error instanceof Error ? error.message : "failed"}. ${DEBUG_USAGE}` });
        return;
      }
      for (const notice of started.notices) await at.post(notice);
      const binding = started.invoked?.sessionId ? renderThreadProjectBinding({ projectId: started.run.projectId, threadTs: at.threadTs, agent: started.agent, sessionId: started.invoked.sessionId }) : null;
      // Issue #404: the run's record is on its status before the first read,
      // so the watch can take the run over if this read never finishes.
      await carryRunRecord(status, binding, { agent: started.agent }).catch(() => false);
      const turn = await readBoundTurn(readPhaseReply, started.invoked);
      await deliverPhaseOutput({
        binding,
        reply: turn.reply,
        question: turn.question,
        cards: turn.cards,
        ended: turn.ended,
        nextIndex: turn.nextIndex,
        failed: turn.failed ?? null,
        activity: turn.activity ?? null,
        ...teamOf(turn),
        status,
        agent: started.agent,
        sessionId: started.invoked?.sessionId,
        ...deliveryFor(at),
      });
    },
  });
}

// Owner, 2026-12-08 (plan #347) and 2026-12-09: a UI/UX v1 project's design
// is drawn by the designer, a Claude Code routine with the Figma connector.
// It starts as soon as Setup has made the project. A start that fails is
// said in the thread, with Start again when a run was recorded.
// W3-3 (lib/request-trace.mjs): a first run carries the id of the message that
// started it: at.ts, else the thread's own (the setup's message). A web
// thread's message is an Org Brain UI request.
const startedHere = (at: { teamId?: string | null; channelId: string; threadTs: string; ts?: string | null }) => (isWebChannel(at.channelId)
  ? channelRequestTrace("web", `${at.channelId}-${at.ts || at.threadTs}`)
  : slackRequestTrace({ teamId: at.teamId ?? "", channelId: at.channelId, ts: at.ts || at.threadTs }));

async function startDesigner(at: { teamId?: string | null; channelId: string; threadTs: string; userId: string; post: Post; ts?: string | null }, projectId: string) {
  try {
    const store = await platform();
    const run = await startDesignRun({ store, settings: designerSettings(), projectKey: projectId, threadTs: at.threadTs, channelId: at.channelId, workspaceId: at.teamId ?? "", startedBy: at.userId, requestTraceId: startedHere(at) });
    trace({ thread: at.threadTs, project: projectId, step: "design-run", result: "started", run: run.id });
    const sent = (await at.post({ text: "UI/UX design: starting the designer, which draws the screens in Figma from the brief. This message shows how it goes; the approval card is posted in this thread when the design is ready, usually within 15 minutes." })) as { ts?: string } | null;
    // Plan #347: this message is the run's status, edited as the designer works.
    if (sent?.ts) await store.setDesignStatus(run.id, { ts: sent.ts });
  } catch (error) {
    // The failed run can be started again from here once its cause is fixed.
    const failed = await platform().then((store) => store.latestDesignRun(projectId)).catch(() => null);
    const reason = error instanceof Error ? error.message : "it failed";
    if (failed?.status === "failed") await at.post(stoppedRunNotice(failed, reason, { started: false }));
    else await at.post({ text: `UI/UX design did not start: ${reason}. The project exists; nothing else changed.` });
  }
}

// Owner, 2026-12-10: an ISO step whose harness sets execution
// "claude-harness" with the step-runner routine is done by the Karant step
// runner, a Claude Code routine, never by its Eve agent
// (docs/agent-architecture/iso-step-runner.md).
async function onStepRunner(stage: string | null | undefined, projectId: string, workflow: string | null) {
  if (!stage) return false;
  const store = databaseConfigured() ? await platform().catch(() => null) : null;
  return (await projectStepRoutine({ store, stage, projectKey: projectId, workflow })) === STEP_RUNNER;
}

// Starts a step on the step runner. A start that fails is said in the
// thread, with Start the step again when a run was recorded.
async function startStepRunner(at: { teamId?: string | null; channelId: string; threadTs: string; userId: string; post: Post; ts?: string | null }, step: { projectId: string; stage: string; workflow: string | null }) {
  const title = stepTitle(step.stage);
  try {
    const store = await platform();
    const run = await startStepRun({ store, settings: stepRunnerSettings(), projectKey: step.projectId, stage: step.stage, workflow: step.workflow ?? "", kind: "first", threadTs: at.threadTs, channelId: at.channelId, workspaceId: at.teamId ?? "", startedBy: at.userId, requestTraceId: startedHere(at) });
    trace({ thread: at.threadTs, project: step.projectId, step: "step-run", stage: step.stage, result: "started", run: run.id });
    const text = startingStepText(step.stage);
    const sent = (await at.post({ text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] })) as { ts?: string } | null;
    // This message is the run's status, edited as the step runner works.
    if (sent?.ts) await store.setStepStatus(run.id, { ts: sent.ts, text });
  } catch (error) {
    const failed = await platform().then((store) => store.latestStepRun(step.projectId, step.stage)).catch(() => null);
    const reason = error instanceof Error ? error.message : "it failed";
    trace({ thread: at.threadTs, project: step.projectId, step: "step-run", stage: step.stage, result: "not-started", reason: reason.slice(0, 120) });
    if (failed?.status === "failed") await at.post(stoppedStepNotice(failed, reason, { started: false }));
    else await at.post({ text: `${title} did not start: ${reason}. The project exists; nothing else changed. Once the cause is fixed, write \`@karant.ai start\` in this thread to start the step.` });
  }
}

// Owner, 2026-12-06 (plan #347): Setup made the project, and nobody approves
// that. The workflow's first step starts at once: its agent is started on
// the project, as the gate chain starts the next step after an approval.
// The team a first read saw and what it said (lib/run-team.mjs), for the
// run's status: without it a helper that starts in the first minutes is
// never shown, because the watch reads on from where this read stopped.
function teamOf(turn: unknown) {
  const seen = (turn ?? {}) as { team?: readonly { name: string; state: string }[] | null; recent?: readonly string[] | null; notes?: Record<string, any> | null };
  return { team: seen.team ?? null, recent: seen.recent ?? null, notes: seen.notes ?? null };
}

async function startFirstStep(at: Launch, made: { projectId: string; first: string | null; workflow: string }) {
  const first = stepById(made.first ?? "");
  if (!first?.agent) return;
  // The first step opens with its chapter too, as every later step does when
  // a gate approval starts it (owner's walkthrough, 2026-12-14).
  const chapter = chapterMessage(first.id, { workflow: made.workflow });
  if (chapter) await Promise.resolve(at.post(chapter)).catch(() => undefined);
  if (await onStepRunner(first.id, made.projectId, made.workflow)) {
    // A project made on the web has a web actor: it is recorded by its web id.
    await startStepRunner({ teamId: at.teamId, channelId: at.channelId, threadTs: at.threadTs, userId: "userId" in at.actor ? at.actor.userId : `web:${at.actor.orgId}:${at.actor.webUserId}`, post: at.post }, { projectId: made.projectId, stage: first.id, workflow: made.workflow });
    return;
  }
  const agent = first.agent;
  return runPhaseWork({
    slack: at.slack,
    channelId: at.channelId,
    threadTs: at.threadTs,
    ref: at.ref,
    post: at.post,
    ack: null,
    work: async (status) => {
      let invoked;
      try {
        invoked = await startPhaseAgent({ agent, message: phaseTaskMessage({ agent, projectId: made.projectId, threadTs: at.threadTs, workflow: made.workflow }), actor: at.actor });
      } catch (error) {
        // The project exists; a reply in its thread starts the step.
        await at.post({ text: `The project was created, but its first step (${first.title}) did not start: ${error instanceof Error ? error.message : "it failed"}. Mention the app in this thread to start it.` });
        return;
      }
      const binding = invoked?.sessionId ? renderThreadProjectBinding({ projectId: made.projectId, threadTs: at.threadTs, agent, sessionId: invoked.sessionId }) : null;
      // Issue #404 (live 2026-12-10, salon-booking-v2b): the run's record is
      // on its status before the first read, so the watch can take the run
      // over if this read never finishes.
      await carryRunRecord(status, binding, { agent }).catch(() => false);
      const turn = await readBoundTurn(readPhaseReply, invoked);
      await deliverPhaseOutput({
        binding,
        reply: turn.reply,
        question: turn.question,
        cards: turn.cards,
        ended: turn.ended,
        nextIndex: turn.nextIndex,
        failed: turn.failed ?? null,
        activity: turn.activity ?? null,
        ...teamOf(turn),
        status,
        agent,
        sessionId: invoked?.sessionId,
        ...deliveryFor(at),
      });
    },
  });
}

// CD-043: a click on an onboarding card. The person must be allowed to
// start a project here; Debug needs an organisation admin.
async function handleOnboarding(step: NonNullable<ReturnType<typeof onboardingAction>>, action: { messageTs?: string; user: { id: string } }, ctx: { slack: { request: (method: string, body: Record<string, unknown>) => Promise<unknown>; teamId?: string | null; channelId: string; threadTs?: string | null } }) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const where = { teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: action.user.id };
  const threadTs = ctx.slack.threadTs ?? action.messageTs ?? "";
  const card = action.messageTs;
  const tell = (text: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs }, action.user.id, text).catch(() => undefined);
  const post: Post = (payload) => postRecord(request, { channelId: ctx.slack.channelId, threadTs }, payload);
  if (!card) return;
  const mayCreate = await mayAct(where, "project.create");
  if (!mayCreate.allowed) return void (await tell(`I can't act on that: ${mayCreate.reason ?? "you don't have permission here"}.`));
  const admin = policy ? (await mayAct(where, "debug.start")).allowed : decideWithoutDatabase(action.user.id, "debug.start").allowed;
  const place = { teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId };
  trace({ thread: threadTs, step: "onboarding", kind: step.kind });

  // Plan #347: a project that is set up in this thread, step by step.
  // Owner, 2026-12-08 (#379): anyone whose role allows starting a project
  // may continue it (checked above), not only the person who started it.
  const guided = policy ? await projectSetup.view(place, threadTs).catch(() => null) : null;
  const inSetup = guided?.setup?.status === "open" ? guided : null;
  if (step.kind === "pick") {
    await reviseRecord(request, { channelId: ctx.slack.channelId }, card, choiceCard({ chosen: step.definition, reason: null, admin, head: inSetup ? stepHead(2, "Workflow") : null, asker: inSetup ? action.user.id : null, cancel: inSetup ? cancelSetupButton({ asker: action.user.id, key: threadTs }) : null }));
    return;
  }
  if (step.kind === "continue") {
    if (!step.definition || !isDefinitionOffered(step.definition, { admin })) return void (await tell("Choose a workflow first, then press Continue."));
    // The ISO and the UI/UX workflow go on with the setup's own steps: the
    // starting input, the team, and Create project.
    const about = inSetup && step.definition !== "prototype" ? startingInput(step.definition) : null;
    if (inSetup && about) {
      const steps = workflowSteps(step.definition).length;
      await projectSetup.update(inSetup.setup!.id, { workflow: step.definition, step: "input" });
      await reviseRecord(request, { channelId: ctx.slack.channelId }, card, stepRecord(2, `Workflow: *${WORKFLOW_DEFINITIONS[step.definition].title}*, chosen by <@${action.user.id}>. ${steps ? `It has ${steps} approval step${steps === 1 ? "" : "s"}.` : "It has no approval step yet."}`));
      // What the person already sent in this thread counts (a request that came with its terms of reference).
      const found = await inputOf(ctx, inSetup, threadTs, about);
      const posted = (await post(inputStepCard({ asker: action.user.id, key: threadTs, input: about, received: found.received }))) as { ts?: string } | null;
      if (posted?.ts) await projectSetup.update(inSetup.setup!.id, { cardTs: posted.ts });
      await reviseRecord(request, { channelId: ctx.slack.channelId }, threadTs, projectLine({ starter: action.user.id, step: 3, what: about.label })).catch(() => undefined);
      return;
    }
    // Prototype and Debug keep their own card (they are not part of this change).
    if (inSetup) await projectSetup.update(inSetup.setup!.id, { workflow: step.definition, step: "own-card" });
    await reviseRecord(request, { channelId: ctx.slack.channelId }, card, chosenRecord({ definition: step.definition, userId: action.user.id }));
    await post(stepCard({ definition: step.definition, sources: step.definition === "debug" ? await debugSources(place) : [] }));
    return;
  }
  if (step.kind === "source") {
    if (!admin) return void (await tell("Only an organisation admin can start a debug run."));
    await reviseRecord(request, { channelId: ctx.slack.channelId }, card, stepCard({ definition: "debug", sources: await debugSources(place), source: step.source }));
    return;
  }

  // Start. Everything is checked before the card is replaced, so a refusal
  // leaves it in place to try again.
  if (!isDefinitionOffered(step.definition, { admin })) return void (await tell("Only an organisation admin can start a debug run."));
  if (step.definition === "debug") {
    const at: Launch = { slack: ctx.slack, teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs, ref: workRef("o", card), post, actor: { userId: action.user.id, teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs } };
    if (!step.source) return void (await tell("Choose the project to copy first, then press Start."));
    await reviseRecord(request, { channelId: ctx.slack.channelId }, card, startedRecord({ definition: "debug", userId: action.user.id, source: step.source }));
    await launchDebug(at, { source: step.source, phases: ["implementation"] });
    return;
  }
  // An ISO card from before Setup was one step for every workflow: its
  // Start leads into that Setup, in this thread.
  if (step.definition === "iso") {
    if (!policy) return void (await tell("A project needs the platform's database, which is not connected. Nothing was created."));
    try {
      const opened = await projectSetup.open({ ...place, userId: action.user.id }, threadTs);
      if (opened?.setup) await projectSetup.update(opened.setup.id, { workflow: "iso" });
      await reviseRecord(request, { channelId: ctx.slack.channelId }, card, chosenRecord({ definition: "iso", userId: action.user.id }));
      await checkSetupConnections(ctx, { asker: action.user.id, threadTs, cardTs: null });
    } catch (error) {
      await tell(`The setup could not be started: ${error instanceof Error ? error.message : "it failed"}. Nothing was created.`);
    }
    return;
  }
  // Owner, 2026-12-06: the UI/UX and Prototype workflows start from a brief.
  // The same Setup makes the project: its repository, with the brief saved
  // in it, unchanged. No agent is started: how the workflow goes on from the
  // brief is not decided yet.
  const about = startingInput(step.definition);
  if (startsFromBrief(step.definition) && about) {
    const asked = requestFrom(await readThread(request, { channelId: ctx.slack.channelId, threadTs }));
    const picked = pickTorFile(asked.files);
    if (picked.status === "refused") return void (await tell(picked.reason.replace(/\bTOR\b/g, "brief")));
    if (picked.status === "none" && !asked.text) return void (await tell("Add the brief in this thread first, as text or as a .md or .txt file, then press Start."));
    let text = asked.text;
    let source = "Slack message";
    let ref = `msg:${ctx.slack.channelId}:${threadTs}`;
    if (picked.status === "file") {
      const downloaded = await downloadTorFile({ file: picked.file, token: await slackBotToken(ctx.slack.teamId ?? undefined) });
      if (!downloaded.ok) return void (await tell(`${downloaded.reason.replace(/\bTOR\b/g, "brief")} Paste the brief as text in this thread instead, then press Start.`));
      // The file is the brief; what was typed beside it is kept above it.
      text = asked.text ? `${asked.text}\n\n${downloaded.text}` : downloaded.text;
      source = String(picked.file.name ?? "a Slack file");
      ref = `file:${downloaded.fileId}`;
    }
    try {
      // The platform's own repository, named as "no project yet": the new
      // project's repository is made by its home, in its organisation's GitHub organisation.
      const origin = await createGateGithubClient(null);
      const home = await projectHomeFor(origin, { teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: action.user.id, definition: step.definition });
      if (!home) throw new Error("a project needs the platform's database, which is not connected");
      const title = inputTitle(text) || "Project";
      // A taken name gets a number added, so the same brief can be started again.
      const name = await suggestProjectId({ origin, home, wanted: projectIdFrom(title) });
      const done = await setupProject({ origin, home, definition: step.definition, projectId: name.projectId, title, input: { text, source, ref }, by: `slack:${ctx.slack.teamId ?? ""}:${action.user.id}` });
      await reviseRecord(request, { channelId: ctx.slack.channelId }, card, startedRecord({ definition: step.definition, userId: action.user.id }));
      const workflow = WORKFLOW_DEFINITIONS[step.definition].title;
      // Its first step starts only when it reads the brief (lib/workflows.mjs
      // briefFirst); UI/UX v1 starts the designer instead; otherwise no agent
      // is started (lib/orchestrator.mjs routeFor).
      const designFirst = startsWithDesigner(step.definition);
      const firstStep = !designFirst && WORKFLOW_DEFINITIONS[step.definition].briefFirst === true ? stepById(done.first ?? "") : null;
      const first = firstStep?.agent ? firstStep : null;
      await post(projectCreatedRecord({ projectId: done.projectId, title: done.title, workflow, repo: done.repo, url: done.url, userId: action.user.id, input: done.input, first: first?.title ?? (designFirst ? "UI/UX design" : null), binding: renderThreadProjectBinding({ projectId: done.projectId, threadTs, agent: null, sessionId: null }) }));
      // A project started from the menu gets its name on its message in the channel.
      if (inSetup) {
        await projectSetup.update(inSetup.setup!.id, { status: "done" });
        await reviseRecord(request, { channelId: ctx.slack.channelId }, threadTs, projectNamedLine({ starter: action.user.id, projectId: done.projectId, workflow })).catch(() => undefined);
      }
      if (designFirst) await startDesigner({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs, userId: action.user.id, post }, done.projectId);
      if (first) {
        await startFirstStep(
          { slack: ctx.slack, teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs, ref: workRef("s", card), post, actor: { userId: action.user.id, teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs } },
          { projectId: done.projectId, first: first.id, workflow: step.definition },
        );
      }
    } catch (error) {
      await tell(`The project was not started: ${error instanceof Error ? error.message : "it failed"}. Nothing else was changed. Press Start to try again.`);
    }
    return;
  }
  // A definition with no Start yet never gets here (lib/onboarding-slack.mjs).
  await tell("That workflow cannot be started yet. Nothing was created.");
}

// Plan #347, setup step 1: the connections a project needs are checked
// before anything is asked. When they all work the setup goes on by itself.
// cardTs: the message to rewrite, or null to post a new one in the thread.
// reason: why a workflow is proposed, for a setup that began with a request.
async function checkSetupConnections(ctx: CardContext, at: { asker: string; threadTs: string; cardTs: string | null; reason?: string | null }) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const where = { teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userId: at.asker };
  const view = await projectSetup.view(where, at.threadTs);
  if (!view?.setup) return;
  const checking = checkingCard({ organization: view.organization, what: "the connections this project needs" });
  let card = at.cardTs;
  if (card) await reviseRecord(request, { channelId: ctx.slack.channelId }, card, checking);
  else card = ((await postRecord(request, { channelId: ctx.slack.channelId, threadTs: at.threadTs }, checking)) as { ts?: string } | null)?.ts ?? null;
  if (!card) return;
  const checked = await orgSettings.connections(where);
  // Slack, GitHub and the knowledge base must all work (owner, 2026-12-06).
  const { blocked } = connectionProblems(checked.lines);
  if (blocked.length > 0) {
    await reviseRecord(request, { channelId: ctx.slack.channelId }, card, connectionsStepCard({ asker: at.asker, key: at.threadTs, organization: view.organization, lines: checked.lines }));
    await reviseRecord(request, { channelId: ctx.slack.channelId }, at.threadTs, projectLine({ starter: at.asker, step: 1, what: `connections: ${blocked.map((line) => line.label).join(", ")} ${blocked.length === 1 ? "needs" : "need"} attention` })).catch(() => undefined);
    return;
  }
  await reviseRecord(request, { channelId: ctx.slack.channelId }, card, stepRecord(1, `Connections: ${checked.lines.map((line) => line.label).join(", ")} all work. Checked by <@${at.asker}>.`));
  await beginWorkflowStep(ctx, { asker: at.asker, threadTs: at.threadTs, setupId: view.setup.id, proposed: view.setup.workflow ?? null, reason: at.reason ?? null });
}

// Setup step 2: the workflow card, in the thread. proposed: the workflow the
// request named or pointed to; without one the ISO workflow is selected.
async function beginWorkflowStep(ctx: CardContext, at: { asker: string; threadTs: string; setupId: string; proposed?: string | null; reason?: string | null }) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const where = { teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userId: at.asker };
  await projectSetup.update(at.setupId, { step: "workflow" });
  const admin = (await mayAct(where, "debug.start")).allowed;
  const proposed = at.proposed && isDefinitionOffered(at.proposed, { admin }) ? at.proposed : "iso";
  await postRecord(request, { channelId: ctx.slack.channelId, threadTs: at.threadTs }, choiceCard({ chosen: proposed, reason: proposed === at.proposed ? at.reason ?? null : null, admin, head: stepHead(2, "Workflow"), asker: at.asker, cancel: cancelSetupButton({ asker: at.asker, key: at.threadTs }) }));
  await reviseRecord(request, { channelId: ctx.slack.channelId }, at.threadTs, projectLine({ starter: at.asker, step: 2, what: "workflow" })).catch(() => undefined);
}

// What the person who started a setup has sent as its starting input (the
// terms of reference, or a brief), as the step's card shows it.
async function inputOf(ctx: CardContext, view: { starter: string | null; setup?: { tor_after: string; request_ts?: string } }, threadTs: string, about: StartingInput) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  // A project started by a message in the channel: that message counts as
  // the first thing its starter sent, though it is not part of this thread.
  const asked = view.setup?.request_ts ? await readMessage(request, { channelId: ctx.slack.channelId, ts: view.setup.request_ts }) : null;
  const thread = await readThread(request, { channelId: ctx.slack.channelId, threadTs });
  // The starter's messages count, and those of anyone else whose role allows
  // starting a project (#379), so a teammate who continues can post it.
  const others = [...new Set(thread.filter((entry) => entry && entry.isBot !== true && entry.user && entry.user !== view.starter).map((entry) => String(entry.user)))];
  const allowed = [];
  for (const userId of others) if ((await mayAct({ teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userId }, "project.create")).allowed) allowed.push(userId);
  const sent = setupRequestFrom(asked ? [asked, ...thread] : thread, { user: [view.starter, ...allowed].filter(Boolean), after: view.setup?.tor_after ?? "" });
  const picked = pickTorFile(sent.files);
  const flat = sent.text.replace(/\s+/g, " ");
  const received = {
    file: picked.status === "file" ? String(picked.file.name ?? "a file") : null,
    messages: sent.count,
    preview: flat ? `${flat.slice(0, 60)}${flat.length > 60 ? "…" : ""}` : null,
    problem: picked.status === "refused" ? worded(picked.reason, about) : null,
    fromRequest: Boolean(asked && sent.firstTs === asked.ts),
  };
  return { sent, picked, received };
}

// The file helpers speak of a TOR; a brief is named as one.
const worded = (text: string, about: StartingInput) => (about.kind === "brief" ? text.replace(/\bTOR\b/g, "brief") : text);

// The starting input itself, as Setup saves it. A file is downloaded here.
// The terms of reference are the file alone, so its text matches the file;
// a brief keeps what was typed beside its file above the file's text.
async function loadInput(ctx: CardContext, view: { starter: string | null; setup?: { tor_after: string; request_ts?: string } }, threadTs: string, about: StartingInput): Promise<{ ok: true; text: string; source: string; ref: string; mediaType: string } | { ok: false; reason: string }> {
  const found = await inputOf(ctx, view, threadTs, about);
  if (found.picked.status === "refused") return { ok: false, reason: worded(found.picked.reason, about) };
  if (found.picked.status === "file") {
    const downloaded = await downloadTorFile({ file: found.picked.file, token: await slackBotToken(ctx.slack.teamId ?? undefined) });
    if (!downloaded.ok) return { ok: false, reason: `${worded(downloaded.reason, about)} Paste the ${about.label} as text in this thread instead, or attach the file again.` };
    const text = about.kind === "brief" && found.sent.text ? `${found.sent.text}\n\n${downloaded.text}` : downloaded.text;
    return { ok: true, text, source: String(found.picked.file.name ?? "a Slack file"), ref: `file:${downloaded.fileId}`, mediaType: String(downloaded.mediaType ?? "text/markdown") };
  }
  if (!found.sent.text) return { ok: false, reason: `Reply in this thread with the ${about.label} first, as a .md or .txt file or as text.` };
  return { ok: true, text: found.sent.text, source: "Slack message", ref: `msg:${ctx.slack.channelId}:${found.sent.firstTs ?? threadTs}`, mediaType: "text/markdown" };
}

// Setup step 5: what Create project will do. The name is the one the person
// typed, or else the one read from the starting input's title; a taken name
// gets a number added (owner, 2026-12-06). named: a name to check instead.
async function createPlan(ctx: CardContext, view: TeamView, me: string, named: string | null = null) {
  const definition = view.workflow ?? "";
  const about = startingInput(definition);
  if (!about || !view.setup) throw new Error("choose a workflow first");
  const origin = await createGateGithubClient(null);
  const home = await projectHomeFor(origin, { teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: me, definition });
  if (!home) throw new Error("a project needs the platform's database, which is not connected");
  const suggested = await suggestProjectId({ origin, home, wanted: named || view.setup.project_name || projectIdFrom(view.setup.project_title || "project") });
  return {
    name: suggested.projectId,
    wanted: suggested.wanted,
    taken: suggested.taken,
    title: view.setup.project_title || null,
    owner: String(home.github?.account ?? "") || null,
    workflow: WORKFLOW_DEFINITIONS[definition].title,
    input: about,
    first: workflowSteps(definition)[0]?.title ?? null,
  };
}

// Create project: the Setup step itself (lib/project-start.mjs). It makes
// the repository, saves the starting input, and the project takes its team
// over (lib/project-registration.mjs). That ends Setup: the workflow's first
// step starts at once. A creation that did not finish leaves a card to try
// again under the same name; every part finds what the earlier try did.
// at.input: the starting input given on the web (org-brain-ui #40), in place
// of the thread's messages; at.card: "" when the setup has no Slack card.
type GivenInput = { ok: true; text: string; source: string; ref: string; mediaType: string };
// W1-3 (owner, 19 Dec 2026): a person's own press of a controlled action
// (lib/control-records.mjs) writes its acted-for record before it takes
// effect (lib/acted-for.mjs). Without the platform's database there is
// nothing to write and the press goes ahead. If the record cannot be written,
// the press does nothing and the person is told (ACTED_FOR_TOLD).
const ACTED_FOR_TOLD = "Nothing was done: the record of who acted could not be saved. Try again in a minute.";
async function actedForPress(input: Parameters<typeof recordPersonAct>[1]): Promise<boolean> {
  if (!databaseConfigured()) return true;
  try {
    await recordPersonAct(await platform(), input);
    return true;
  } catch (error) {
    console.error(`[acted-for] ${input.action} not written: ${error instanceof Error ? error.message : "failed"}`);
    return false;
  }
}

// actedFor: false when the caller wrote the acted-for record of the Create
// press itself (the web's setup, a delegate agent's setup).
async function createFromSetup(ctx: CardContext, view: TeamView, at: { me: string; key: string; card: string; name: string; again: boolean; input?: GivenInput | null; actedFor?: boolean }) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const definition = view.workflow ?? "";
  const about = startingInput(definition);
  if (!about || !view.setup) return;
  if (at.actedFor !== false && !(await actedForPress({ action: "project.create", channel: "slack", teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userRef: at.me, subject: { thread: `${ctx.slack.channelId}/${at.key}`, name: at.name, workflow: definition } }))) {
    return void (await whisper(request, { channelId: ctx.slack.channelId, threadTs: at.key }, at.me, ACTED_FOR_TOLD).catch(() => undefined));
  }
  const workflow = WORKFLOW_DEFINITIONS[definition].title;
  const post: Post = (payload) => postRecord(request, { channelId: ctx.slack.channelId, threadTs: at.key }, payload);
  const root = (line: { text: string; blocks: Record<string, unknown>[] }) => reviseRecord(request, { channelId: ctx.slack.channelId }, at.key, line).catch(() => undefined);
  // Org brain #449: the person may be an Org Brain user (a web id).
  const by = isWebId(at.me) ? at.me : `slack:${ctx.slack.teamId ?? ""}:${at.me}`;
  // From here the project takes the team over when it is made, and the name
  // is fixed. The setup is moved on in one step, so a second click on the
  // same button (Slack allows it until the card is rewritten) creates nothing.
  const moved = at.again
    ? await projectSetup.move(view.setup.id, { from: "failed", to: "creating" })
    : await projectSetup.move(view.setup.id, { from: "create", to: "creating", status: "creating", projectName: at.name });
  if (!moved) return void (await whisper(request, { channelId: ctx.slack.channelId, threadTs: at.key }, at.me, "This project is already being created. Nothing was started twice.").catch(() => undefined));
  const created = stepRecord(5, `Create the project: \`${at.name}\`, ${at.again ? "tried again" : "created"} by <@${at.me}>${at.input ? " on Org Brain UI" : ""}.`);
  if (at.card) await reviseRecord(request, { channelId: ctx.slack.channelId }, at.card, created);
  else await post(created);
  // The project's message keeps naming who started it, whoever presses Create.
  const starter = view.starter ?? at.me;
  await root(projectLine({ starter, step: 5, what: "the project is being created", waiting: false }));
  let made;
  try {
    const input = at.input ?? (await loadInput(ctx, view, at.key, about));
    if (!input.ok) throw new Error(input.reason);
    const origin = await createGateGithubClient(null);
    const home = await projectHomeFor(origin, { teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: at.me, definition, threadTs: at.key });
    made = await setupProject({ origin, home, definition, projectId: at.name, title: view.setup.project_title || inputTitle(input.text) || at.name, input, by });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "it failed";
    trace({ thread: at.key, step: "setup", result: "create-failed" });
    // Only this card can try again.
    await projectSetup.update(view.setup.id, { step: "failed" });
    await post(createFailedCard(view, { asker: at.me, name: at.name, reason: /[.!?]$/.test(reason) ? reason : `${reason}.` }));
    await root(projectLine({ starter, step: 5, what: "creating the project did not finish" }));
    return;
  }
  // The setup is done once its project exists, so the web, which reads the
  // setup, learns it (org-brain-ui #23). A Slack setup is marked the same way.
  await projectSetup.update(view.setup.id, { status: "done", step: "done" }).catch(() => undefined);
  // Org brain #449: a setup in a web thread kept its thread under the setup's
  // own key; from now on it is the project's thread (lib/web-thread.mjs).
  if (isWebChannel(ctx.slack.channelId) && projectOfWebChannel(ctx.slack.channelId) !== made.projectId) {
    await (await platform()).renameWebThread({ from: projectOfWebChannel(ctx.slack.channelId) as string, to: made.projectId, orgId: view.setup.org_id ?? null });
    ctx = { slack: { ...ctx.slack, channelId: webChannelOf(made.projectId) } };
  }
  // A project that starts from a brief starts its first step only when that
  // step reads the brief (lib/workflows.mjs briefFirst): UI/UX v2's SRS
  // does; Prototype's build does not yet (lib/orchestrator.mjs routeFor).
  // UI/UX v1 starts the designer instead, which no eve agent runs.
  const designFirst = startsWithDesigner(definition);
  const step = designFirst ? null : stepById(made.first ?? "");
  const first = step?.agent && (about.kind !== "brief" || WORKFLOW_DEFINITIONS[definition].briefFirst === true) ? step : null;
  await post(projectCreatedRecord({ projectId: made.projectId, title: made.title, workflow, repo: made.repo, url: made.url, userId: at.me, input: made.input, first: first?.title ?? (designFirst ? "UI/UX design" : null), binding: renderThreadProjectBinding({ projectId: made.projectId, threadTs: at.key, agent: null, sessionId: null }) }));
  await root(projectNamedLine({ starter, projectId: made.projectId, workflow }));
  if (designFirst) {
    await startDesigner({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs: at.key, userId: at.me, post }, made.projectId);
    return;
  }
  await startFirstStep(
    { slack: ctx.slack, teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs: at.key, ref: workRef("s", at.card || at.key), post, actor: actorFor(at.me, { teamId: ctx.slack.teamId ?? null, channelId: ctx.slack.channelId, threadTs: at.key }) },
    { projectId: made.projectId, first: first?.id ?? null, workflow: definition },
  );
}

// Plan #347: a click on a setup card, or on "Project approvals" in the
// thread of a project. Only the person the card was posted for can use it,
// and what they may do is asked again at every click.
async function handleSetup(step: NonNullable<ReturnType<typeof setupAction>>, action: { messageTs?: string; user: { id: string } }, ctx: CardContext, given: { byDelegateAgent?: boolean } = {}) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = action.user.id;
  const where = { teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userId: me };
  const card = action.messageTs;
  const threadTs = ctx.slack.threadTs ?? card ?? "";
  const tell = (text: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs }, me, text).catch(() => undefined);
  const show = (payload: { text: string; blocks: Record<string, unknown>[] }) => reviseRecord(request, { channelId: ctx.slack.channelId }, card ?? "", payload);
  const post = (payload: { text: string; blocks?: Record<string, unknown>[] }) => postRecord(request, { channelId: ctx.slack.channelId, threadTs }, payload);
  if (!policy || !card) return;
  const open = step.fromCard ? setupState(await cardBlocks(ctx, card)) : null;
  const asker = step.asker ?? open?.asker ?? null;
  const mode = (step.fromCard ? open?.mode : step.mode) ?? "setup";
  const key = (step.fromCard ? open?.key : step.key) ?? null;
  if (!asker || !key) return;
  // A project's own cards (Project approvals) answer only who asked; a
  // setup's cards anyone who may start a project (#379, checked below).
  if (mode === "project" && asker !== me) return void (await tell(notYours(asker)));
  trace({ thread: threadTs, step: "setup", kind: step.kind, mode });
  try {
    // --- a project that exists: Project approvals --------------------------------
    if (mode === "project") {
      if (step.kind === SETUP.close) return void (await show(setupRecord(`Closed by <@${me}>. Nothing was changed.`)));
      const may = await mayAct(where, "project.manage_access", key);
      if (!may.allowed) return void (await tell("Only a PM on this project, or an organization admin, can change who approves its steps. Nothing was changed."));
      const view = await projectSetup.team(where, key);
      const names = () => slackNames(ctx, [...view.team, ...view.candidates].map((person) => person.slackId));
      const personOf = (slackId: string | null | undefined) => [...view.team, ...view.candidates].find((person) => person.slackId === slackId) ?? null;
      switch (step.kind) {
        case SETUP.approvals:
        case SETUP.team:
          return void (await show(teamCard(view, { asker, names: await names() })));
        case SETUP.pickPerson: {
          const person = personOf(step.selected);
          if (!person) return;
          return void (await show(teamMemberCard(view, { asker, member: person })));
        }
        case SETUP.toggle: {
          const person = personOf(step.member);
          if (!person) return;
          return void (await show(teamMemberCard(view, { asker, member: person, ticked: step.stages ?? [] })));
        }
        case SETUP.saveMember: {
          const person = personOf(step.member);
          if (!person) return;
          const done = await projectSetup.setApprovals(where, key, person.slackId, step.stages ?? []);
          const record = approvalsRecord({ by: me, slackId: person.slackId, role: person.role, projectId: key, added: done.added, removed: done.removed, joined: done.joined });
          if (record) await post(record);
          // The waiting approval card of each step that changed follows at once.
          for (const stage of done.view.steps.filter((entry) => [...done.added, ...done.removed].includes(entry.title))) await refreshGateCard(ctx, threadTs, key, stage.stage).catch(() => undefined);
          return void (await show(teamCard(done.view, { asker, names: await names() })));
        }
        default:
          return;
      }
    }

    // --- a project that is being set up ---------------------------------------------
    const view = await projectSetup.view(where, key);
    if (!view?.setup) return void (await tell("This setup is not known any more. Mention the app in the channel to start again."));
    if (view.starter !== me && !(await mayAct(where, "project.create")).allowed) return void (await tell(SETUP_REFUSED));
    if (step.kind === SETUP.cancel) {
      if (view.setup.status !== "open") return void (await tell("This setup can no longer be cancelled: the project is being created or exists."));
      await projectSetup.update(view.setup.id, { status: "cancelled" });
      await show(setupRecord(`Setup cancelled by <@${me}>. Nothing was created.`));
      await reviseRecord(request, { channelId: ctx.slack.channelId }, key, cancelledLine({ by: me })).catch(() => undefined);
      return;
    }
    // A creation that did not finish is tried again from its own card, under the same name.
    if (step.kind === SETUP.create && view.setup.status !== "open" && view.setup.status !== "cancelled" && step.name && step.name === view.setup.project_name) {
      if (!(await mayAct(where, "project.create")).allowed) return void (await tell("Only a member whose role includes starting a project can do this. Ask an organization admin. Nothing was changed."));
      return void (await createFromSetup(ctx, view, { me, key, card, name: step.name, again: true, actedFor: !given.byDelegateAgent }));
    }
    if (view.setup.status !== "open") return void (await tell("This step is closed: the project is being created, was created, or its setup was cancelled."));
    const may = await mayAct(where, "project.create");
    if (!may.allowed) return void (await tell("Only a member whose role includes starting a project can do this. Ask an organization admin. Nothing was changed."));
    const root = (line: { text: string; blocks: Record<string, unknown>[] }) => reviseRecord(request, { channelId: ctx.slack.channelId }, key, line).catch(() => undefined);
    const names = () => slackNames(ctx, [...view.team, ...view.candidates].map((person) => person.slackId));
    const personOf = (slackId: string | null | undefined) => [...view.team, ...view.candidates].find((person) => person.slackId === slackId) ?? null;
    const about = startingInput(view.workflow);

    switch (step.kind) {
      case SETUP.check:
        return void (await checkSetupConnections(ctx, { asker: me, threadTs: key, cardTs: card }));
      case SETUP.clearTor: {
        if (!about) return;
        const latest = (await readThread(request, { channelId: ctx.slack.channelId, threadTs: key })).at(-1)?.ts ?? String(Date.now() / 1000);
        await projectSetup.update(view.setup.id, { torAfter: latest });
        return void (await show(inputStepCard({ asker: me, key, input: about })));
      }
      case SETUP.useTor: {
        if (!about) return;
        const found = await inputOf(ctx, view, key, about);
        if (found.received.problem) return void (await show(inputStepCard({ asker: me, key, input: about, received: found.received })));
        // The input is read now, so its title can name the project.
        const input = await loadInput(ctx, view, key, about);
        if (!input.ok) return void (await tell(input.reason));
        await projectSetup.update(view.setup.id, { step: "team", projectTitle: inputTitle(input.text) || "Project" });
        await show(stepRecord(3, `${about.title}: ${found.received.file ?? `${found.received.messages} message${found.received.messages === 1 ? "" : "s"} of text`}, from <@${me}>.`));
        await post(teamCard(view, { asker: me, names: await names() }));
        return void (await root(projectLine({ starter: me, step: 4, what: "team and approvals" })));
      }
      case SETUP.team:
        return void (await show(teamCard(view, { asker: me, names: await names() })));
      case SETUP.pickPerson: {
        const person = personOf(step.selected);
        if (!person) return;
        return void (await show(teamMemberCard(view, { asker: me, member: person })));
      }
      case SETUP.toggle: {
        const person = personOf(step.member);
        if (!person) return;
        return void (await show(teamMemberCard(view, { asker: me, member: person, ticked: step.stages ?? [] })));
      }
      case SETUP.saveMember: {
        if (!step.member) return;
        const next = await projectSetup.setMember(where, key, step.member, step.stages ?? []);
        return void (await show(teamCard(next, { asker: me, names: await names() })));
      }
      case SETUP.removeMember: {
        if (!step.member) return;
        const next = await projectSetup.removeMember(where, key, step.member);
        return void (await show(teamCard(next, { asker: me, names: await names() })));
      }
      case SETUP.done: {
        const blocker = setupBlocker(view);
        if (blocker) return void (await tell(blocker));
        const plan = await createPlan(ctx, view, me);
        await projectSetup.update(view.setup.id, { step: "create" });
        await show(stepRecord(4, `${teamSummary(view)} Set by <@${me}>.`));
        await post(createCard(view, { asker: me, plan }));
        return void (await root(projectLine({ starter: me, step: 5, what: "create the project" })));
      }
      case SETUP.review:
        return void (await show(createCard(view, { asker: me, plan: await createPlan(ctx, view, me) })));
      case SETUP.rename:
        return void (await show(renameCard(view, { asker: me, current: step.name ?? (await createPlan(ctx, view, me)).name })));
      case SETUP.name: {
        const typed = nameFrom(step.typed);
        if (!typed) return void (await show(renameCard(view, { asker: me, current: view.setup.project_name || projectIdFrom(view.setup.project_title || "project"), problem: "That cannot be a name. Use letters, digits and hyphens, for example `booking-page`." })));
        await projectSetup.update(view.setup.id, { projectName: typed });
        return void (await show(createCard(view, { asker: me, plan: await createPlan(ctx, view, me, typed) })));
      }
      case SETUP.create: {
        const blocker = setupBlocker(view);
        if (blocker) return void (await tell(blocker));
        if (!about) return;
        // The name on the card is checked again at the click: it may have been taken since the card was shown.
        const clicked = step.name ? await createPlan(ctx, view, me, step.name) : null;
        if (!clicked || clicked.taken || clicked.name !== step.name) {
          const plan = await createPlan(ctx, view, me);
          await show(createCard(view, { asker: me, plan }));
          return void (await tell(step.name ? `\`${step.name}\` is not free any more. The card now shows \`${plan.name}\`; press Create project to use it, or Change name.` : "Press Create project again."));
        }
        return void (await createFromSetup(ctx, view, { me, key, card, name: step.name, again: false, actedFor: !given.byDelegateAgent }));
      }
      default:
        return;
    }
  } catch (error) {
    await tell(`That did not work: ${error instanceof Error ? error.message : "it failed"}. Nothing else was changed.`);
  }
}

// Plan #347: Check now, on the status of a run that may have stopped. It is
// the check the scheduled watch makes every two minutes, made at once: what
// the agent finished is delivered, and the status is brought up to date.
// Whoever presses it is told privately what the check found.
async function handleRunCheck(action: { messageTs?: string; user: { id: string } }, ctx: CardContext, given: { report?: RunReport } = {}) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = action.user.id;
  const threadTs = ctx.slack.threadTs ?? action.messageTs ?? "";
  const tell = (text: string) => {
    given.report?.said.push(text);
    return whisper(request, { channelId: ctx.slack.channelId, threadTs }, me, text).catch(() => undefined);
  };
  if (!threadTs) return;
  try {
    const found = (await request("conversations.replies", { channel: ctx.slack.channelId, ts: threadTs, limit: 200 })) as { messages?: { text?: string }[] } | null;
    const projectId = projectIdFromThread((found?.messages ?? []).map((message) => ({ text: message.text ?? "" })));
    const may = await mayAct({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: me }, "thread.reply", projectId);
    if (!may.allowed) return void (await tell(`I can't act on that: ${may.reason ?? "you don't have permission here"}.`));
    // W1-3: a press in Slack writes its acted-for record here; the web's and a
    // delegate agent's (given.report) were written by their routes.
    if (!given.report && !(await actedForPress({ action: "run.check", channel: "slack", teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userRef: me, projectKey: projectId }))) return void (await tell(ACTED_FOR_TOLD));
    trace({ thread: threadTs, project: projectId, step: "run-check" });
    const result = await watchThread({
      slack: request,
      channelId: ctx.slack.channelId,
      teamId: ctx.slack.teamId ?? null,
      threadTs,
      // What the check delivers continues in the name of the person who asked for it.
      rootUser: me,
      allowedUserIds: [me],
      readRegister: registerReader(createGateGithubClient),
      recordNotes: notesRecorder(createGateGithubClient),
      documentsFor: (where: { channelId: string; threadTs: string | null }) => documentsIn({ teamId: ctx.slack.teamId, channelId: where.channelId, threadTs: where.threadTs }),
      findPreview,
    });
    await tell(checkedWords(result));
  } catch (error) {
    await tell(`The check did not work: ${error instanceof Error ? error.message : "it failed"}. Reply "continue" in this thread to try again.`);
  }
}

// Owner, 2026-12-09 (#364): Try again on a run that stopped with an error
// does what replying "continue" in the thread does, in the name of the person
// who pressed it: the same permission check, acknowledgement and log.
// Owner, 2026-12-10 (org-brain-ui #39): a reply on the web continues the run
// the same way, with the person's text in place of "continue" (given.text).
// report: what the person was told, and whether the work started.
type RunReport = { said: string[]; started: boolean; work?: Promise<unknown>; onStart?: () => void };
async function handleRunRetry(action: { messageTs?: string; user: { id: string } }, ctx: CardContext, given: { text?: string; answer?: string; report?: RunReport } = {}) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = action.user.id;
  const threadTs = ctx.slack.threadTs ?? action.messageTs ?? "";
  const tell = (text: string) => {
    given.report?.said.push(text);
    return whisper(request, { channelId: ctx.slack.channelId, threadTs }, me, text).catch(() => undefined);
  };
  if (!threadTs) return;
  try {
    const whole = await readWholeThread({ request, channelId: ctx.slack.channelId, threadTs });
    let threadMessages: readonly ThreadMessage[] = whole.map((entry) => threadMessage(entry, threadTs));
    const projectId = projectIdFromThread([...threadMessages]);
    const may = await mayAct({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: me }, "thread.reply", projectId);
    if (!may.allowed) return void (await tell(`I can't act on that: ${may.reason ?? "you don't have permission here"}.`));
    // W1-3: a Try again press in Slack writes its acted-for record here; a web
    // reply, the web's Try again and a delegate agent's (given.report) were
    // written by their routes, or are replies (thread.reply), not presses.
    if (!given.report && !(await actedForPress({ action: "run.retry", channel: "slack", teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userRef: me, projectKey: projectId }))) return void (await tell(ACTED_FOR_TOLD));
    const projectState = projectId ? await loadOrchestratorProject(await createGateGithubClient(projectId), projectId).catch(() => null) : null;
    if (!projectState && !phaseSessionFromThread(threadMessages)?.sessionId) return void (await tell("There is nothing to try again in this thread. Write `@karant.ai /help` here to see where it is."));
    const postInThread = (payload: { text: string; blocks?: readonly Record<string, unknown>[]; threadTs?: string | null }) => postRecord(request, { channelId: ctx.slack.channelId, threadTs }, payload);
    if (projectState) {
      const definition = definitionOf(projectState);
      threadMessages = (await limitThread({ all: whole, threadTs, limit: definition?.threadMessageLimit, workflow: definition?.title ?? null, post: postInThread })).messages;
    }
    const actor = actorFor(me, { teamId: ctx.slack.teamId ?? null, channelId: ctx.slack.channelId, threadTs });
    const pressedAt = Date.now();
    trace({ thread: threadTs, project: projectId, step: "run-retry" });
    let record: DecisionRecord | null = null;
    try {
      record = decisionRecord({ projectId, step: null, answer: given.answer ?? "continue (Try again)", userId: me, teamId: ctx.slack.teamId ?? null, at: new Date(pressedAt), source: "reply", ref: `${action.messageTs ?? ""}-${pressedAt}` });
    } catch {
      record = null;
    }
    // A Try again press (no text) starts the step over when the stopped
    // session can't be read (lib/orchestrator.mjs, live 2026-12-17).
    const hop = phaseHop({ ctx, projectState, text: given.text ?? "continue", threadMessages, actor, threadTs, postInThread, startOverWhenUnreadable: given.text === undefined });
    if (given.report) {
      given.report.started = true;
      given.report.onStart?.();
    }
    const working = runPhaseWork({
      slack: ctx.slack,
      channelId: ctx.slack.channelId,
      threadTs,
      ref: workRef("r", `${action.messageTs ?? ""}-${pressedAt}`),
      post: postInThread,
      ack: record ? decisionLine(record) : null,
      work: async (status: StatusHandle | null) => {
        if (record) await logInBackground(record, projectId ? decisionLogFromMessages(threadMessages, projectId) : null, postInThread);
        return hop(status);
      },
    });
    if (given.report) given.report.work = working;
    await working;
  } catch (error) {
    await tell(`Try again did not work: ${error instanceof Error ? error.message : "it failed"}. Reply "continue" in this thread instead.`);
  }
}

// Org brain #449, step 6: a member's personal sign-in link for Org Brain UI,
// sent privately in Slack. Nothing is sent while ORG_BRAIN_UI_URL is unset.
async function sendLinkTo(ctx: CardContext, slackId: string) {
  if (!process.env.ORG_BRAIN_UI_URL || !databaseConfigured()) return;
  const store = await platform();
  const user = await store.userByIdentity({ provider: "slack", tenant: ctx.slack.teamId ?? "", externalId: slackId });
  const org = await store.organizationForPlace({ kind: "slack", workspaceId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId });
  if (!user || !org) return;
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  await sendSignInLinks({ store, orgId: org.id, tenant: ctx.slack.teamId ?? "", baseUrl: process.env.ORG_BRAIN_UI_URL, only: [user.id], post: (id, payload) => postRecord(request, { channelId: id }, payload) });
}

// Org brain #449: the web threads of projects used only from the web, one
// transport for this instance (lib/web-thread.mjs), and the person agent work
// runs for: a Slack user, or an Org Brain user named by web id.
function actorFor(person: string, where: { teamId: string | null; channelId: string; threadTs: string }) {
  const web = person.match(/^web:([0-9a-f-]{36}):([0-9a-f-]{36})$/);
  return web ? { webUserId: web[2], orgId: web[1], channelId: where.channelId, threadTs: where.threadTs } : { userId: person, teamId: where.teamId, channelId: where.channelId, threadTs: where.threadTs };
}

// Owner, 2026-12-10 (org-brain-ui #40): a project's setup on the web. It
// is Slack's setup (lib/project-team.mjs, lib/access.ts projectSetup): the
// same rows, steps, team rules and Create, in a Slack thread of its own in
// the organisation's channel, where the project's runs then post. Each step
// done on the web is written in that thread. at: where and who (the
// person's Slack account in the workspace).
// slackUserId: the person's id (a Slack id, or a web id, org-brain #449).
// channelId "" with orgId: an organisation with no Slack channel; the setup
// gets a web thread of its own (lib/web-thread.mjs).
type SetupAt = { teamId: string; channelId: string; slackUserId: string; orgId?: string | null };
const setupWhere = (at: SetupAt) => ({ teamId: at.teamId, channelId: at.channelId, userId: at.slackUserId, orgId: at.orgId ?? null });
const ISO = "iso";
export const webSetup = {
  async start(given: SetupAt) {
    const at = given.channelId ? given : { ...given, teamId: "", channelId: webChannelOf(`setup-${randomUUID()}`) };
    const ctx = webContext({ ...at, threadTs: "", name: "", projectId: "" });
    const request = ctx.slack.request;
    const root = (await postRecord(request, { channelId: at.channelId, threadTs: null }, projectLine({ starter: at.slackUserId, step: 1, what: "connections" }))) as { ts?: string } | null;
    const threadTs = root?.ts;
    if (!threadTs) throw new Error("the setup's message could not be posted in Slack");
    const view = await projectSetup.open(setupWhere(at), threadTs);
    return webSetup.check(at, threadTs, view?.setup?.id ?? null);
  },
  // Step 1: Slack, GitHub and the knowledge base must all work. Then the
  // workflow is ISO, the one the web offers (owner, 10 Dec).
  async check(at: SetupAt, threadTs: string, setupId: string | null = null) {
    const where = setupWhere(at);
    const request = webContext({ ...at, threadTs, name: "", projectId: "" }).slack.request;
    const checked = await orgSettings.connections(where);
    const { blocked } = connectionProblems(checked.lines);
    const id = setupId ?? (await projectSetup.view(where, threadTs))?.setup?.id ?? null;
    if (!id) throw new Error("this setup is not known any more");
    if (blocked.length) {
      await reviseRecord(request, { channelId: at.channelId }, threadTs, projectLine({ starter: at.slackUserId, step: 1, what: `connections: ${blocked.map((line) => line.label).join(", ")} ${blocked.length === 1 ? "needs" : "need"} attention` })).catch(() => undefined);
      return { threadTs, setupId: id, connections: checked.lines, blocked: blocked.map((line) => line.label) };
    }
    const view = await projectSetup.view(where, threadTs);
    if (view?.setup?.step === "connections" || !view?.setup?.workflow) {
      await projectSetup.update(id, { workflow: ISO, step: "input" });
      await postRecord(request, { channelId: at.channelId, threadTs }, stepRecord(1, `Connections: ${checked.lines.map((line) => line.label).join(", ")} all work. Checked by <@${at.slackUserId}> on Org Brain UI.`));
      await postRecord(request, { channelId: at.channelId, threadTs }, stepRecord(2, `Workflow: ${WORKFLOW_DEFINITIONS[ISO].title}, set on Org Brain UI.`));
      await reviseRecord(request, { channelId: at.channelId }, threadTs, projectLine({ starter: at.slackUserId, step: 3, what: "terms of reference" })).catch(() => undefined);
    }
    return { threadTs, setupId: id, connections: checked.lines, blocked: [] };
  },
  async view(at: SetupAt, threadTs: string) {
    const view = await projectSetup.view(setupWhere(at), threadTs);
    if (!view?.setup) return null;
    const names = await slackNames(webContext({ ...at, threadTs, name: "", projectId: "" }), [...view.team, ...view.candidates].map((person) => person.slackId));
    return { view, names, blocker: view.setup.step === "team" || view.setup.step === "create" ? setupBlocker(view) : null };
  },
  // Step 3: the terms of reference, as text or a .md/.txt file's text.
  async input(at: SetupAt, threadTs: string, given: { text: string; source: string }) {
    const view = await projectSetup.view(setupWhere(at), threadTs);
    if (!view?.setup) throw new Error("this setup is not known any more");
    await projectSetup.update(view.setup.id, { webInput: given.text, webInputSource: given.source, projectTitle: inputTitle(given.text) || "Project", step: view.setup.step === "input" ? "team" : view.setup.step });
    const request = webContext({ ...at, threadTs, name: "", projectId: "" }).slack.request;
    await postRecord(request, { channelId: at.channelId, threadTs }, stepRecord(3, `Terms of reference: ${given.source}, from <@${at.slackUserId}> on Org Brain UI.`));
    await reviseRecord(request, { channelId: at.channelId }, threadTs, projectLine({ starter: at.slackUserId, step: 4, what: "team and approvals" })).catch(() => undefined);
    return webSetup.view(at, threadTs);
  },
  // Step 4: who is on the team and which steps each may approve. The
  // organisation's role rules decide what may be ticked (lib/project-team.mjs).
  async member(at: SetupAt, threadTs: string, slackId: string, stages: readonly string[] | null) {
    if (stages === null) await projectSetup.removeMember(setupWhere(at), threadTs, slackId);
    else await projectSetup.setMember(setupWhere(at), threadTs, slackId, stages);
    return webSetup.view(at, threadTs);
  },
  // Step 5: the name, then Create. A taken name is refused with a free one.
  async plan(at: SetupAt, threadTs: string, named: string | null = null) {
    const view = await projectSetup.view(setupWhere(at), threadTs);
    if (!view?.setup) throw new Error("this setup is not known any more");
    const blocker = setupBlocker(view);
    if (blocker) return { blocker };
    if (named) {
      const typed = nameFrom(named);
      if (!typed) return { problem: "That cannot be a name. Use letters, digits and hyphens, for example booking-page." };
      await projectSetup.update(view.setup.id, { projectName: typed });
    }
    if (view.setup.step === "team") await projectSetup.update(view.setup.id, { step: "create" });
    return { plan: await createPlan(webContext({ ...at, threadTs, name: "", projectId: "" }), view, at.slackUserId, named ? nameFrom(named) : null) };
  },
  // work: the first step's start, for the caller's waitUntil.
  async create(at: SetupAt, threadTs: string, name: string) {
    const ctx = webContext({ ...at, threadTs, name: "", projectId: "" });
    const view = await projectSetup.view(setupWhere(at), threadTs);
    if (!view?.setup) throw new Error("this setup is not known any more");
    const blocker = setupBlocker(view);
    if (blocker) return { blocker };
    if (!view.setup.web_input) return { problem: "Give the terms of reference first." };
    const failedBefore = view.setup.step === "failed" && view.setup.project_name === name;
    if (view.setup.status !== "open" && !failedBefore) return { problem: "This setup is closed: the project is being created, was created, or the setup was cancelled." };
    const plan = await createPlan(ctx, view, at.slackUserId, name);
    if (!failedBefore && (plan.taken || plan.name !== name)) return { taken: true, plan };
    if (!failedBefore) await projectSetup.update(view.setup.id, { step: "create" });
    const input: GivenInput = { ok: true, text: String(view.setup.web_input), source: String(view.setup.web_input_source || "Org Brain UI"), ref: `web:${view.setup.id}`, mediaType: "text/markdown" };
    // W1-3: the person's Create on the web, written before anything is created.
    if (!(await actedForPress({ action: "project.create", channel: "web", teamId: at.teamId ?? "", channelId: ctx.slack.channelId, userRef: at.slackUserId, subject: { thread: `${ctx.slack.channelId}/${threadTs}`, name, workflow: view.workflow ?? "" } }))) return { problem: ACTED_FOR_TOLD };
    const work = createFromSetup(ctx, view, { me: at.slackUserId, key: threadTs, card: "", name, again: failedBefore, input, actedFor: false });
    return { started: true, work };
  },
  async cancel(at: SetupAt, threadTs: string) {
    const view = await projectSetup.view(setupWhere(at), threadTs);
    if (!view?.setup) throw new Error("this setup is not known any more");
    if (view.setup.status !== "open") return { problem: "This setup can no longer be cancelled: the project is being created or exists." };
    await projectSetup.update(view.setup.id, { status: "cancelled" });
    const request = webContext({ ...at, threadTs, name: "", projectId: "" }).slack.request;
    await postRecord(request, { channelId: at.channelId, threadTs }, setupRecord(`Setup cancelled by <@${at.slackUserId}> on Org Brain UI. Nothing was created.`));
    await reviseRecord(request, { channelId: at.channelId }, threadTs, cancelledLine({ by: at.slackUserId })).catch(() => undefined);
    return { cancelled: true };
  },
};

// Owner, 2026-12-10 (org-brain-ui #39): what the web does in a project's
// Slack thread, in the name of the person's own Slack account there: Check
// now, Try again, and a reply to the agent. Each is what the same press or
// message does in Slack. at: the project's thread and the person.
type WebAt = { teamId: string | null; channelId: string; threadTs: string; slackUserId: string; name: string; projectId: string };
function webContext(at: WebAt): CardContext {
  return { slack: { request: isWebChannel(at.channelId) ? webThreadRequest : slackWebApi(fetch, at.teamId), teamId: at.teamId, channelId: at.channelId, threadTs: at.threadTs } };
}
// Owner, 2026-12-15: a delegate agent finishes a project's setup in its
// thread, for the person who gave it project.create (lib/agent-api.mjs
// postAgentSetup). Each step is the press that person would make on the
// step's card, through the handlers above, so every check they make holds:
// who may start a project, the starting input, the team's approvers, the
// name. The thread is told once that an AI agent made the presses.
//   -> { status: "creating" | "created" | "stuck" | "unknown" | "cancelled", steps, reason?, project?, work? }
// work: the Create press, which also starts the first step; for waitUntil.
export const agentSetup = {
  async complete(at: WebAt, given: { workflow: string }) {
    const ctx = webContext(at);
    const me = at.slackUserId;
    const where = { teamId: at.teamId ?? "", channelId: at.channelId, userId: me };
    const press = (kind: string, more: Record<string, unknown> = {}) => setupAction({ actionId: kind, value: JSON.stringify({ asker: me, mode: "setup", key: at.threadTs, ...more }) });
    // The card a person would press now: the thread's newest message with buttons.
    const openCard = async () => {
      const found = (await ctx.slack.request("conversations.replies", { channel: at.channelId, ts: at.threadTs, limit: 200 })) as { messages?: { ts?: string; blocks?: Record<string, any>[] }[] } | null;
      return (found?.messages ?? []).filter((message) => (message.blocks ?? []).some((block) => block?.type === "actions" || block?.accessory)).at(-1)?.ts ?? null;
    };
    const steps: string[] = [];
    let told = false;
    for (let turn = 0; turn < 6; turn += 1) {
      const view = await projectSetup.view(where, at.threadTs);
      if (!view?.setup) return { status: "unknown", steps, reason: "No project is being set up in this thread." };
      const { step, status } = view.setup;
      if (status === "done" || step === "done") return { status: "created", steps, project: view.setup.project_name ?? null };
      if (status === "cancelled") return { status: "cancelled", steps, reason: "This setup was cancelled." };
      if (status !== "open") return { status: "creating", steps, project: view.setup.project_name ?? null };
      const card = await openCard();
      if (!card) return { status: "stuck", steps, reason: `The setup is at "${step}" and its card was not found in the thread.` };
      if (!told) {
        told = true;
        await postRecord(ctx.slack.request, { channelId: at.channelId, threadTs: at.threadTs }, { text: `_${at.name} is finishing this setup, with the ${WORKFLOW_DEFINITIONS[given.workflow]?.title ?? given.workflow} workflow._` }).catch(() => undefined);
      }
      const action = { messageTs: card, user: { id: me } };
      if (step === "workflow") {
        if (!WORKFLOW_DEFINITIONS[given.workflow]) return { status: "stuck", steps, reason: `There is no workflow "${given.workflow}".` };
        await handleOnboarding({ kind: "continue", definition: given.workflow }, action, ctx);
      } else if (step === "input") {
        const pressed = press(SETUP.useTor);
        if (pressed) await handleSetup(pressed, action, ctx, { byDelegateAgent: true });
      } else if (step === "team") {
        // Owner, 2026-12-15 ("use delegate agent to do this decide, click, answer"): a team with no approvers
        // gets the person the agent acts for as approver of every step their
        // role allows, as they would tick it themselves. Approvers someone
        // already chose are left as they are.
        if (setupBlocker(view) && !view.team.some((member) => member.stages.length > 0)) {
          const self = view.team.find((member) => member.slackId === me) ?? view.candidates.find((member) => member.slackId === me) ?? null;
          const allowed = self ? memberSteps(view, self).filter((entry) => entry.state === "allowed" || entry.state === "open").map((entry) => entry.stage) : [];
          if (allowed.length) {
            const named = await projectSetup.setMember(where, at.threadTs, me, allowed);
            await postRecord(ctx.slack.request, { channelId: at.channelId, threadTs: at.threadTs }, { text: `_${at.name} made <@${me}> the approver of ${allowed.length === named.steps.length ? "every step" : `${allowed.length} of ${named.steps.length} steps`}, as their role allows._` }).catch(() => undefined);
          }
        }
        const blocker = setupBlocker((await projectSetup.view(where, at.threadTs)) ?? view);
        if (blocker) return { status: "stuck", steps, reason: blocker };
        const pressed = press(SETUP.done);
        if (pressed) await handleSetup(pressed, action, ctx, { byDelegateAgent: true });
      } else if (step === "create") {
        const plan = await createPlan(ctx, view, me);
        const pressed = press(SETUP.create, { name: plan.name });
        if (!pressed) return { status: "stuck", steps, reason: "The Create press could not be made." };
        // Create also starts the first step, which outlasts this request.
        steps.push(step);
        // The delegate agent's acted-for record was written before the setup began (lib/agent-api.mjs).
        return { status: "creating", steps, project: plan.name, work: handleSetup(pressed, action, ctx, { byDelegateAgent: true }) };
      } else {
        return { status: "stuck", steps, reason: `The setup is at "${step}", which an AI agent does not do.` };
      }
      const after = await projectSetup.view(where, at.threadTs);
      if (after?.setup?.step === step && after?.setup?.status === status) return { status: "stuck", steps, reason: `The setup did not move past "${step}". The thread says why to the person this agent acts for.` };
      steps.push(step);
    }
    return { status: "stuck", steps, reason: "The setup did not finish in the expected number of steps." };
  },
};
// Org-brain-ui #84: after the web changed a project's approvers, its
// waiting Slack card shows the new ones, as after Slack's own Project
// approvals. A web thread's card is read live and needs nothing.
export const webApprovals = {
  async refresh(at: { teamId: string | null; channelId: string; threadTs: string; projectId: string; stages: string[] }) {
    if (isWebChannel(at.channelId)) return;
    const ctx = webContext({ ...at, slackUserId: "", name: "" });
    for (const stage of at.stages) await refreshGateCard(ctx, at.threadTs, at.projectId, stage).catch(() => undefined);
  },
};
export const webRuns = {
  // Owner, 19 Dec 2026: the step the project's run is on now, read from the
  // project's state (lib/orchestrator.mjs routeFor), or null when it cannot
  // be read. A delegate agent's Check now and Try again are checked against
  // this step, not the one it names (lib/agent-api.mjs postAgentRunAction).
  async currentStep(projectId: string): Promise<string | null> {
    const projectState = await loadOrchestratorProject(await createGateGithubClient(projectId), projectId).catch(() => null);
    return projectState ? routeFor(projectState)?.stage ?? null : null;
  },
  async check(at: WebAt) {
    const report: RunReport = { said: [], started: false };
    await handleRunCheck({ messageTs: at.threadTs, user: { id: at.slackUserId } }, webContext(at), { report });
    return report;
  },
  // work: the run, for the caller's waitUntil; the answer comes once it started.
  async retry(at: WebAt) {
    const report: RunReport = { said: [], started: false };
    // org-brain-ui #104: a step the step runner does is started again as
    // Slack's "Start the step again" does, not through an agent session.
    const onRunner = await webStepRunnerStep(at.projectId);
    if (onRunner) return retryStepRunner(at, onRunner, report);
    const begun = started(report);
    const done = handleRunRetry({ messageTs: at.threadTs, user: { id: at.slackUserId } }, webContext(at), { report });
    return settle(report, begun, done);
  },
  // CD-032: while a card waits, a reply reaches no agent; the web is told
  // which card to use. Files are kept as on Slack (lib/reply-files.mjs).
  // Org-brain-ui #125: one reply passes the lock, the one that picks an
  // option of a question the agent asked after it posted the card. In Slack
  // that is a press on the question's button, which the lock never held
  // (it holds typed messages, TR-X-18); the web has no button, so its reply
  // is the press. A typed answer is still held, as in Slack.
  async reply(at: WebAt & { text: string; files: { name: string; text: string }[] }) {
    const ctx = webContext(at);
    const request = ctx.slack.request;
    const pending = await waitingCard({ registry: cardRegistry(), createClient: createGateGithubClient, channelId: at.channelId, threadTs: at.threadTs }).catch(() => null);
    if (pending && !(await passesGateLock(at))) return { said: [gateLockNotice(pending)], started: false, cardWaiting: pending } as RunReport & { cardWaiting: unknown };
    let stored: { path: string; name: string; text: string }[] = [];
    if (at.files.length) {
      const client = await createGateGithubClient(at.projectId);
      const repository = (await client.request("GET", `/repos/${client.owner}/${client.repo}`)) as { default_branch?: string } | null;
      stored = await storeReplyFiles(client, { projectId: at.projectId, files: at.files, by: `slack:${at.slackUserId}`, baseBranch: repository?.default_branch ?? "main" });
    }
    const text = withReplyFiles(at.text, stored);
    // The step the reply is for, read once (org-brain-ui #104).
    const projectState = await loadOrchestratorProject(await createGateGithubClient(at.projectId), at.projectId).catch(() => null);
    const currentStage = projectState ? routeFor(projectState)?.stage ?? null : null;
    const onRunner = await webStepRunnerStep(at.projectId, projectState);
    if (isWebChannel(at.channelId)) {
      // Org brain #449: in a web thread the reply is the person's own message.
      await webThreadRequest("orgbrain.personMessage", { channel: at.channelId, thread_ts: at.threadTs, user: at.slackUserId, text });
    } else {
      // The Slack thread shows the reply too, so Slack and the web read the same run.
      await postRecord(request, { channelId: at.channelId, threadTs: at.threadTs }, { text: `${isWebId(at.slackUserId) ? at.name : `<@${at.slackUserId}>`} replied on Org Brain UI:\n>${at.text.replace(/\n/g, "\n>")}${stored.length ? `\n_Files: ${stored.map((file) => file.name).join(", ")}_` : ""}` });
      // The web shows it under the person's name, in the step it was sent in (org-brain-ui #104).
      const stage = onRunner?.stage ?? currentStage;
      await recordRun({ kind: "person", projectKey: at.projectId, channel: "web", authorRef: isWebId(at.slackUserId) ? at.slackUserId : `slack:${at.teamId ?? ""}:${at.slackUserId}`, body: text, structured: { name: at.name, ...(stage ? { stage } : {}), ...(stored.length ? { text: at.text, files: stored.map((file) => ({ name: file.name, path: file.path })) } : {}) } });
    }
    const report: RunReport = { said: [], started: false };
    // org-brain-ui #104: on a step the step runner does, a reply answers its
    // open question, as a reply in the Slack thread does; no model reads it.
    if (onRunner) {
      const post: Post = (payload) => postRecord(request, { channelId: at.channelId, threadTs: at.threadTs }, payload);
      const result = await threadToStepRunner({ ctx, teamId: at.teamId, text, ts: at.threadTs, userId: at.slackUserId, mentioned: true, projectId: at.projectId, stage: onRunner.stage, workflow: onRunner.workflow, threadTs: at.threadTs, post, say: (said) => void report.said.push(said) });
      report.started = result === "answered" || result === "started";
      return report;
    }
    // org-brain-ui #118: a reply that picks an option of the agent's open
    // question answers it as the option's button does in Slack (TR-AR-03),
    // so the agent's follow-up turn is read; any other reply goes on as a
    // typed answer (TR-AR-04).
    const asked = await openAgentQuestion(at.projectId, at.text);
    if (asked) {
      // W1-3: picking a phase agent's choice on the web is the person's run.answer.
      if (!(await actedForPress({ action: "run.answer", channel: "web", teamId: at.teamId ?? "", channelId: at.channelId, userRef: at.slackUserId, projectKey: at.projectId, subject: { question: asked.interactionId, askedBy: asked.agent, choice: asked.optionId } }))) {
        report.said.push(ACTED_FOR_TOLD);
        return report;
      }
      return answerOpenQuestion(at, asked, report);
    }
    const begun = started(report);
    const done = handleRunRetry({ messageTs: at.threadTs, user: { id: at.slackUserId } }, ctx, { text, answer: text.slice(0, 500), report });
    return settle(report, begun, done);
  },
  // Owner, 2026-12-15 ("use the auto approval agent to move it until Release
  // is approved"): a delegate agent answers the phase agent's open question
  // by picking one of its choices, as the choice's button does. Owner,
  // 17 Dec 2026 ("Allow typed answers"): when the open question offers no
  // choices, the agent types the answer (at.typed), which goes on as the
  // person's typed answer does (TR-AR-04). No files, and nothing when no
  // question is open.
  async answer(at: WebAt & { choice: string; typed?: string; phase: string }) {
    const report: RunReport = { said: [], started: false };
    // Owner, 17 Dec 2026: a step the step runner does (Closure of the plant
    // tracker) asks its own questions; they are answered as the person's
    // button or reply in the thread answers them.
    const stepQuestion = await (await platform()).openStepQuestion({ channelId: at.channelId, threadTs: at.threadTs }).catch(() => null);
    if (stepQuestion && stepQuestion.project_key === at.projectId) return stepRunnerAnswer(at, stepQuestion, report);
    if (at.typed && at.choice) {
      report.said.push("A phase agent's question takes either one of its choices or, when it offers none, a typed answer: send one of the two. Nothing was answered.");
      return report;
    }
    if (at.typed) return typedAnswer(at as WebAt & { typed: string; phase: string }, report);
    const asked = await openAgentQuestion(at.projectId, at.choice);
    // The grant was checked for at.phase: only a question that step's phase
    // agent asked may be answered (review of #592).
    if (asked && !askedByStep(asked.agent, at.phase)) {
      report.said.push(`The open question was asked by another step than ${at.phase}, which this answer was given for. Nothing was answered.`);
      return report;
    }
    if (!asked) {
      report.said.push("No open question of this step has that choice. Read the thread for the question and copy one of its choices exactly.");
      return report;
    }
    const request = webContext(at).slack.request;
    await postRecord(request, { channelId: at.channelId, threadTs: at.threadTs }, { text: `${at.name} answered the question: *${at.choice}*` }).catch(() => undefined);
    // org-brain-ui #159: the web reads the question as answered from the reply after it.
    const kept = pressedAnswerEntry({ projectId: at.projectId, label: at.choice, agent: asked.agent, channel: "web", authorRef: isWebId(at.slackUserId) ? at.slackUserId : `slack:${at.teamId ?? ""}:${at.slackUserId}`, name: at.name });
    if (kept) await recordRun(kept);
    return answerOpenQuestion(at, asked, report);
  },
};

// Owner, 17 Dec 2026: a delegate agent's answer to the step runner's open
// question, only on the step its grant was checked for.
async function stepRunnerAnswer(at: WebAt & { choice: string; typed?: string; phase: string }, question: Record<string, any>, report: RunReport): Promise<RunReport> {
  if (question.stage !== at.phase) {
    report.said.push(`The open question is of the ${stepTitle(question.stage)} step, not ${at.phase}, which this answer was given for. Nothing was answered.`);
    return report;
  }
  const given = stepAnswerFor(question, { choice: at.choice, typed: at.typed ?? "" });
  if (given.error !== undefined) {
    report.said.push(`${given.error} Nothing was answered.`);
    return report;
  }
  const ctx = webContext(at);
  await postRecord(ctx.slack.request, { channelId: at.channelId, threadTs: at.threadTs }, { text: `${at.name} answered the question:\n>${given.answer.replace(/\n/g, "\n>")}` }).catch(() => undefined);
  await recordRun({ kind: "person", projectKey: at.projectId, channel: "web", authorRef: isWebId(at.slackUserId) ? at.slackUserId : `slack:${at.teamId ?? ""}:${at.slackUserId}`, body: given.answer, structured: { name: at.name, stage: at.phase } });
  await answerStepQuestion(question, { answer: given.answer, userId: at.slackUserId, teamId: at.teamId, source: "reply", ref: null }, async (text) => void report.said.push(text));
  // A refusal ("already answered", "empty") is said; anything else went on.
  report.started = report.said.length === 0;
  return report;
}

// Owner, 17 Dec 2026: a delegate agent's typed answer to a phase agent's open
// question that offers no choices. Only that step's phase agent's question,
// and only while no card is newer than it.
async function typedAnswer(at: WebAt & { typed: string; phase: string }, report: RunReport): Promise<RunReport> {
  const open = await openQuestionRow(at.projectId);
  if (!open) {
    report.said.push("No question of a phase agent is open in this project. Nothing was answered.");
    return report;
  }
  if (!askedByStep(open.agent, at.phase)) {
    report.said.push(`The open question was asked by another step than ${at.phase}, which this answer was given for. Nothing was answered.`);
    return report;
  }
  if (open.options.length) {
    report.said.push("The open question offers choices: answer with one of them, copied exactly, as choice. Nothing was answered.");
    return report;
  }
  const ctx = webContext(at);
  await postRecord(ctx.slack.request, { channelId: at.channelId, threadTs: at.threadTs }, { text: `${at.name} answered the question:\n>${at.typed.replace(/\n/g, "\n>")}` }).catch(() => undefined);
  // The web reads the question as answered from the person row after it, as for the person's own reply.
  await recordRun({ kind: "person", projectKey: at.projectId, channel: "web", authorRef: isWebId(at.slackUserId) ? at.slackUserId : `slack:${at.teamId ?? ""}:${at.slackUserId}`, body: at.typed, structured: { name: at.name, stage: at.phase } });
  const begun = started(report);
  const done = handleRunRetry({ messageTs: at.threadTs, user: { id: at.slackUserId } }, ctx, { text: at.typed, answer: at.typed.slice(0, 500), report });
  return settle(report, begun, done);
}

// org-brain-ui #118: a reply that picks an option of the agent's open
// question answers it as the option's button does in Slack (TR-AR-03), so the
// agent's follow-up turn is read. Shared by a web reply and a delegate agent's answer.
async function answerOpenQuestion(at: WebAt, asked: NonNullable<Awaited<ReturnType<typeof openAgentQuestion>>>, report: RunReport) {
  const ctx = webContext(at);
  const post: Post = (payload) => postRecord(ctx.slack.request, { channelId: at.channelId, threadTs: at.threadTs }, payload);
  const actor = actorFor(at.slackUserId, { teamId: at.teamId ?? null, channelId: at.channelId, threadTs: at.threadTs });
  const begun = started(report);
  const done = runPhaseWork({
    slack: ctx.slack,
    channelId: at.channelId,
    threadTs: at.threadTs,
    ref: workRef("a", asked.interactionId),
    post,
    ack: null,
    work: async (status: StatusHandle | null) => {
      report.started = true;
      report.onStart?.();
      return deliverAnsweredPhase({ answer: asked, threadTs: at.threadTs, actor, post, readRegister: registerReader(createGateGithubClient), recordNotes: notesRecorder(createGateGithubClient), attachDocument: documentsIn({ teamId: at.teamId, channelId: at.channelId, threadTs: at.threadTs }), findPreview, status });
    },
  }).then(() => undefined);
  return settle(report, begun, done);
}

// The project's newest agent question, as a button answer, when the reply
// is one of its options and no card came after it; otherwise null.
// A phase agent's open question in the project: its latest question, while
// no card is newer than it; null otherwise.
async function openQuestionRow(projectId: string): Promise<{ agent: string; sessionId: string; interactionId: string; options: { id?: string; label?: string }[] } | null> {
  if (!databaseConfigured()) return null;
  const store = await platform();
  const question = await store.latestRunMessageOfKind(projectId, "question");
  const interactionId = String(question?.structured?.interactionId ?? "");
  const sessionId = String(question?.structured?.sessionId ?? interactionId.match(/^(.+)-ask-\d+$/)?.[1] ?? "");
  if (!question || !question.agent || question.agent === STEP_RUNNER || !interactionId || !sessionId) return null;
  const card = await store.latestRunMessageOfKind(projectId, "card");
  if (card && Number(card.seq) > Number(question.seq)) return null;
  return { agent: question.agent, sessionId, interactionId, options: (question.structured?.options ?? []) as { id?: string; label?: string }[] };
}

async function openAgentQuestion(projectId: string, text: string): Promise<{ kind: "phase-answer"; agent: string; sessionId: string; interactionId: string; optionId: string } | null> {
  const open = await openQuestionRow(projectId);
  if (!open) return null;
  const given = text.trim();
  const option = open.options.find((entry) => entry.id === given || entry.label === given);
  if (!option?.id) return null;
  return { kind: "phase-answer", agent: open.agent, sessionId: open.sessionId, interactionId: open.interactionId, optionId: String(option.id) };
}

// Org-brain-ui #125: whether a web reply sent while a card waits is a press
// on the open question's option. Files make it a typed message.
async function passesGateLock(at: { projectId: string; text: string; files: readonly unknown[] }): Promise<boolean> {
  if (at.files.length) return false;
  return Boolean(await openAgentQuestion(at.projectId, at.text).catch(() => null));
}

// The project's current step, when the step runner does it, or null.
async function webStepRunnerStep(projectId: string, known: Awaited<ReturnType<typeof loadOrchestratorProject>> | null | undefined = undefined): Promise<{ stage: string; workflow: string | null } | null> {
  const projectState = known !== undefined ? known : await loadOrchestratorProject(await createGateGithubClient(projectId), projectId).catch(() => null);
  if (!projectState) return null;
  const current = routeFor(projectState);
  const workflow = definitionOf(projectState)?.key ?? null;
  return current?.stage && (await onStepRunner(current.stage, projectId, workflow)) ? { stage: current.stage, workflow } : null;
}

// Try again on a step-runner step: a run that stopped starts again; a step
// with no run starts; a run that is working or asking is left as it is.
async function retryStepRunner(at: WebAt, step: { stage: string; workflow: string | null }, report: RunReport) {
  const store = await platform();
  const title = stepTitle(step.stage);
  const latest = await store.latestStepRun(at.projectId, step.stage);
  const request = webContext(at).slack.request;
  const post: Post = (payload) => postRecord(request, { channelId: at.channelId, threadTs: at.threadTs }, payload);
  try {
    if (!latest) {
      await startStepRunner({ teamId: at.teamId, channelId: at.channelId, threadTs: at.threadTs, userId: at.slackUserId, post }, { projectId: at.projectId, stage: step.stage, workflow: step.workflow });
      report.started = true;
      return report;
    }
    if (["failed", "timed-out", "disconnected", "not-started"].includes(latest.status)) {
      const again = await restartStepRun({ store, settings: stepRunnerSettings(), runId: latest.id, startedBy: at.slackUserId });
      const text = `:hourglass_flowing_sand: ${title}: started again by ${isWebId(at.slackUserId) ? at.name : `<@${at.slackUserId}>`} on Org Brain UI. This message shows how it goes; the result is posted in this thread.`;
      const sent = (await post({ text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] }).catch(() => null)) as { ts?: string } | null;
      await store.setStepStatus(again.id, { ts: sent?.ts ?? null, text });
      report.started = true;
      return report;
    }
    report.said.push(latest.status === "questions" ? `The ${title} step is waiting for answers to its questions. Answer the open question; nothing needs to start again.` : `The ${title} step is working now, so nothing was started again. Its result is posted when it is ready.`);
    return report;
  } catch (error) {
    report.said.push(`The ${title} step was not started again: ${error instanceof Error ? error.message : "it failed"}.`);
    return report;
  }
}
// The answer comes when the work has started or was refused; the work goes on.
function started(report: RunReport) {
  return new Promise<void>((resolve) => {
    report.onStart = resolve;
  });
}
async function settle(report: RunReport, begun: Promise<void>, done: Promise<unknown>) {
  await Promise.race([begun, done]);
  return { said: report.said, started: report.started, work: report.started ? done : undefined };
}

// Owner, 2026-12-10 (org-brain-ui #16): the files on a reply in a project's
// thread are read, kept on the project's replies branch, and given to the
// agent with the reply. Files that cannot be read are named to the person
// privately; the reply still goes on.
async function replyWithFiles(ctx: CardContext, at: { message: { text?: string | null; attachments?: readonly Record<string, any>[]; author?: { userId?: string | null } }; projectId: string | null; threadTs: string }) {
  const text = at.message.text ?? "";
  const files = at.message.attachments ?? [];
  if (!files.length || !at.projectId) return text;
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = at.message.author?.userId ?? "";
  const tell = (line: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs: at.threadTs }, me, line).catch(() => undefined);
  const picked = pickReplyFiles(files);
  const refused = [...picked.refused];
  const read: { name: string; text: string }[] = [];
  const token = picked.accepted.length ? await slackBotToken(ctx.slack.teamId ?? undefined) : null;
  for (const file of picked.accepted) {
    const got = await downloadReplyFile({ file: { name: file.name, url: file.url ?? file.url_private_download ?? file.url_private, size: file.size }, token });
    if (got.ok) read.push({ name: got.name, text: got.text });
    else refused.push({ name: got.name, reason: got.reason });
  }
  let stored: { path: string; name: string; text: string }[] = [];
  if (read.length) {
    try {
      const client = await createGateGithubClient(at.projectId);
      const repository = (await client.request("GET", `/repos/${client.owner}/${client.repo}`)) as { default_branch?: string } | null;
      stored = await storeReplyFiles(client, { projectId: at.projectId, files: read, by: me ? `slack:${me}` : "", baseBranch: repository?.default_branch ?? "main" });
    } catch (error) {
      refused.push(...read.map((file) => ({ name: file.name, reason: `it could not be kept in the project's repository (${error instanceof Error ? error.message.slice(0, 120) : "it failed"})` })));
    }
  }
  const notice = refusedFilesNotice(refused);
  if (notice) await tell(notice);
  return withReplyFiles(text, stored);
}

// The work a reply in a project's thread starts: it continues or starts the
// step's agent session and posts what comes back. A typed reply and Try again
// on a failed run (owner, 2026-12-09, #364) both use it.
type HopInput = Parameters<typeof handleSpecificationInbound>[0];
function phaseHop({ ctx, projectState, text, threadMessages, actor, threadTs, postInThread, startOverWhenUnreadable = false }: { ctx: CardContext; projectState: HopInput["projectState"]; text: string; threadMessages: HopInput["threadMessages"]; actor: HopInput["actor"]; threadTs: string; postInThread: (payload: { text: string; blocks?: readonly Record<string, unknown>[]; threadTs?: string | null }) => Promise<unknown>; startOverWhenUnreadable?: boolean }) {
  return async (status: StatusHandle | null) => {
    const outcome = await handleSpecificationInbound({
      projectState,
      text,
      threadMessages,
      actor,
      startAgent: startPhaseAgent,
      continueAgent: continuePhaseSession,
      readReply: readPhaseReply,
      startOverWhenUnreadable,
      recordSession: async (record: { pr?: number; projectId?: string | null; repo?: string | null }) => rememberPhaseSession(await createGateGithubClient({ projectId: record.projectId ?? null, repo: record.repo ?? null }), Number(record.pr), record),
    });
    // Owner, 2026-12-04 (option A): a "continue" reads on from the
    // run's own status, which then takes over from this message's
    // working notice. If another check moved the run on meanwhile,
    // nothing is posted.
    let runStatus = status;
    const resume = (outcome as { resume?: Record<string, any> | null }).resume ?? null;
    if (resume?.messageTs && outcome.invoked?.sessionId) {
      runStatus = await adoptRunStatus({
        slack: (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body),
        channelId: ctx.slack.channelId,
        threadTs,
        sessionId: outcome.invoked.sessionId,
        resume,
        ack: status,
      });
      if (!runStatus) return;
    }
    await deliverPhaseOutput({
      binding: outcome.binding,
      reply: outcome.reply,
      question: outcome.question,
      cards: outcome.cards,
      ended: outcome.ended,
      nextIndex: outcome.nextIndex,
      failed: outcome.failed ?? null,
      activity: outcome.activity ?? null,
      status: runStatus,
      work: (outcome as { work?: number }).work ?? 0,
      actor,
      agent: outcome.invoked?.agent,
      sessionId: outcome.invoked?.sessionId,
      threadTs,
      post: postInThread,
      readRegister: registerReader(createGateGithubClient),
      recordNotes: notesRecorder(createGateGithubClient),
      attachDocument: documentsIn({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs }),
      findPreview,
      threadMessages,
    });
  };
}

// Owner, 2026-12-07 (plan #347): "@karant.ai /help". The answer is fixed
// text chosen by where the message was written (lib/help.mjs), told to the
// person who asked and nobody else. No agent runs and nothing is changed.
type HelpMessage = { ts: string; text?: string | null; channelId: string; threadTs?: string | null; author?: { userId?: string | null } };
// The one model call of the top-level router (lib/top-router.mjs). It runs
// on the agents' own model route; a failure is the Failed reply, never a
// call to another provider (owner, 2026-12-10).
async function routerModelCall(prompt: string): Promise<string> {
  const result = await generateText({ model: process.env.KARANT_ROUTER_MODEL ?? DEFAULT_MODEL.id, prompt, maxOutputTokens: 200 });
  return result.text;
}

// An R3 reply: one line, the alternatives as buttons, only for the asker.
async function answerRouted(ctx: CardContext, message: { channelId: string; ts: string; threadTs?: string | null; author?: { userId?: string | null } }, routed: { decision: string; reason: string; project?: string | null }) {
  const reply = routeReply(routed, { text: String((message as { text?: string }).text ?? ""), ref: routed.decision === "failed" ? workRef("m", message.ts) : null });
  if (!reply) return;
  const isTopLevel = !message.threadTs || message.threadTs === message.ts;
  await Promise.resolve(whisperCard((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: message.channelId, threadTs: isTopLevel ? null : message.threadTs ?? null }, message.author?.userId ?? "", reply)).catch((error: unknown) => console.error(`[router] reply ${error instanceof Error ? error.message : "failed"}`));
}

// R3's seventh decision, answer (owner, 2026-12-15): a question about
// karant.ai, answered privately from the help texts and the organization's
// member list. It reads only; a failed answer is the Failed reply.
async function helpAnswerModelCall(prompt: string): Promise<string> {
  const result = await generateText({ model: process.env.KARANT_ROUTER_MODEL ?? DEFAULT_MODEL.id, prompt, maxOutputTokens: 500 });
  return result.text;
}
async function answerQuestionPrivately(ctx: CardContext, message: { channelId: string; ts: string; threadTs?: string | null; text?: string; author?: { userId?: string | null } }) {
  const me = message.author?.userId ?? "";
  const where = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: me };
  let outcome: Awaited<ReturnType<typeof answerQuestion>>;
  try {
    const overview = await orgSettings.overview(where);
    const mine = overview.members.find((member: { slackId: string }) => member.slackId === me) ?? null;
    const admin = (await mayAct(where, "org.manage_members")).allowed;
    const help = topLevelHelp({
      organization: overview.organization.name,
      role: mine?.role ?? null,
      admin,
      canStart: (await mayAct(where, "project.create")).allowed,
      workflows: definitionsFor({ admin: (await mayAct(where, "debug.start")).allowed }).filter((definition) => definition.available).map((definition) => ({ title: definition.title, summary: definition.summary })),
    });
    outcome = await answerQuestion({ question: String(message.text ?? ""), facts: helpFacts({ help, asker: me, members: overview.members }), answer: helpAnswerModelCall });
  } catch (error) {
    outcome = { ok: false, reason: error instanceof Error ? error.message.split(" ").slice(0, 15).join(" ") : "the answer did not finish" };
  }
  if (!outcome.ok) return answerRouted(ctx, message, { decision: "failed", reason: outcome.reason });
  const isTopLevel = !message.threadTs || message.threadTs === message.ts;
  await Promise.resolve(whisperCard((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: message.channelId, threadTs: isTopLevel ? null : message.threadTs ?? null }, me, answerReply(outcome.text))).catch((error: unknown) => console.error(`[router] answer ${error instanceof Error ? error.message : "failed"}`));
}

// The R3 buttons: Start a project shows the menu, Help the top-level help,
// Try again routes the same message once more.
async function handleRouteAction(action: { actionId?: string; value?: string; user: { id: string } }, ctx: CardContext & { thread: { refresh: () => Promise<unknown>; recentMessages?: readonly Record<string, any>[] } }) {
  const me = action.user.id;
  const asker = { teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userId: me };
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const message = { channelId: ctx.slack.channelId, ts: String(Date.now() / 1000), threadTs: null, author: { userId: me }, text: String(action.value ?? "") };
  try {
    if (action.actionId === ROUTE_ACTIONS.menu) {
      const [canStart, canSettings] = await Promise.all([mayAct(asker, "project.create"), mayAct(asker, "org.manage_members")]);
      const view = await orgSettings.overview(asker);
      const menu = menuCard({ asker: me, organization: view.organization, canStart: canStart.allowed, canSettings: canSettings.allowed });
      if (menu) await postRecord(request, { channelId: ctx.slack.channelId, threadTs: null }, menu);
      else await whisper(request, { channelId: ctx.slack.channelId, threadTs: null }, me, NOTHING_TO_START).catch(() => undefined);
      return;
    }
    if (action.actionId === ROUTE_ACTIONS.help) return void (await answerHelp(ctx, message));
    const mayCreate = await mayAct(asker, "project.create");
    const routed = await routeTopLevel({ text: message.text, projectRequest: isProjectRequest(message.text, { hasFile: false, named: Boolean(namedDefinition(message.text)) }), mayCreate, classify: routerModelCall });
    trace({ thread: "top", step: "routed", to: `r3:${routed.decision}`, via: routed.via, retry: true });
    if (routed.decision === "start") return void (await whisper(request, { channelId: ctx.slack.channelId, threadTs: null }, me, "This one is a project request. Mention me again with it in the channel to start the setup.").catch(() => undefined));
    if (routed.decision === "answer") return void (await answerQuestionPrivately(ctx, message));
    await answerRouted(ctx, message, routed);
  } catch (error) {
    console.error(`[router] action ${error instanceof Error ? error.message : "failed"}`);
  }
}

async function answerHelp(ctx: CardContext & { thread: { refresh: () => Promise<unknown>; recentMessages?: readonly Record<string, any>[] } }, message: HelpMessage) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = message.author?.userId ?? "";
  const where = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: me };
  const isTopLevel = !message.threadTs || message.threadTs === message.ts;
  const threadTs = isTopLevel ? null : (ctx.slack.threadTs ?? message.threadTs ?? null);
  let text: string;
  if (isTopLevel) {
    const overview = await orgSettings.overview(where);
    const mine = overview.members.find((member: { slackId: string }) => member.slackId === me) ?? null;
    const admin = (await mayAct(where, "org.manage_members")).allowed;
    text = topLevelHelp({
      organization: overview.organization.name,
      role: mine?.role ?? null,
      admin,
      canStart: (await mayAct(where, "project.create")).allowed,
      workflows: definitionsFor({ admin: (await mayAct(where, "debug.start")).allowed }).filter((definition) => definition.available).map((definition) => ({ title: definition.title, summary: definition.summary })),
    });
  } else {
    // Owner, 2026-12-09: the whole thread, with each message's own text.
    let messages: readonly Record<string, any>[] = [];
    try {
      messages = threadTs ? (await readWholeThreadWithin({ request, channelId: message.channelId, threadTs })).messages : [];
    } catch {
      messages = [];
    }
    const projectId = projectIdFromThread(messages);
    if (!projectId) {
      const setup = await projectSetup.view(where, threadTs ?? "").catch(() => null);
      text = setup?.setup
        ? setupHelp({ step: setup.setup.step, status: setup.setup.status, starter: setup.starter, asker: me })
        : "*karant.ai help*\nThis thread is not a project's. Mention me at the top level of the channel to start a project, or write `@karant.ai /help` there.";
    } else {
      const project = await loadOrchestratorProject(await createGateGithubClient(projectId), projectId).catch(() => null);
      const definition = project ? definitionOf(project) : null;
      // The step the project is at, also one no agent runs (UI/UX design).
      const stage = project ? routeFor(project)?.stage ?? null : null;
      let waiting = null;
      try {
        waiting = await waitingCard({ registry: cardRegistry(), createClient: createGateGithubClient, channelId: message.channelId, threadTs });
      } catch {
        waiting = null;
      }
      const bound = phaseSessionFromThread(messages);
      const run = bound?.sessionId ? pendingResume(messages, bound.sessionId) : null;
      const plan = stage ? await approvalPlanFor({ projectId, stage, teamId: ctx.slack.teamId ?? null, channelId: message.channelId }) : null;
      // Issue #376: on the UI/UX step, help says whether the designer is
      // drawing or stopped, from its latest run.
      const design = stage === "uiux" && !waiting && databaseConfigured() ? await (await platform()).latestDesignRun(projectId).catch(() => null) : null;
      const designState = !design ? null : ["started", "inputs-read"].includes(design.status) ? "designing" : ["not-started", "disconnected", "timed-out"].includes(design.status) || (design.status === "failed" && design.error !== "started again") ? "design-stopped" : null;
      text = projectHelp({
        projectId,
        workflow: definition?.title ?? null,
        steps: (definition?.phases ?? []).map((phase) => phase.stage),
        stage,
        state: waiting ? "decision" : designState ?? (run ? (run.stalled ? "stalled" : "running") : "idle"),
        approvers: plan?.approvers ?? [],
        asker: me,
      });
    }
  }
  await tellOnePerson(request, { channelId: ctx.slack.channelId, threadTs, replyTs: message.ts }, me, text);
}

// Plan #347: Start the design again, under a UI/UX design run that sent
// nothing back. Anyone who may reply in the project's thread may press it.
async function handleDesignRestart(restart: { run: string; project: string }, action: { messageTs?: string; user: { id: string } }, ctx: CardContext) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = action.user.id;
  const threadTs = ctx.slack.threadTs ?? action.messageTs ?? null;
  const tell = (text: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs }, me, text).catch(() => undefined);
  const may = await mayAct({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: me }, "thread.reply", restart.project);
  if (!may.allowed) return void (await tell(`I can't act on that: ${may.reason ?? "you don't have permission here"}.`));
  if (!(await actedForPress({ action: "design.restart", channel: "slack", teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userRef: me, projectKey: restart.project, subject: { designRun: restart.run, step: "uiux" }, producedRun: restart.run }))) return void (await tell(ACTED_FOR_TOLD));
  try {
    const store = await platform();
    const again = await restartDesignRun({ store, settings: designerSettings(), runId: restart.run, startedBy: me });
    // The notice that was clicked becomes the new run's status message.
    if (action.messageTs) await store.setDesignStatus(again.id, { ts: action.messageTs });
    trace({ thread: threadTs, project: restart.project, step: "design-run", result: "restarted" });
    if (action.messageTs) await reviseRecord(request, { channelId: ctx.slack.channelId }, action.messageTs, { text: `UI/UX design started again by <@${me}>.`, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text: `UI/UX design started again by <@${me}>. Its result is posted in this thread.` }] }] });
  } catch (error) {
    await tell(`The design was not started again: ${error instanceof Error ? error.message : "it failed"}.`);
  }
}

// Owner, 2026-12-10: an answer to a step runner's question, pressed on its
// card or replied in the thread. Anyone who may reply in the project's
// thread may answer; the first answer counts, and it goes to the project's
// decision log (CD-031). After the last answer of a round the step runner
// goes on with them (lib/step-runs.mjs recordStepAnswer).
async function answerStepQuestion(question: Record<string, any>, given: { answer: string; userId: string; teamId: string | null; source: "button" | "reply"; ref: string | null }, tell: (text: string) => Promise<unknown>) {
  const store = await platform();
  const done = await recordStepAnswer({ store, settings: stepRunnerSettings(), question, answer: given.answer, responder: given.userId, post: postToRun, edit: editInRun });
  trace({ thread: question.thread_ts, project: question.project_key, step: "step-answer", stage: question.stage, result: done.status, by: given.userId });
  if (done.status === "already-answered") return void (await tell("This question was already answered; the first answer counts. Your answer was not used."));
  if (done.status === "empty") return void (await tell("That answer was empty, so it was not used. Press an option or reply with your answer."));
  try {
    const record = decisionRecord({ projectId: question.project_key, step: question.stage, question: question.question, answer: given.answer, userId: given.userId, teamId: given.teamId, at: new Date(), source: given.source, ref: given.ref });
    await logInBackground(record, null, (payload) => postToRun({ channel_id: question.channel_id, thread_ts: question.thread_ts, workspace_id: given.teamId ?? "" }, payload as { text: string }));
  } catch {
    // The answer stands even when it cannot be logged.
  }
}

async function handleStepAnswer(choice: { question: string; option: number }, action: { messageTs?: string; user: { id: string } }, ctx: CardContext) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = action.user.id;
  const threadTs = ctx.slack.threadTs ?? action.messageTs ?? null;
  const tell = (text: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs }, me, text).catch(() => undefined);
  try {
    const store = await platform();
    const question = await store.stepQuestion(choice.question);
    if (!question) return void (await tell("This question is not known any more. Nothing was recorded."));
    const may = await mayAct({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: me }, "thread.reply", question.project_key);
    if (!may.allowed) return void (await tell(`I can't act on that: ${may.reason ?? "you don't have permission here"}.`));
    const answer = optionAnswer(question, choice.option);
    if (!answer) return void (await tell("That option is not one of the question's options. Nothing was recorded."));
    const typeIt = optionNeedsText(question, choice.option);
    if (typeIt) return void (await tell(typeIt));
    if (!(await actedForPress({ action: "run.answer", channel: "slack", teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userRef: me, projectKey: question.project_key, subject: { question: String(question.id ?? choice.question), step: question.stage ?? null, choice: answer }, producedStep: question.stage ?? null }))) return void (await tell(ACTED_FOR_TOLD));
    await answerStepQuestion(question, { answer, userId: me, teamId: ctx.slack.teamId ?? null, source: "button", ref: action.messageTs ?? null }, tell);
  } catch (error) {
    await tell(`Your answer was not recorded: ${error instanceof Error ? error.message : "it failed"}. Press it again in a minute.`);
  }
}

// Owner, 2026-12-10: Start the step again, under a step run that stopped.
// Anyone who may reply in the project's thread may press it.
async function handleStepRestart(restart: { run: string; project: string }, action: { messageTs?: string; user: { id: string } }, ctx: CardContext) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const me = action.user.id;
  const threadTs = ctx.slack.threadTs ?? action.messageTs ?? null;
  const tell = (text: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs }, me, text).catch(() => undefined);
  const may = await mayAct({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: me }, "thread.reply", restart.project);
  if (!may.allowed) return void (await tell(`I can't act on that: ${may.reason ?? "you don't have permission here"}.`));
  // W1-3: Start the step again is Try again on a step the step runner does.
  if (!(await actedForPress({ action: "run.retry", channel: "slack", teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userRef: me, projectKey: restart.project, subject: { stepRun: restart.run }, producedRun: restart.run }))) return void (await tell(ACTED_FOR_TOLD));
  try {
    const store = await platform();
    const again = await restartStepRun({ store, settings: stepRunnerSettings(), runId: restart.run, startedBy: me });
    const title = stepTitle(again.stage);
    trace({ thread: threadTs, project: restart.project, step: "step-run", stage: again.stage, result: "restarted" });
    // The notice that was clicked becomes the new run's status message.
    if (action.messageTs) {
      const text = `:hourglass_flowing_sand: ${title}: started again by <@${me}>. This message shows how it goes; the result is posted in this thread.`;
      await reviseRecord(request, { channelId: ctx.slack.channelId }, action.messageTs, { text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] });
      await store.setStepStatus(again.id, { ts: action.messageTs, text });
    }
  } catch (error) {
    await tell(`The step was not started again: ${error instanceof Error ? error.message : "it failed"}.`);
  }
}

// Owner, 2026-12-10: a message in the thread of a step the step runner
// does reaches no model. It answers the question asked in this thread;
// while the step runner works, the sender is told so privately; a mention
// starts the step when it has no run yet.
// say: where the sender is told things; the web passes its own (org-brain-ui #104).
async function threadToStepRunner(at: { ctx: CardContext; teamId: string | null; text: string; ts: string; userId: string; mentioned: boolean; projectId: string; stage: string; workflow: string | null; threadTs: string; post: Post; say?: (text: string) => void }) {
  const request = (method: string, body: Record<string, unknown>) => at.ctx.slack.request(method, body);
  const tell = (text: string) => (at.say ? Promise.resolve(at.say(text)) : whisper(request, { channelId: at.ctx.slack.channelId, threadTs: at.threadTs }, at.userId, text).catch(() => undefined));
  const title = stepTitle(at.stage);
  const store = await platform();
  const question = await store.openStepQuestion({ channelId: at.ctx.slack.channelId, threadTs: at.threadTs });
  if (question && question.project_key === at.projectId && question.stage === at.stage) {
    const answer = at.text.replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/gu, " ").replace(/\s+/g, " ").trim();
    await answerStepQuestion(question, { answer, userId: at.userId, teamId: at.teamId, source: "reply", ref: at.ts }, tell);
    return "answered";
  }
  const latest = await store.latestStepRun(at.projectId, at.stage);
  if (!latest) {
    if (!at.mentioned) return "ignored";
    await startStepRunner({ teamId: at.teamId, channelId: at.ctx.slack.channelId, threadTs: at.threadTs, userId: at.userId, post: at.post, ts: at.ts }, { projectId: at.projectId, stage: at.stage, workflow: at.workflow });
    return "started";
  }
  if (["started", "inputs-read", "reported"].includes(latest.status)) {
    await tell(`The step runner is working on the ${title} now, so your message was not passed on. It asks its questions in this thread, one at a time; once the approval card is posted, use Request revision on the card to change the result.`);
    return "working";
  }
  if (["failed", "timed-out", "disconnected", "not-started"].includes(latest.status)) {
    await tell(`The ${title} step stopped (${String(latest.error || latest.status).slice(0, 200)}), so your message was not passed on. Press Start the step again on its notice in this thread.`);
    return "stopped";
  }
  await tell(`Nothing in the ${title} step takes a message right now, so yours was not passed on. Use the buttons on the newest card or notice above, or write \`@karant.ai /help\` to see where the project is and who acts next.`);
  return "nothing";
}

// A message that is only a mention of the app, with nothing after it.
function isBareMention(text: string | null | undefined) {
  return withoutMentions(String(text ?? "").replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/gu, " ")) === "";
}

// CD-045: a click on the access card, the approver cards, or the approval
// rules switch. The permission is asked at every click.
type CardContext = { slack: { request: (method: string, body: Record<string, unknown>) => Promise<unknown>; teamId?: string | null; channelId: string; threadTs?: string | null } };

async function cardBlocks(ctx: CardContext, messageTs: string): Promise<Record<string, any>[] | null> {
  const found = (await ctx.slack.request("conversations.replies", { channel: ctx.slack.channelId, ts: ctx.slack.threadTs ?? messageTs, latest: messageTs, oldest: messageTs, inclusive: true, limit: 1 })) as { messages?: { ts?: string; blocks?: Record<string, any>[] }[] } | null;
  return found?.messages?.find((message) => message.ts === messageTs)?.blocks ?? null;
}

// People's names for a dropdown or a button, which cannot show a mention.
async function slackNames(ctx: CardContext, ids: readonly (string | null)[]) {
  const names: Record<string, string> = {};
  for (const id of [...new Set(ids.filter((entry): entry is string => Boolean(entry)))].slice(0, 100)) {
    try {
      const info = (await ctx.slack.request("users.info", { user: id })) as { ok?: boolean; user?: { real_name?: string; name?: string } } | null;
      const name = info?.user?.real_name || info?.user?.name;
      if (info?.ok && name) names[id] = name;
    } catch {
      // The id is shown instead.
    }
  }
  return names;
}

// The waiting approval card of a phase follows a change of its approvers.
async function refreshGateCard(ctx: CardContext, threadTs: string, projectId: string, stage: string) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const found = (await request("conversations.replies", { channel: ctx.slack.channelId, ts: threadTs, limit: 200 })) as { messages?: { ts?: string; text?: string; blocks?: Record<string, any>[] }[] } | null;
  const card = [...(found?.messages ?? [])].reverse().find((message) => {
    const target = gateCardTarget({ blocks: message.blocks ?? [] });
    return target?.projectId === projectId && target.stage === stage;
  });
  if (!card?.ts || !card.blocks) return;
  const plan = await approvalPlanFor({ projectId, stage, teamId: ctx.slack.teamId ?? null, channelId: ctx.slack.channelId });
  if (plan) await reviseRecord(request, { channelId: ctx.slack.channelId }, card.ts, { text: card.text ?? "", blocks: withApprovers(card.blocks, { plan, projectId, stage }) });
}

// Plan #347: a click on the top-level menu or on an Organization settings
// card. Only the person the card was posted for can use it, and what they
// may do is asked again at every click, so an old card never does more than
// the person may do now.
const ADDING: string[] = [SETTINGS.add, SETTINGS.pickPerson, SETTINGS.pickNewRole, SETTINGS.saveAdd];
function settingsPermission(kind: string) {
  if (kind === SETTINGS.connections) return "org.manage_integrations";
  if (([SETTINGS.pickRole, SETTINGS.saveRole, SETTINGS.definitions, SETTINGS.pickDefinition, SETTINGS.toggleStage, SETTINGS.toggleAction, SETTINGS.saveDefinition] as string[]).includes(kind)) return "org.manage_roles";
  return "org.manage_members";
}

// The people of the Slack workspace who are not members yet, for the "Add a person" card.
async function workspacePeople(ctx: CardContext, members: readonly { slackId: string }[]) {
  const listed = (await ctx.slack.request("users.list", { limit: 200 })) as { ok?: boolean; members?: { id?: string; deleted?: boolean; is_bot?: boolean; real_name?: string; name?: string }[] } | null;
  const taken = new Set(members.map((member) => member.slackId));
  return (listed?.members ?? [])
    .filter((person) => person.id && !person.deleted && !person.is_bot && person.id !== "USLACKBOT" && !taken.has(person.id))
    .map((person) => ({ slackId: person.id as string, name: person.real_name || person.name || null }))
    .sort((a, b) => String(a.name ?? a.slackId).localeCompare(String(b.name ?? b.slackId)));
}

async function handleSettings(step: NonNullable<ReturnType<typeof settingsAction>>, action: { messageTs?: string; user: { id: string } }, ctx: CardContext) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const where = { teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userId: action.user.id };
  const card = action.messageTs;
  const tell = (text: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, action.user.id, text).catch(() => undefined);
  const show = (payload: { text: string; blocks: Record<string, unknown>[] }) => reviseRecord(request, { channelId: ctx.slack.channelId }, card ?? "", payload);
  if (!policy || !card) return;
  // A dropdown click carries only what was chosen: the rest is on its card.
  const open = step.fromCard ? settingsState(await cardBlocks(ctx, card)) : null;
  const asker = step.asker ?? open?.asker ?? null;
  if (!asker) return;
  if (asker !== action.user.id) return void (await tell(notYours(asker)));
  trace({ thread: ctx.slack.threadTs ?? card, step: "settings", kind: step.kind });
  const me = action.user.id;
  try {
    if (step.kind === MENU.cancel) return void (await show(settingsRecord(`Closed by <@${me}>. Nothing was changed.`)));
    if (step.kind === MENU.start) {
      const may = await mayAct(where, "project.create");
      if (!may.allowed) return void (await tell("Only a member whose role includes starting a project can do this. Ask an organization admin. Nothing was started."));
      // Plan #347: the menu message becomes the project's first message in
      // the channel, and the setup goes on in the thread under it.
      await projectSetup.open(where, card);
      await show(projectLine({ starter: me, step: 1, what: "connections", waiting: false }));
      await checkSetupConnections(ctx, { asker: me, threadTs: card, cardTs: null });
      return;
    }
    const may = await mayAct(where, settingsPermission(step.kind));
    if (!may.allowed) {
      return void (await tell(ADDING.includes(step.kind) ? "Only an organization admin can add people. Ask an admin to invite this person." : "Only an organization admin can use Organization settings. Nothing was changed."));
    }
    const view = await orgSettings.overview(where);
    const organization = view.organization;
    const names = () => slackNames(ctx, view.members.map((member) => member.slackId));
    const memberOf = (slackId: string | null | undefined) => view.members.find((member) => member.slackId === slackId) ?? null;

    switch (step.kind) {
      case MENU.settings:
      case SETTINGS.home:
        return void (await show(settingsCard({ asker, organization })));
      case SETTINGS.close:
        return void (await show(settingsRecord(`Organization settings of ${organization.name} closed by <@${me}>.`)));
      case SETTINGS.members:
        return void (await show(membersCard({ asker, organization, members: view.members, names: await names() })));
      case SETTINGS.pickMember: {
        const member = memberOf(step.selected ?? step.member);
        if (!member) return void (await tell("That person is not a member any more. Open Members and roles again."));
        return void (await show(memberCard({ asker, organization, member })));
      }
      case SETTINGS.pickRole: {
        const member = memberOf(open?.member);
        if (!member) return;
        return void (await show(memberCard({ asker, organization, member, picked: step.selected ?? null })));
      }
      case SETTINGS.saveRole: {
        const member = memberOf(step.member);
        if (!member) return void (await tell("That person is not a member any more. Nothing was changed."));
        if (!step.role) return void (await tell("Choose a role first, then press Save."));
        const done = await orgSettings.setRole(where, member.slackId, step.role);
        if (!done.changed) return void (await show(settingsRecord(`<@${member.slackId}> is already ${jobRoleTitle(done.role)} in ${organization.name}. Nothing was changed.`)));
        return void (await show(settingsRecord(
          `:white_check_mark: <@${member.slackId}> is now ${jobRoleTitle(done.role)} in ${organization.name}${done.before ? ` (was ${jobRoleTitle(done.before)})` : ""}. Changed by <@${me}>.`,
          "Nothing is granted by this. On each project, whoever edits its approvals decides which steps they may approve. Anything allowed before that the new role is not eligible for stops at once.",
        )));
      }
      case SETTINGS.admin: {
        const member = memberOf(step.member);
        if (!member) return void (await tell("That person is not a member any more. Nothing was changed."));
        await orgSettings.setAdmin(where, member.slackId, step.admin === true);
        const again = (await orgSettings.overview(where)).members.find((entry) => entry.slackId === member.slackId) ?? member;
        return void (await show(memberCard({ asker, organization, member: again, picked: step.role ?? null })));
      }
      case SETTINGS.remove: {
        const member = memberOf(step.member);
        if (!member) return void (await tell("That person is not a member any more. Nothing was changed."));
        return void (await show(removeConfirmCard({ asker, organization, member })));
      }
      case SETTINGS.removeYes: {
        if (!step.member) return;
        await orgSettings.remove(where, step.member);
        return void (await show(settingsRecord(`:white_check_mark: <@${step.member}> is no longer a member of ${organization.name}. Removed by <@${me}>.`)));
      }
      case SETTINGS.add:
        return void (await show(addPersonCard({ asker, organization, candidates: await workspacePeople(ctx, view.members) })));
      case SETTINGS.pickPerson:
        return void (await show(addPersonCard({ asker, organization, candidates: await workspacePeople(ctx, view.members), picked: step.selected ?? null, role: open?.role ?? null })));
      case SETTINGS.pickNewRole:
        return void (await show(addPersonCard({ asker, organization, candidates: await workspacePeople(ctx, view.members), picked: open?.person ?? null, role: step.selected ?? null })));
      case SETTINGS.saveAdd: {
        if (!step.person || !step.role) return void (await tell("Choose a person and a role first, then press Add."));
        const done = await orgSettings.add(where, step.person, step.role);
        // Org brain #449, step 6: the new member gets their sign-in link for
        // Org Brain UI, privately. It never holds up the adding.
        await sendLinkTo(ctx, step.person).catch((error) => console.error(`[sign-in-links] ${error instanceof Error ? error.message : "failed"}`));
        return void (await show(settingsRecord(`:white_check_mark: <@${step.person}> is now in ${organization.name} as ${jobRoleTitle(done.role)}. Added by <@${me}>.`, "Whoever edits a project's approvals can now put them on that project.")));
      }
      case SETTINGS.definitions:
        return void (await show(definitionsCard({ asker, organization })));
      case SETTINGS.pickDefinition: {
        const definition = view.definitions.find((entry) => entry.role === step.selected);
        if (!definition) return;
        return void (await show(definitionCard({ asker, organization, role: definition.role, stages: definition.stages, actions: definition.actions })));
      }
      case SETTINGS.toggleStage:
      case SETTINGS.toggleAction:
        if (!step.role) return;
        return void (await show(definitionCard({ asker, organization, role: step.role, stages: step.stages ?? [], actions: step.actions ?? [] })));
      case SETTINGS.saveDefinition: {
        if (!step.role) return;
        const done = await orgSettings.define(where, step.role, step.stages ?? [], step.actions ?? []);
        return void (await show(settingsRecord(`:white_check_mark: Role ${done.definition.title} in ${organization.name} saved by <@${me}>. ${definitionWords(done.definition)}`, "It applies to every project at once. Nobody is allowed a step by this: that is done on each project.")));
      }
      case SETTINGS.connections: {
        await show(checkingCard({ organization }));
        const checked = await orgSettings.connections(where);
        return void (await show(connectionsCard({ asker, organization, lines: checked.lines })));
      }
      default:
        return;
    }
  } catch (error) {
    await tell(`That did not work: ${error instanceof Error ? error.message : "it failed"}. Nothing else was changed.`);
  }
}

async function handleAccess(step: NonNullable<ReturnType<typeof accessAction>>, action: { messageTs?: string; user: { id: string } }, ctx: CardContext) {
  const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
  const where = { teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userId: action.user.id };
  const threadTs = ctx.slack.threadTs ?? action.messageTs ?? "";
  const card = action.messageTs;
  const tell = (text: string) => whisper(request, { channelId: ctx.slack.channelId, threadTs }, action.user.id, text).catch(() => undefined);
  const show = (payload: { text: string; blocks: Record<string, unknown>[] }) => reviseRecord(request, { channelId: ctx.slack.channelId }, card ?? "", payload);
  if (!policy || !card) return;
  trace({ thread: threadTs, step: "access", kind: step.kind });
  try {
    // CD-049 (owner, 19 Dec 2026): the approval rules switch is gone. A click on one
    // of its old cards changes nothing and says so.
    if (step.kind === RULES_RETIRED) return void (await show(accessRecord(RULES_GONE)));

    // The access cards. A dropdown or radio click carries only its own
    // value, so the project and the open choices are read from its card.
    const fromCard = [ACCESS.pickAdd, ACCESS.pickRemove, ACCESS.pickPhase, ACCESS.rule].includes(step.kind) ? await cardBlocks(ctx, card) : null;
    const open = fromCard ? approverState(fromCard) : null;
    const projectId = step.projectId ?? open?.projectId ?? cardProject(fromCard);
    if (!projectId) return;
    const may = await mayAct(where, "project.manage_access", projectId);
    if (!may.allowed) return void (await tell(`I can't act on that: ${may.reason ?? "you don't have permission here"}.`));
    const view = await projectAccess.view(where, projectId);
    const names = () => slackNames(ctx, [...view.members.map((member) => member.slackId), ...view.candidates.map((person) => person.slackId)]);
    const post = (payload: { text: string; blocks: Record<string, unknown>[] }) => postRecord(request, { channelId: ctx.slack.channelId, threadTs }, payload);

    switch (step.kind) {
      // "Name approvers" on a blocked approval card: that card stays as it is.
      case ACCESS.open:
        return void (await post(step.stage ? approversCard(view, { stage: step.stage, names: await names() }) : accessCard(view, { manage: true })));
      case ACCESS.home:
        return void (await show(accessCard(view, { manage: true })));
      case ACCESS.done:
        return void (await show(accessRecord(`Access to ${projectId}: ${view.members.length} member${view.members.length === 1 ? "" : "s"}, ${view.stages.filter((stage) => stage.approvers.length > 0).length} of ${view.stages.length} phases have approvers.`)));
      case ACCESS.add:
        return void (await show(addMemberCard(view, { names: await names() })));
      case ACCESS.pickAdd:
        return void (await show(addMemberCard(view, { picked: step.selected ?? null, names: await names() })));
      case ACCESS.remove:
        return void (await show(removeMemberCard(view, { names: await names() })));
      case ACCESS.pickRemove:
        return void (await show(removeMemberCard(view, { picked: step.selected ?? null, names: await names() })));
      case ACCESS.saveAdd:
      case ACCESS.saveRemove: {
        if (!step.pick) return void (await tell("Choose a person first."));
        const adding = step.kind === ACCESS.saveAdd;
        const after = adding ? await projectAccess.addMember(where, projectId, step.pick) : await projectAccess.removeMember(where, projectId, step.pick);
        await show(accessRecord(`<@${action.user.id}> ${adding ? "added" : "removed"} <@${step.pick}> ${adding ? "to" : "from"} ${projectId}.`));
        return void (await post(accessCard(after, { manage: true })));
      }
      case ACCESS.approvers:
        return void (await show(phaseCard(view)));
      case ACCESS.pickPhase:
        return void (await show(approversCard(view, { stage: step.selected ?? null, names: await names() })));
      case ACCESS.toggle:
        return void (await show(approversCard(view, { stage: step.stage ?? null, picked: step.picked ?? [], rule: step.rule ?? null, names: await names() })));
      case ACCESS.rule:
        return void (await show(approversCard(view, { stage: open?.stage ?? null, picked: open?.picked ?? [], rule: step.selected ?? null, names: await names() })));
      case ACCESS.saveApprovers: {
        if (!step.stage) return;
        const after = await projectAccess.nameApprovers(where, projectId, step.stage, step.picked ?? [], step.rule ?? "any");
        const named = after.stages.find((stage) => stage.stage === step.stage);
        const people = (named?.approvers ?? []).map((id) => `<@${id}>`).join(" and ");
        // CD-049 (owner, 19 Dec 2026): the people taken off the step are told, by name.
        const off = (after.removed ?? []).map((id) => `<@${id}>`).join(", ");
        await show(accessRecord(`<@${action.user.id}> named ${people} approver${(named?.approvers.length ?? 0) === 1 ? "" : "s"} of ${named?.title ?? step.stage} for ${projectId}${(named?.approvers.length ?? 0) > 1 ? (named?.rule === "all" ? "; all must approve" : "; any one is enough") : ""}.${off ? ` ${off}: you no longer approve ${named?.title ?? step.stage}.` : ""}`));
        await refreshGateCard(ctx, threadTs, projectId, step.stage).catch(() => undefined);
        return void (await post(accessCard(after, { manage: true })));
      }
      default:
        return;
    }
  } catch (error) {
    await tell(`That did not work: ${error instanceof Error ? error.message : "it failed"}. Nothing was changed.`);
  }
}

// The bot token is resolved only to download a TOR file from Slack; it is
// sent only to Slack's file hosts (lib/tor-file.mjs).

export default slackChannel({
  credentials: slackCredentials,
  onInteraction: async (action, ctx) => {
    // Owner, 2026-12-08: every press is kept, so a test in Slack can be
    // checked from the database (lib/interaction-log.mjs).
    const pressed = pressFields(action, ctx.slack);
    await recordInteraction(INTERACTION.press, pressed.target, pressed.fields);
    const answer = phaseAnswerFromAction(action);
    if (answer) {
      if (!(await mayAct({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: action.user.id }, "member")).allowed) return;
      // Eve schedules onInteraction with waitUntil and returns Slack's ack first.
      const post = (payload: { text: string; blocks?: readonly Record<string, unknown>[]; threadTs?: string | null }) =>
        postRecord((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, payload);
      // CD-031: acknowledge and log the answer before the agent acts on it.
      // The question card is replaced by the answer, so it shows what was
      // decided and cannot be clicked again.
      let record: DecisionRecord | null = null;
      let knownLog: number | null = null;
      // W1-3: the answer's acted-for record is written before the phase agent
      // gets it; without it the answer is not passed on (fail closed).
      let actedFor = !databaseConfigured();
      try {
        const context = await threadDecisionContext({
          slack: ctx.slack,
          channelId: ctx.slack.channelId,
          threadTs: ctx.slack.threadTs ?? "",
          messageTs: action.messageTs ?? null,
          projectIdFrom: (messages) => projectIdFromThread(messages),
        });
        knownLog = context.logIssue;
        actedFor = await actedForPress({ action: "run.answer", channel: "slack", teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, userRef: action.user.id, projectKey: context.projectId, subject: { question: answer.interactionId, askedBy: answer.agent, choice: answer.optionId } });
        if (!actedFor) throw new Error("the acted-for record was not written");
        record = decisionRecord({
          projectId: context.projectId,
          step: answer.agent,
          question: context.question,
          answer: action.label ?? answer.optionId,
          userId: action.user.id,
          teamId: ctx.slack.teamId ?? null,
          source: "button",
          ref: answer.interactionId,
        });
        // org-brain-ui #159: the web reads a question as answered from the
        // person's reply after it, so a pressed answer is kept as one too.
        const pressedReply = pressedAnswerEntry({ projectId: context.projectId, label: action.label ?? answer.optionId, userId: action.user.id, teamId: ctx.slack.teamId ?? null, agent: answer.agent });
        if (pressedReply) await recordRun(pressedReply);
        if (action.messageTs) {
          await reviseRecord((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId }, action.messageTs, answeredCard(record));
        }
      } catch {
        trace({ thread: ctx.slack.threadTs ?? null, step: "decision-ack", result: "failed", source: "button" });
      }
      if (!actedFor) {
        await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, action.user.id, ACTED_FOR_TOLD).catch(() => undefined);
        return;
      }
      return runPhaseWork({
        slack: ctx.slack,
        channelId: ctx.slack.channelId,
        threadTs: ctx.slack.threadTs,
        ref: workRef("a", answer.interactionId),
        post,
        ack: record ? decisionLine(record) : null,
        work: async (status) => {
          if (record) await logInBackground(record, knownLog, post);
          return deliverAnsweredPhase({
          answer,
          threadTs: ctx.slack.threadTs,
          actor: {
            userId: action.user.id,
            teamId: ctx.slack.teamId,
            channelId: ctx.slack.channelId,
            threadTs: ctx.slack.threadTs,
          },
          post,
          readRegister: registerReader(createGateGithubClient),
          recordNotes: notesRecorder(createGateGithubClient),
          attachDocument: documentsIn({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }),
          findPreview,
          status,
          });
        },
      }).then(() => undefined);
    }
    if (action.actionId === ROUTE_ACTIONS.menu || action.actionId === ROUTE_ACTIONS.help || action.actionId === ROUTE_ACTIONS.retry) return handleRouteAction(action, ctx);
    if (action.actionId === RUN_CHECK) return handleRunCheck(action, ctx);
    if (action.actionId === RUN_RETRY) return handleRunRetry(action, ctx);
    const restart = restartAction(action);
    if (restart) return handleDesignRestart(restart, action, ctx);
    const stepAnswer = stepAnswerAction(action);
    if (stepAnswer) return handleStepAnswer(stepAnswer, action, ctx);
    const stepRestart = stepRestartAction(action);
    if (stepRestart) return handleStepRestart(stepRestart, action, ctx);
    const onboarding = onboardingAction(action);
    if (onboarding) return handleOnboarding(onboarding, action, ctx);
    const access = accessAction(action);
    if (access) return handleAccess(access, action, ctx);
    const settings = settingsAction(action);
    if (settings) return handleSettings(settings, action, ctx);
    const setup = setupAction(action);
    if (setup) return handleSetup(setup, action, ctx);
    return gate.onInteraction(action, ctx);
  },
  async onDirectMessage() {
    return null;
  },
  async onMessage(ctx, message) {
    if (!message.author || message.author.isBot) return null;
    if (message.raw.channel_type === "im") return null;
    const seen = { thread: ctx.slack.threadTs ?? message.threadTs ?? null, msg: message.ts };
    trace({ ...seen, step: "received", user: message.author.userId ?? null, mentioned: ctx.isBotMentioned() });
    const member = await mayAct({ teamId: ctx.slack.teamId, channelId: message.channelId, userId: message.author.userId }, "member");
    if (!member.allowed) {
      trace({ ...seen, step: "dropped", reason: "user-or-channel-not-allowed" });
      // Someone who addressed the app and may not use it here is told so and
      // how to get in, privately; in the thread if Slack refuses the whisper.
      if (policy && ctx.isBotMentioned() && member.reason) {
        const told = await tellOnePerson((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null, replyTs: message.ts }, message.author.userId ?? "", notMemberNotice({ organization: member.organization, reason: member.reason }));
        trace({ ...seen, step: "told-not-member", result: told });
      }
      return null;
    }
    // Plan #347: "@karant.ai /help" is answered from where it was written,
    // before anything else reads the message: it starts no project, reaches
    // no agent, and is never taken as an answer or a reason.
    if (policy && isHelpRequest(message.text, { mentioned: ctx.isBotMentioned() })) {
      trace({ ...seen, step: "routed", to: "help" });
      try {
        await answerHelp(ctx, message);
      } catch (error) {
        console.error(`[help] ${error instanceof Error ? error.message : "failed"}`);
        await tellOnePerson((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null, replyTs: message.ts }, message.author.userId ?? "", "Help could not be shown just now. Try again in a minute.").catch(() => undefined);
      }
      return null;
    }
    if (await gate.consumeReasonReply(ctx, message)) {
      trace({ ...seen, step: "dropped", reason: "consumed-by-gate" });
      return null;
    }
    // CD-032: while a step waits at its gate, a thread message reaches no
    // agent and changes nothing. Only its sender is told how to use the card;
    // the message is logged as refused.
    if (message.threadTs && message.threadTs !== message.ts) {
      // Owner, 2026-12-09: the waiting card is found in the card registry
      // (lib/gate-cards.mjs), never in the thread's text, and what the check
      // found is kept (lib/interaction-log.mjs).
      let pending: { pr: number; headSha: string; projectId: string; stage: string } | null = null;
      let lockError: string | null = null;
      try {
        pending = await waitingCard({ registry: cardRegistry(), createClient: createGateGithubClient, channelId: ctx.slack.channelId, threadTs: message.threadTs });
      } catch (error) {
        pending = null;
        lockError = error instanceof Error ? `${error.name} ${error.message.match(/\((\d{3})\)/)?.[1] ?? ""}`.trim() : "failed";
      }
      await recordInteraction(INTERACTION.lockCheck, pending?.projectId ?? null, { user: message.author?.userId ?? null, channel: ctx.slack.channelId, thread: message.threadTs, message: message.ts, from: "registry", pending: pending?.pr ?? null, stage: pending?.stage ?? null, error: lockError });
      if (pending) {
        const lockedProject = pending.projectId;
        let lockMessages: readonly ThreadMessage[] = [];
        try {
          lockMessages = (await readWholeThreadWithin({ request: (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), channelId: ctx.slack.channelId, threadTs: message.threadTs })).messages;
        } catch {
          lockMessages = [];
        }
        trace({ ...seen, project: lockedProject, pr: pending.pr, step: "dropped", reason: "gate-pending" });
        await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, message.author.userId, gateLockNotice(pending)).catch(() => undefined);
        try {
          const refused = decisionRecord({
            projectId: lockedProject,
            question: `Gate pending for pull request #${pending.pr} at commit ${pending.headSha.slice(0, 7)}`,
            answer: message.text ?? "",
            userId: message.author.userId ?? "",
            teamId: ctx.slack.teamId ?? null,
            at: new Date(Number(message.ts) * 1000),
            source: "refused",
            ref: message.ts,
          });
          await logInBackground(refused, lockedProject ? decisionLogFromMessages(lockMessages, lockedProject) : null, null);
        } catch {
          // The refusal stands even when it cannot be logged.
        }
        return null;
      }
    }
    if (specificationConfig.status !== "approved") {
      trace({ ...seen, step: "dropped", reason: "agent-not-approved" });
      return null;
    }
    const auth = defaultSlackAuth(message, ctx);
    if (!auth) {
      trace({ ...seen, step: "dropped", reason: "no-auth" });
      return null;
    }
    // Owner, 2026-12-09: the whole thread, every page, with each message's own
    // text (lib/thread-reader.mjs). Once the project's workflow is known, it
    // is kept within that workflow's limit, and a longer thread is told so.
    let wholeThread: readonly Record<string, any>[] = [];
    let threadMessages: readonly ThreadMessage[] = [];
    if (message.threadTs && message.threadTs !== message.ts) {
      try {
        wholeThread = await readWholeThread({ request: (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), channelId: ctx.slack.channelId, threadTs: message.threadTs });
        threadMessages = wholeThread.map((entry) => threadMessage(entry, message.threadTs ?? null));
      } catch (error) {
        trace({ ...seen, step: "thread-read", result: "failed", reason: error instanceof Error ? error.name : "failed" });
        threadMessages = [];
      }
    }
    const projectId = projectIdFromThread(threadMessages) ?? projectIdFromSlackText(message.text);
    const threadTs = ctx.slack.threadTs ?? message.ts;
    const where = { project: projectId, thread: threadTs, msg: message.ts };
    trace({ ...where, step: "thread-read", messages: threadMessages.length, projectFrom: projectIdFromThread(threadMessages) ? "thread" : projectId ? "text" : null });
    const actor = {
      userId: message.author.userId,
      teamId: ctx.slack.teamId,
      channelId: ctx.slack.channelId,
      threadTs,
    };
    const postInThread = (payload: { text: string; blocks?: readonly Record<string, unknown>[]; threadTs?: string | null }) =>
      postRecord((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs }, payload);
    const isTopLevel = !message.threadTs || message.threadTs === message.ts;
    // An agent turn can take minutes. Eve already runs onMessage after Slack's
    // webhook is answered, but dedupes retries only per instance, so the hop
    // posts a notice with a ref first and runs once per Slack message.
    // CD-031: a reply that starts agent work is acknowledged (who, when, what)
    // and logged before the agent acts on it.
    const replyRecord = (() => {
      try {
        return decisionRecord({
          projectId,
          step: null,
          answer: message.text ?? "",
          userId: message.author.userId ?? "",
          teamId: ctx.slack.teamId ?? null,
          at: new Date(Number(message.ts) * 1000),
          source: "reply",
          ref: message.ts,
        });
      } catch {
        return null;
      }
    })();
    const inBackground = async (work: (status: StatusHandle | null) => Promise<unknown>) => {
      await runPhaseWork({
        slack: ctx.slack,
        channelId: ctx.slack.channelId,
        threadTs,
        ref: workRef("m", message.ts),
        post: postInThread,
        ack: replyRecord ? decisionLine(replyRecord) : null,
        work: async (status) => {
          if (replyRecord) await logInBackground(replyRecord, projectId ? decisionLogFromMessages(threadMessages, projectId) : null, postInThread);
          return work(status);
        },
      });
      return null;
    };
    // Plan #347: a reply in the thread of a project that is being set up.
    // Its starter, or anyone whose role allows starting a project (#379), is
    // heard, and only where a step asks for a reply (the starting input).
    // Nobody starts an agent from here.
    if (policy && !isTopLevel && !projectId) {
      const place = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId };
      const setup = await projectSetup.view(place, threadTs).catch(() => null);
      if (setup?.setup?.status === "open") {
        const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
        const author = message.author.userId ?? "";
        trace({ ...where, step: "routed", to: `setup:${setup.setup.step}` });
        if (author !== setup.starter && !(await mayAct({ ...place, userId: author }, "project.create")).allowed) {
          await whisper(request, { channelId: ctx.slack.channelId, threadTs }, author, `Only members whose role includes starting a project can continue this setup, and yours does not. Your message was not used. Once the project exists, replies from its team count in this thread.`).catch(() => undefined);
          return null;
        }
        const about = startingInput(setup.workflow);
        if (["input", "tor"].includes(setup.setup.step) && setup.setup.card_ts && about) {
          const found = await inputOf({ slack: ctx.slack }, setup, threadTs, about);
          await reviseRecord(request, { channelId: ctx.slack.channelId }, setup.setup.card_ts, inputStepCard({ asker: author, key: threadTs, input: about, received: found.received })).catch(() => undefined);
          return null;
        }
        if (setup.setup.step !== "own-card") {
          await whisper(request, { channelId: ctx.slack.channelId, threadTs }, author, "This step is answered with the buttons on the card above. Your message was not used.").catch(() => undefined);
          return null;
        }
      }
    }
    // Plan #347: a mention with nothing else inside a project's thread asks
    // for that project's menu.
    if (policy && !isTopLevel && projectId && ctx.isBotMentioned() && isBareMention(message.text) && (message.attachments ?? []).length === 0) {
      trace({ ...where, step: "routed", to: "project-menu" });
      const asker = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" };
      const menu = projectMenuCard({ asker: asker.userId, projectId, canApprovals: (await mayAct(asker, "project.manage_access", projectId)).allowed });
      if (menu) await postInThread(menu);
      else await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs }, asker.userId, "There is nothing to choose in this project for you. To answer the agent, reply in this thread.").catch(() => undefined);
      return null;
    }
    // "import the design" in a project's thread: the approved screens go into
    // Figma unchanged, as the UI/UX step does when it can (owner's
    // walkthrough, 2026-12-14: an approved design had no import, and Release
    // could not hand it over).
    if (policy && !isTopLevel && projectId && isDesignImportRequest(message.text)) {
      trace({ ...where, step: "routed", to: "design-import" });
      const asker = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" };
      const may = await mayAct(asker, "design.restart", projectId);
      if (!may.allowed) {
        await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs }, asker.userId, `I can't act on that: ${may.reason ?? "you don't have permission here"}.`).catch(() => undefined);
        return null;
      }
      try {
        const outcome = await requestDesignImport({ client: await createGateGithubClient(projectId), store: await platform(), settings: designerSettings(), projectKey: projectId, place: { ...asker, threadTs } });
        trace({ ...where, step: "design-run", result: `import-${outcome.status}` });
        await postInThread({ text: designImportReply(outcome) });
      } catch (error) {
        await postInThread({ text: `The import was not started: ${error instanceof Error ? error.message.slice(0, 300) : "it failed"}. Nothing else changed.` });
      }
      return null;
    }
    // CD-037: a debug run, started by the approver with a top-level message
    // ("debug implementation from <project id>"). It names its source
    // project, so it is recognised before the message is routed to that project.
    // CD-045: "access" in a project's thread shows that project's members
    // and approvers. Answered at once; no agent runs. CD-049 (owner, 19 Dec 2026):
    // "approval rules" no longer has a switch to show; it is answered, to the
    // asker only, with where approvers are changed instead.
    if (policy && ctx.isBotMentioned() && isRulesCommand(message.text)) {
      trace({ ...where, step: "routed", to: "approval-rules" });
      const asker = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" };
      await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs }, asker.userId, RULES_GONE).catch(() => undefined);
      return null;
    }
    if (policy && ctx.isBotMentioned() && isAccessCommand(message.text)) {
      trace({ ...where, step: "routed", to: "access" });
      const asker = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" };
      if (!projectId) {
        await postInThread({ text: "Write `access` in a project's thread. It shows that project's members and approvers." });
        return null;
      }
      try {
        await postInThread(accessCard(await projectAccess.view(asker, projectId), { manage: (await mayAct(asker, "project.manage_access", projectId)).allowed }));
      } catch (error) {
        await postInThread({ text: `The access card could not be shown: ${error instanceof Error ? error.message : "it failed"}.` });
      }
      return null;
    }
    // CD-042: an admin's command (approve a workspace, add a person, check the
    // connections). Answered at once; no agent runs.
    const admin = policy && isTopLevel && ctx.isBotMentioned() && !phaseSessionFromThread(threadMessages) ? parseAdminCommand(message.text) : null;
    if (admin) {
      trace({ ...where, step: "routed", to: `admin:${admin.kind}` });
      await postInThread({ text: await adminCommand(admin, { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" }) });
      return null;
    }
    // Plan #347: a mention with nothing else, at the top level of the
    // channel, asks for the menu. It is posted in the channel, for this
    // person, with only what they may do.
    if (policy && isTopLevel && ctx.isBotMentioned() && !projectId && isBareMention(message.text) && (message.attachments ?? []).length === 0) {
      trace({ ...where, step: "routed", to: "menu" });
      const asker = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" };
      const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
      try {
        const [canStart, canSettings] = await Promise.all([mayAct(asker, "project.create"), mayAct(asker, "org.manage_members")]);
        const view = await orgSettings.overview(asker);
        const menu = menuCard({ asker: asker.userId, organization: view.organization, canStart: canStart.allowed, canSettings: canSettings.allowed });
        if (menu) await postRecord(request, { channelId: ctx.slack.channelId, threadTs: null }, menu);
        else await whisper(request, { channelId: ctx.slack.channelId, threadTs: null }, asker.userId, NOTHING_TO_START).catch(() => undefined);
      } catch (error) {
        await postInThread({ text: `The menu could not be shown: ${error instanceof Error ? error.message : "it failed"}.` });
      }
      return null;
    }
    const debugCommand = isTopLevel && ctx.isBotMentioned() && !phaseSessionFromThread(threadMessages) ? parseDebugCommand(message.text) : null;
    if (debugCommand) {
      trace({ ...where, step: "routed", to: "debug-run" });
      const mayDebug = policy ? (await mayAct({ teamId: ctx.slack.teamId, channelId: message.channelId, userId: message.author.userId }, "debug.start")).allowed : decideWithoutDatabase(message.author.userId ?? "", "debug.start").allowed;
      if (!mayDebug) {
        await postInThread({ text: "Only an organisation admin can start a debug run. Nothing was started." });
        return null;
      }
      await launchDebug({ slack: ctx.slack, teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs, ref: workRef("m", message.ts), post: postInThread, actor, threadMessages }, debugCommand);
      return null;
    }
    // CD-039: once the project is known, the action is checked for it.
    const refuse = async (reason: string | null) => {
      trace({ ...where, step: "dropped", reason: "not-permitted" });
      await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs }, message.author?.userId ?? "", `I can't act on that: ${reason ?? "you don't have permission here"}.`).catch(() => undefined);
      return null;
    };
    if (isNewProjectRequest({ projectId, botMentioned: ctx.isBotMentioned(), threadMessages, isTopLevel })) {
      // Owner, 2026-12-09 (#362): only a request for a project starts a
      // setup. Anything else is answered with the top-level help, privately.
      // R3 (owner, 2026-12-12): every other top-level mention gets one of seven
      // decisions, in one line with a reason, seen only by the person who
      // asked (lib/top-router.mjs). Keyword rules first, then one model call.
      const mayCreate = await mayAct({ teamId: ctx.slack.teamId, channelId: message.channelId, userId: message.author.userId }, "project.create");
      if (policy) {
        const projectRequest = isProjectRequest(message.text, { hasFile: (message.attachments ?? []).length > 0, named: Boolean(namedDefinition(message.text)) });
        const routed = await routeTopLevel({ text: message.text, projectRequest, mayCreate, classify: routerModelCall });
        trace({ ...where, step: "routed", to: `r3:${routed.decision}`, via: routed.via });
        if (routed.decision === "answer") {
          await answerQuestionPrivately(ctx, message);
          return null;
        }
        if (routed.decision !== "start") {
          await answerRouted(ctx, message, routed);
          return null;
        }
      } else if (!mayCreate.allowed) return refuse(mayCreate.reason);
      // CD-043: a request becomes a project through Setup, which ends at
      // Create project. Nothing is created here.
      const admin = policy ? (await mayAct({ teamId: ctx.slack.teamId, channelId: message.channelId, userId: message.author.userId }, "debug.start")).allowed : decideWithoutDatabase(message.author.userId ?? "", "debug.start").allowed;
      const named = namedDefinition(message.text);
      const offered = named && isDefinitionOffered(named, { admin }) ? named : null;
      // Prototype and Debug keep their own card (they are not part of the shared Setup yet).
      if (offered && !(policy && startingInput(offered) && offered !== "prototype")) {
        trace({ ...where, step: "routed", to: `onboarding:${offered}` });
        await postInThread(stepCard({ definition: offered, sources: offered === "debug" ? await debugSources({ teamId: ctx.slack.teamId ?? "", channelId: message.channelId }) : [] }));
        return null;
      }
      const proposal = offered ? { key: offered, reason: null } : proposeDefinition({ text: message.text, hasFile: (message.attachments ?? []).length > 0, admin });
      if (!policy) {
        // Without the platform's database only the workflow is proposed: a project cannot be made.
        trace({ ...where, step: "routed", to: "onboarding:choice", proposed: proposal.key });
        await postInThread(choiceCard({ chosen: proposal.key, reason: proposal.reason, admin }));
        return null;
      }
      // Owner, 2026-12-06 and 2026-12-07: a request written in the channel
      // leads into the same Setup as the menu. The app cannot edit a
      // person's message, so it posts the project's own message in the
      // channel and the setup runs in the thread under that one. What the
      // request holds (a brief, terms of reference) is already there when
      // the setup asks for it.
      trace({ ...where, step: "routed", to: "setup", proposed: proposal.key });
      const asker = { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" };
      const request = (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
      try {
        // The same message delivered twice starts one setup.
        if (await projectSetup.byRequest(asker, message.ts)) return null;
        const posted = (await postRecord(request, { channelId: ctx.slack.channelId, threadTs: null }, projectLine({ starter: asker.userId, step: 1, what: "connections", waiting: false }))) as { ts?: string } | null;
        if (!posted?.ts) throw new Error("Slack did not accept the project's message");
        const opened = await projectSetup.open(asker, posted.ts);
        if (opened?.setup) await projectSetup.update(opened.setup.id, { requestTs: message.ts, ...(proposal.key ? { workflow: proposal.key } : {}) });
        const link = (await Promise.resolve(request("chat.getPermalink", { channel: ctx.slack.channelId, message_ts: posted.ts })).catch(() => null)) as { ok?: boolean; permalink?: string } | null;
        await postInThread(requestPointer({ link: link?.ok ? link.permalink ?? null : null }));
        await checkSetupConnections({ slack: ctx.slack }, { asker: asker.userId, threadTs: posted.ts, cardTs: null, reason: proposal.reason });
      } catch (error) {
        await postInThread({ text: `The setup could not be started: ${error instanceof Error ? error.message : "it failed"}. Nothing was created.` });
      }
      return null;
    }
    const boundSetup = phaseSessionFromThread(threadMessages);
    // What the agent itself is told about this thread's project, should the
    // message reach it below: the project and its workflow, from the
    // project's own record, so its harness runs the workflow's settings and
    // never a default (owner, 2026-12-10; live 2026-12-09, issue #404: a
    // "continue" reached the agent with no project named, and it ran the
    // ISO workflow's settings on a UI/UX project).
    let handedScope: string | null = null;
    if (projectId || boundSetup?.sessionId) {
      if (projectId) {
        const mayReply = await mayAct({ teamId: ctx.slack.teamId, channelId: message.channelId, userId: message.author.userId }, "thread.reply", projectId);
        if (!mayReply.allowed) return refuse(mayReply.reason);
      }
      try {
        const projectState = projectId ? await loadOrchestratorProject(await createGateGithubClient(projectId), projectId) : null;
        const bound = boundSetup;
        // CD-037: no default workflow. A project that names no valid
        // definition starts nothing, and the thread says why.
        if (projectState && projectId && !definitionOf(projectState)) {
          trace({ ...where, step: "route", result: "no-workflow-definition" });
          await postInThread({ text: unassignedText(projectId) });
          return null;
        }
        if (projectState && projectId) handedScope = sessionScopeGuidance({ projectId, workflow: definitionOf(projectState)?.key ?? null });
        if (projectState && wholeThread.length) {
          const definition = definitionOf(projectState);
          threadMessages = (await limitThread({ all: wholeThread, threadTs, limit: definition?.threadMessageLimit, workflow: definition?.title ?? null, post: postInThread })).messages;
        }
        // Owner, 2026-12-08 (D-01): in a project that started from a brief, a
        // typed message goes on to the step that is running (on the UI/UX
        // workflow: SRS, UI/UX design, Release, Closure) like any other
        // project's. On a step no agent runs (UI/UX design on the workflow's
        // first revision), or once nothing is left to run, the person is told
        // privately where the project is and who acts next, as /help does.
        if (projectState?.startsFrom === "brief" && projectId && !routeFor(projectState)?.agent) {
          trace({ ...where, step: "route", result: "starts-from-brief" });
          await recordInteraction(INTERACTION.dropped, projectId, { user: message.author?.userId ?? null, channel: ctx.slack.channelId, thread: threadTs, message: message.ts, mentioned: ctx.isBotMentioned(), why: "no-agent-step" });
          if (ctx.isBotMentioned()) {
            try {
              await answerHelp(ctx, message);
            } catch (error) {
              console.error(`[help] ${error instanceof Error ? error.message : "failed"}`);
              await postInThread({ text: `Nothing in \`${projectId}\` takes a message right now. Use the buttons on the newest card or notice above, or write \`@karant.ai /help\` to see where the project is and who acts next.` });
            }
          }
          return null;
        }
        // Owner, 2026-12-10: a step the step runner does takes no message to a
        // model (threadToStepRunner).
        const current = projectState && projectId ? routeFor(projectState) : null;
        const workflowKey = projectState ? definitionOf(projectState)?.key ?? null : null;
        if (current?.stage && projectId && (await onStepRunner(current.stage, projectId, workflowKey))) {
          const result = await threadToStepRunner({ ctx: { slack: ctx.slack }, teamId: ctx.slack.teamId ?? null, text: message.text ?? "", ts: message.ts, userId: message.author.userId ?? "", mentioned: ctx.isBotMentioned(), projectId, stage: current.stage, workflow: workflowKey, threadTs, post: postInThread });
          trace({ ...where, step: "routed", to: "step-runner", stage: current.stage, result });
          return null;
        }
        // During setup the project is not on the default branch yet, so only the
        // thread's bound TOR session can continue the conversation.
        if (projectState || bound?.sessionId) {
          const routed = dispatchSpecificationInbound({ projectState, text: message.text });
          trace({ ...where, step: "route", projectLoaded: Boolean(projectState), router: routed.agent ?? null, boundAgent: bound?.agent ?? null, boundSession: bound?.sessionId ?? null });
          if ((routed.agent && routed.agent !== "specification") || bound?.sessionId || (bound?.agent && bound.agent !== "specification")) {
            trace({ ...where, step: "routed", to: "phase-hop" });
            // Every case that reaches here continues or starts a phase session
            // and posts its output, so the whole hop can run in the background.
            return inBackground(async (status: StatusHandle | null) => {
              // Owner, 2026-12-10: a reply can carry files (lib/reply-files.mjs).
              const text = await replyWithFiles(ctx, { message, projectId, threadTs });
              if (projectId) await recordRun({ kind: "person", projectKey: projectId, authorRef: message.author?.userId ? `slack:${ctx.slack.teamId ?? ""}:${message.author.userId}` : "", body: text });
              return phaseHop({ ctx, projectState, text, threadMessages, actor, threadTs, postInThread })(status);
            });
          }
        }
      } catch (error) {
        trace({ ...where, step: "routed", to: "error" });
        const reason = error instanceof Error ? error.message : "failed";
        console.error(`[specification-slack] phase hop ${reason}`);
        // Owner, 2026-12-10: a failure is said in the thread, never silent.
        await postInThread({ text: `karant.ai could not read ${projectId ? `project \`${projectId}\`` : "this thread's project"} just now, so your message was not passed on (${reason.slice(0, 200)}). Nothing was changed. Send it again in a minute; if this keeps happening, karant.ai needs a fix on its side.` }).catch(() => undefined);
        return null;
      }
    }
    if (ctx.isBotMentioned()) {
      trace({ ...where, step: "routed", to: "specification-agent", why: "mentioned", scope: Boolean(handedScope) });
      return { auth, ...(handedScope ? { guidance: `${handedScope} This message is from that project's own thread.` } : {}) };
    }
    const inThread = message.threadTs !== message.ts;
    if (ctx.edit || (inThread && (await ctx.isSubscribed()))) {
      trace({ ...where, step: "routed", to: "specification-agent", why: "subscribed-thread", scope: Boolean(handedScope) });
      return { auth, status: "deferred" as const, guidance: handedScope ? `${handedScope} ${THREAD_GUIDANCE}` : THREAD_GUIDANCE };
    }
    trace({ ...where, step: "dropped", reason: "no-route" });
    return null;
  },
  onMessageEdited() {
    return null;
  },
  async onAnswers(ctx, submission) {
    if (!(await mayAct({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, userId: submission.user.id }, "member")).allowed) return null;
    return { auth: ctx.defaultAuth };
  },
});
