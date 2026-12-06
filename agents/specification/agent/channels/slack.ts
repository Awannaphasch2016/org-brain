import { defaultSlackAuth, slackChannel } from "eve/channels/slack";
import { specificationConfig } from "../../../../generated/config.js";
import { createSlackGate } from "../../../../lib/slack-gate.js";
import { rememberPhaseSession } from "../../../../lib/gate-chain.mjs";
import { deliverAnsweredPhase, readBoundTurn, renderThreadProjectBinding, deliverPhaseOutput, registerReader, notesRecorder, dispatchSpecificationInbound, handleSpecificationInbound, isNewProjectRequest, loadOrchestratorProject, phaseSessionFromThread, projectIdFromSlackText, projectIdFromThread, startProjectSetup } from "../../../../lib/orchestrator.mjs";
import { phaseAnswerFromAction } from "../../../../lib/phase-actor.mjs";
import { continuePhaseSession, phaseTaskMessage, readPhaseReply, startPhaseAgent } from "../../../../lib/phase-hop.mjs";
import { DEBUG_USAGE, parseDebugCommand, startDebugRun } from "../../../../lib/debug-workflow.mjs";
import { gateApproverIds } from "../../../../lib/gate-actions.mjs";
import { accessPolicy, adminCommand, decidersFor } from "../../../../lib/access.js";
import { parseAdminCommand } from "../../../../lib/slack-install.mjs";
import { definitionOf, unassignedText } from "../../../../lib/workflows.mjs";
import { runPhaseWork, workRef, type StatusHandle } from "../../../../lib/thread-work.mjs";
import { adoptRunStatus, postRecord, reviseRecord, whisper } from "../../../../lib/thread-messages.mjs";
import { slackBotToken, slackCredentials, slackWebApi } from "../../../../lib/slack-token.js";
import { documentAttacher } from "../../../../lib/document-delivery.mjs";
import { previewFinder, vercelClient, vercelConfig, vercelOnApproval, vercelProjectName } from "../../../../lib/vercel-previews.mjs";
import { neonClient, neonConfig, provisionDatabase } from "../../../../lib/neon-projects.mjs";
import { readRepoTextFile } from "../../../../lib/github.mjs";
import { downloadTorFile, pickTorFile } from "../../../../lib/tor-file.mjs";
import { createGateGithubClient, projectHomeFor, projectLocation } from "../../../../lib/github-token.js";
import { deploymentOnApproval } from "../../../../lib/deployment.mjs";
import { threadTarget } from "../../../../lib/thread-target.mjs";
import { trace } from "../../../../lib/trace.mjs";
import { gateLockNotice, pendingGate } from "../../../../lib/gate-lock.mjs";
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

// CD-039: who may act. With the platform's permission check, the place's
// organisation, the person's membership and roles decide. Without it (no
// database connected) the earlier allow-lists apply: one user, one channel.
const policy = accessPolicy();

async function mayAct(where: { teamId?: string | null; channelId?: string; userId?: string }, action: string, projectId: string | null = null) {
  if (!policy) return { allowed: allowUser(where.userId) && allowChannel(where.channelId), reason: null as string | null };
  const decided = await policy({ teamId: where.teamId ?? null, channelId: where.channelId ?? null, userId: where.userId ?? null, action, projectId });
  return { allowed: decided.allowed === true, reason: decided.reason ?? null };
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
      // A Neon project per ISO Workflows project, when the platform has a Neon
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
  // CD-033: ISO Workflows creates a project's database only when its
  // architecture chose Neon and the platform has a Neon key.
  neonConnected: Boolean(neonSettings),
});

const gate = createSlackGate({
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

// The bot token is resolved only to download a TOR file from Slack; it is
// sent only to Slack's file hosts (lib/tor-file.mjs).

export default slackChannel({
  credentials: slackCredentials,
  onInteraction: async (action, ctx) => {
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
      try {
        const context = await threadDecisionContext({
          slack: ctx.slack,
          channelId: ctx.slack.channelId,
          threadTs: ctx.slack.threadTs ?? "",
          messageTs: action.messageTs ?? null,
          projectIdFrom: (messages) => projectIdFromThread(messages),
        });
        knownLog = context.logIssue;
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
        if (action.messageTs) {
          await reviseRecord((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId }, action.messageTs, answeredCard(record));
        }
      } catch {
        trace({ thread: ctx.slack.threadTs ?? null, step: "decision-ack", result: "failed", source: "button" });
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
      // Someone who addressed the app and may not use it here is told so, privately.
      if (policy && ctx.isBotMentioned() && member.reason) {
        await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, message.author.userId ?? "", `I can't act on that: ${member.reason}.`).catch(() => undefined);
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
      let lockMessages: readonly { text?: string; isMe?: boolean; botId?: string; ts?: string }[] = [];
      try {
        await ctx.thread.refresh();
        lockMessages = ctx.thread.recentMessages ?? [];
      } catch {
        lockMessages = [];
      }
      let pending: { pr: number; headSha: string } | null = null;
      try {
        pending = await pendingGate(await createGateGithubClient(threadTarget(lockMessages)), lockMessages);
      } catch {
        pending = null;
      }
      if (pending) {
        const lockedProject = projectIdFromThread(lockMessages);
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
    let threadMessages: readonly { text?: string }[] = [];
    try {
      await ctx.thread.refresh();
      threadMessages = ctx.thread.recentMessages ?? [];
    } catch {
      threadMessages = [];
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
    // CD-037: a debug run, started by the approver with a top-level message
    // ("debug implementation from <project id>"). It names its source
    // project, so it is recognised before the message is routed to that project.
    // CD-042: an admin's command (approve a workspace, add a person, check the
    // connections). Answered at once; no agent runs.
    const admin = policy && isTopLevel && ctx.isBotMentioned() && !phaseSessionFromThread(threadMessages) ? parseAdminCommand(message.text) : null;
    if (admin) {
      trace({ ...where, step: "routed", to: `admin:${admin.kind}` });
      await postInThread({ text: await adminCommand(admin, { teamId: ctx.slack.teamId ?? "", channelId: message.channelId, userId: message.author.userId ?? "" }) });
      return null;
    }
    const debugCommand = isTopLevel && ctx.isBotMentioned() && !phaseSessionFromThread(threadMessages) ? parseDebugCommand(message.text) : null;
    if (debugCommand) {
      trace({ ...where, step: "routed", to: "debug-run" });
      const mayDebug = policy ? (await mayAct({ teamId: ctx.slack.teamId, channelId: message.channelId, userId: message.author.userId }, "debug.start")).allowed : gateApproverIds().includes(message.author.userId ?? "");
      if (!mayDebug) {
        await postInThread({ text: "Only an organisation admin can start a debug run. Nothing was started." });
        return null;
      }
      await runPhaseWork({
        slack: ctx.slack,
        channelId: ctx.slack.channelId,
        threadTs,
        ref: workRef("m", message.ts),
        post: postInThread,
        ack: null,
        work: async (status) => {
          let started;
          try {
            const origin = await createGateGithubClient(null);
            started = await startDebugRun({
              origin,
              // CD-041: the debug project belongs to this place's organisation.
              home: await projectHomeFor(origin, { teamId: ctx.slack.teamId, channelId: message.channelId, definition: "debug" }),
              source: debugCommand.source,
              phases: debugCommand.phases,
              actor,
              threadTs,
              startAgent: startPhaseAgent,
              taskMessage: phaseTaskMessage,
              // Hosting and database, as after an ISO project's plan approval.
              afterSeed: (run: { projectId: string; repo: string; branch: string }) => onApproved({ decision: { stage: "planning", projectId: run.projectId, repo: run.repo }, mergeCommit: run.branch }),
            });
          } catch (error) {
            await postInThread({ text: `The debug run was not started: ${error instanceof Error ? error.message : "failed"}. ${DEBUG_USAGE}` });
            return;
          }
          for (const notice of started.notices) await postInThread(notice);
          const turn = await readBoundTurn(readPhaseReply, started.invoked);
          await deliverPhaseOutput({
            binding: started.invoked?.sessionId ? renderThreadProjectBinding({ projectId: started.run.projectId, threadTs, agent: started.agent, sessionId: started.invoked.sessionId }) : null,
            reply: turn.reply,
            question: turn.question,
            cards: turn.cards,
            ended: turn.ended,
            nextIndex: turn.nextIndex,
            failed: turn.failed ?? null,
            activity: turn.activity ?? null,
            status,
            actor,
            agent: started.agent,
            sessionId: started.invoked?.sessionId,
            threadTs,
            post: postInThread,
            readRegister: registerReader(createGateGithubClient),
            recordNotes: notesRecorder(createGateGithubClient),
            attachDocument: documentsIn({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs }),
            findPreview,
            threadMessages,
          });
        },
      });
      return null;
    }
    // CD-039: once the project is known, the action is checked for it.
    const refuse = async (reason: string | null) => {
      trace({ ...where, step: "dropped", reason: "not-permitted" });
      await whisper((method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), { channelId: ctx.slack.channelId, threadTs }, message.author?.userId ?? "", `I can't act on that: ${reason ?? "you don't have permission here"}.`).catch(() => undefined);
      return null;
    };
    if (isNewProjectRequest({ projectId, botMentioned: ctx.isBotMentioned(), threadMessages, isTopLevel })) {
      const mayCreate = await mayAct({ teamId: ctx.slack.teamId, channelId: message.channelId, userId: message.author.userId }, "project.create");
      if (!mayCreate.allowed) return refuse(mayCreate.reason);
      trace({ ...where, step: "routed", to: "new-project-setup" });
      // A TOR attached as a .md or .txt file is downloaded here, because the
      // hopped TOR session cannot read Slack files.
      const picked = pickTorFile(message.attachments);
      if (picked.status === "refused") {
        await postInThread({ text: picked.reason });
        return null;
      }
      return inBackground(async (status) => {
        let torFile = null;
        if (picked.status === "file") {
          const downloaded = await downloadTorFile({ file: picked.file, token: await slackBotToken(ctx.slack.teamId) });
          if (!downloaded.ok) {
            await postInThread({ text: `${downloaded.reason} Paste the TOR as text instead, or attach it again.` });
            return;
          }
          torFile = downloaded;
        }
        const setup = await startProjectSetup({
          text: message.text,
          torFile,
          actor,
          channelId: ctx.slack.channelId,
          messageTs: message.ts,
          threadTs,
          startAgent: startPhaseAgent,
          readReply: readPhaseReply,
        });
        await deliverPhaseOutput({
          binding: setup.binding,
          reply: setup.reply,
          question: setup.question,
          cards: setup.cards,
          ended: setup.ended,
          nextIndex: setup.nextIndex,
          failed: setup.failed ?? null,
          activity: setup.activity ?? null,
          status,
          actor,
          agent: setup.invoked?.agent,
          sessionId: setup.invoked?.sessionId,
          threadTs,
          post: postInThread,
          readRegister: registerReader(createGateGithubClient),
          recordNotes: notesRecorder(createGateGithubClient),
          attachDocument: documentsIn({ teamId: ctx.slack.teamId, channelId: ctx.slack.channelId, threadTs }),
          findPreview,
          threadMessages,
        });
      });
    }
    const boundSetup = phaseSessionFromThread(threadMessages);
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
        // During setup the project is not on the default branch yet, so only the
        // thread's bound TOR session can continue the conversation.
        if (projectState || bound?.sessionId) {
          const routed = dispatchSpecificationInbound({ projectState, text: message.text });
          trace({ ...where, step: "route", projectLoaded: Boolean(projectState), router: routed.agent ?? null, boundAgent: bound?.agent ?? null, boundSession: bound?.sessionId ?? null });
          if ((routed.agent && routed.agent !== "specification") || bound?.sessionId || (bound?.agent && bound.agent !== "specification")) {
            trace({ ...where, step: "routed", to: "phase-hop" });
            // Every case that reaches here continues or starts a phase session
            // and posts its output, so the whole hop can run in the background.
            return inBackground(async (status) => {
              const outcome = await handleSpecificationInbound({
                projectState,
                text: message.text,
                threadMessages,
                actor,
                startAgent: startPhaseAgent,
                continueAgent: continuePhaseSession,
                readReply: readPhaseReply,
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
            });
          }
        }
      } catch (error) {
        trace({ ...where, step: "routed", to: "error" });
        console.error(`[specification-slack] phase hop ${error instanceof Error ? error.message : "failed"}`);
        return null;
      }
    }
    if (ctx.isBotMentioned()) {
      trace({ ...where, step: "routed", to: "specification-agent", why: "mentioned" });
      return { auth };
    }
    const inThread = message.threadTs !== message.ts;
    if (ctx.edit || (inThread && (await ctx.isSubscribed()))) {
      trace({ ...where, step: "routed", to: "specification-agent", why: "subscribed-thread" });
      return { auth, status: "deferred" as const, guidance: THREAD_GUIDANCE };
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
