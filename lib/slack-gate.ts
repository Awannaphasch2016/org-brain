import type { SlackInboundMessageContext, SlackInteractionAction, SlackInteractionContext, SlackMessage } from "eve/channels/slack";
import type { GithubClient } from "./github.mjs";
import { actorFromUsersInfo, decisionNotice, gateFailureText, handleGateClick, handleReasonReply, pendingFromThread, REPLAY_PASSED_ON_TEXT, replayPassesOn, revisionInstruction } from "./slack-gate.mjs";
import { trace } from "./trace.mjs";
import { finalNotice, runPhaseWork, workRef, type StatusHandle } from "./thread-work.mjs";
import { decisionLogFromMessages, decisionLogRecord, gateDecisionRecord, logDecision } from "./decision-log.mjs";
import { deferGateChain, runApprovedGateChain } from "./gate-chain.mjs";
import { actorFromDecision } from "./phase-actor.mjs";
import { deliverPhaseOutput, handleSpecificationInbound, phaseSessionFromThread, registerReader, notesRecorder, type DocumentAttacher, type PreviewFinder } from "./orchestrator.mjs";
import { continuePhaseSession, readPhaseReply, readPhaseTailIndex } from "./phase-hop.mjs";

export type SlackGateOptions = {
  agent: string;
  allowedUserIds: readonly string[];
  allowedChannelIds: readonly string[];
  createClient: () => Promise<GithubClient>;
  // PR-7: makes a gate's document as a PDF in the thread. Passed in by the
  // channel that serves the ISO Workflows thread, so other agents' bundles
  // do not carry the PDF renderer.
  documents?: ((where: { channelId: string; threadTs: string | null }) => DocumentAttacher) | null;
  // PR-8: Vercel projects and production (set only when the platform has a
  // Vercel token): what to do after an Approve, and the preview for a card.
  onApproved?: ((input: { decision: Record<string, unknown>; mergeCommit: string | null }) => Promise<string | null>) | null;
  findPreview?: PreviewFinder | null;
  // CD-031: log gate decisions in the project's decision log. Off when null.
  logDecisions?: boolean;
};

type GatePost = { text: string; blocks?: readonly Record<string, unknown>[] };

function scrub(error: unknown) {
  const message = error instanceof Error ? error.message : "gate failed";
  return message.replace(/ghs_[A-Za-z0-9_]+/g, "[redacted]").replace(/github_pat_[A-Za-z0-9_]+/g, "[redacted]").slice(0, 300);
}

async function post(ctx: SlackInteractionContext | SlackInboundMessageContext, payload: GatePost) {
  const body: Record<string, unknown> = {
    channel: ctx.slack.channelId,
    text: payload.text,
  };
  if (ctx.slack.threadTs) body.thread_ts = ctx.slack.threadTs;
  if (payload.blocks && payload.blocks.length > 0) body.blocks = payload.blocks;
  await ctx.slack.request("chat.postMessage", body);
}

// A recorded revision goes to the thread's bound phase session, which revises
// the drafts and opens a superseding pull request with a new gate card.
async function deliverRevision(
  ctx: SlackInboundMessageContext,
  decision: Record<string, unknown>,
  actor: { userId?: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null },
  createClient: () => Promise<GithubClient>,
  attachDocument: DocumentAttacher | null = null,
  findPreview: PreviewFinder | null = null,
) {
  const instruction = revisionInstruction(decision);
  if (!instruction) return;
  const threadMessages = ctx.thread.recentMessages.map((entry) => ({ text: entry.text }));
  const bound = phaseSessionFromThread(threadMessages);
  const where = { project: String(decision.projectId ?? ""), thread: ctx.slack.threadTs ?? null, pr: Number(decision.pr) || null };
  if (!bound?.sessionId) {
    trace({ ...where, step: "revision-handoff", result: "no-session" });
    await post(ctx, { text: `No agent session is bound to this thread. ${instruction}` });
    return;
  }
  trace({ ...where, step: "revision-handoff", result: "to-session", agent: bound.agent ?? null, session: bound.sessionId });
  // A revision is followed like any other agent run: a working notice with a
  // ref first, edited into a resume marker while the agent works, so the
  // phase watch reads on until the agent finishes (live 2026-12-02: a
  // revision's real work was never posted until someone typed "continue").
  const postReturning = async (payload: GatePost & { threadTs?: string | null }) => {
    const body: Record<string, unknown> = { channel: ctx.slack.channelId, text: payload.text };
    const threadTs = payload.threadTs ?? ctx.slack.threadTs;
    if (threadTs) body.thread_ts = threadTs;
    if (payload.blocks && payload.blocks.length > 0) body.blocks = payload.blocks;
    return ctx.slack.request("chat.postMessage", body);
  };
  const ref = workRef("r", String(decision.idempotencyKey ?? decision.headSha ?? Date.now()));
  await runPhaseWork({
    slack: ctx.slack,
    channelId: ctx.slack.channelId,
    threadTs: ctx.slack.threadTs,
    ref,
    post: postReturning,
    work: async (status: StatusHandle | null) => {
      try {
        await revisionTurn(status);
      } catch (error) {
        trace({ ...where, step: "revision-turn", result: "error" });
        console.error(`[slack-gate] revision hop ${scrub(error)}`);
        await post(ctx, { text: "Gate recorded the revision, but could not reach the agent. Reply in this thread to ask it to revise." });
        if (status) await status.update(finalNotice({ state: "failed", ref })).catch(() => undefined);
      }
    },
  });

  async function revisionTurn(status: StatusHandle | null) {
    const outcome = await handleSpecificationInbound({
      projectState: null,
      text: instruction ?? "",
      threadMessages,
      actor: actor.userId ? { ...actor, userId: actor.userId } : null,
      continueAgent: continuePhaseSession,
      readReply: readPhaseReply,
      readTail: readPhaseTailIndex,
    });
    await deliverPhaseOutput({
      reply: outcome.reply,
      question: outcome.question,
      cards: outcome.cards,
      ended: outcome.ended,
      nextIndex: outcome.nextIndex,
      failed: outcome.failed ?? null,
      activity: outcome.activity ?? null,
      actor: actor.userId ? { ...actor, userId: actor.userId } : null,
      agent: outcome.invoked?.agent,
      sessionId: outcome.invoked?.sessionId,
      threadTs: ctx.slack.threadTs,
      post: (payload: GatePost & { threadTs?: string | null }) => post(ctx, payload),
      readRegister: registerReader(createClient),
      recordNotes: notesRecorder(createClient),
      attachDocument,
      findPreview,
      status,
    });
    trace({ ...where, step: "revision-turn", agent: outcome.invoked?.agent ?? null, session: outcome.invoked?.sessionId ?? null, reply: Boolean(outcome.reply), cards: outcome.cards?.length ?? 0, ended: outcome.ended ?? null, failed: Boolean(outcome.failed) });
  }
}

// CD-031: a recorded gate decision also goes to the project's decision log,
// pointing at the signed decision comment on the pull request.
async function logGateDecision(options: SlackGateOptions, decision: Record<string, unknown> | undefined, ctx: SlackInteractionContext | SlackInboundMessageContext) {
  if (!options.logDecisions || !decision) return;
  try {
    const client = await options.createClient();
    const record = gateDecisionRecord(decision, { repo: `${(client as { owner?: string }).owner}/${(client as { repo?: string }).repo}` });
    if (!record) return;
    let messages: readonly { text?: string }[] = [];
    try {
      await ctx.thread.refresh();
      messages = ctx.thread.recentMessages ?? [];
    } catch {
      messages = [];
    }
    const knownIssue = record.projectId ? decisionLogFromMessages(messages, record.projectId) : null;
    const logged = await logDecision(client, record, { knownIssue });
    if (logged?.created && record.projectId) await post(ctx, decisionLogRecord(record.projectId, logged.issue));
    trace({ project: record.projectId, step: "decision-log", result: "logged", source: "gate", issue: logged?.issue ?? null });
  } catch {
    trace({ step: "decision-log", result: "failed", source: "gate" });
  }
}

/**
 * Shared gate handlers for every agent's Slack channel.
 * Phase 1–3 inbound messages on the specification Slack URL are dispatched by
 * lib/orchestrator.mjs. Phase 4 and later agents still have their own
 * `/eve/<agent>/v1/slack` URLs. The Slack app points at one of them.
 */
export function createSlackGate(options: SlackGateOptions) {
  return {
    async onInteraction(action: SlackInteractionAction, ctx: SlackInteractionContext) {
      if (!action.actionId.startsWith("gate:")) return;
      // eve routes every Slack view_submission to its own answer flow, so a
      // custom reason modal's Submit never reaches this handler. A reason is
      // collected as a thread reply instead (handleGateClick posts the prompt,
      // consumeReasonReply records it).
      const reasonCapture: "modal" | undefined = undefined;
      try {
        const info = await ctx.slack.request("users.info", { user: action.user.id });
        const actorResult = actorFromUsersInfo(action.user.id, info as { ok?: boolean; user?: { is_bot?: boolean; is_app_user?: boolean; bot_id?: string } });
        if (!actorResult.ok) {
          await post(ctx, { text: "Gate could not confirm the Slack user, so the click was ignored." });
          return;
        }
        const client = await options.createClient();
        const result = await handleGateClick({
          actionId: action.actionId,
          value: action.value,
          blockId: action.blockId,
          actor: { ...actorResult.actor, teamId: ctx.slack.teamId },
          channelId: ctx.slack.channelId,
          messageTs: action.messageTs,
          threadTs: ctx.slack.threadTs,
          trustedWebhook: "eve",
          env: process.env,
          client,
          allowedUserIds: options.allowedUserIds,
          allowedChannelIds: options.allowedChannelIds,
          reasonCapture,
          post: (payload: GatePost) => post(ctx, payload),
        });
        // A repeated click (or Slack's retry) replays a decision already
        // recorded: say it once. Live 2026-11-30: "Gate recorded approved for
        // pull request #191" was posted twice.
        if ((result.status === "approved" || result.status === "rejected" || result.status === "revise") && !(result as { replay?: boolean }).replay) {
          await post(ctx, decisionNotice(result.status, result.decision as { stage?: string; pr?: number } | undefined));
          await logGateDecision(options, result.decision as Record<string, unknown> | undefined, ctx);
        }
        if (result.status === "approved" && result.decision) {
          const decision = result.decision;
          // Eve returns Slack's 200 before onInteraction. Returning this promise
          // keeps the recording poll inside that background task without awaiting
          // it before the decision post above. vercel.json sets no maxDuration;
          // Eve's function config uses maxDuration "max", which is the plan ceiling.
          return deferGateChain(() => {}, async () => {
            try {
              const chain = await runApprovedGateChain({
                client,
                decision,
                allowedUserIds: options.allowedUserIds,
                signingSecret: process.env.SLACK_SIGNING_SECRET,
                env: process.env,
                threadTs: ctx.slack.threadTs,
                channelId: ctx.slack.channelId,
                actor: actorFromDecision(decision, { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs }),
                readReply: (invoked: { agent: string; sessionId: string }) => readPhaseReply({
                  agent: invoked.agent,
                  sessionId: invoked.sessionId,
                  env: process.env,
                }),
              });
              for (const notice of chain.notices ?? []) await post(ctx, notice);
              const attach = options.documents?.({ channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }) ?? null;
              // PR-7: once the baseline is recorded, the approved document as a
              // PDF that names the approver, made from the merge commit.
              const mergeCommit = (chain as { event?: { baselineMergeCommit?: string | null } | null }).event?.baselineMergeCommit ?? null;
              if (attach && mergeCommit) {
                try {
                  await attach({
                    target: { projectId: String(decision.projectId), stage: String(decision.stage), pr: Number(decision.pr), headSha: String(decision.headSha) },
                    status: "approved",
                    decision: decision as Record<string, unknown>,
                    ref: mergeCommit,
                  });
                } catch (error) {
                  console.error(`[documents] approved PDF for ${String(decision.projectId)} ${String(decision.stage)} failed: ${scrub(error)}`);
                }
              }
              if (options.onApproved) {
                try {
                  const line = await options.onApproved({ decision: decision as Record<string, unknown>, mergeCommit });
                  if (line) await post(ctx, { text: line });
                } catch (error) {
                  console.error(`[vercel] after ${String(decision.stage)} approval for ${String(decision.projectId)}: ${scrub(error)}`);
                  await post(ctx, { text: `The Vercel step after this approval did not finish: ${scrub(error)}. Nothing else is affected.` }).catch(() => undefined);
                }
              }
              await deliverPhaseOutput({
                binding: chain.handoff?.binding,
                reply: chain.handoff?.reply,
                question: chain.handoff?.question,
                cards: chain.handoff?.cards,
                ended: chain.handoff?.ended,
                nextIndex: chain.handoff?.nextIndex,
                failed: chain.handoff?.failed ?? null,
                activity: chain.handoff?.activity ?? null,
                actor: actorFromDecision(decision, { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs }),
                agent: chain.handoff?.invoked?.agent,
                sessionId: chain.handoff?.invoked?.sessionId,
                threadTs: ctx.slack.threadTs,
                post: (payload: GatePost & { threadTs?: string | null }) => post(ctx, payload),
                readRegister: registerReader(options.createClient),
                recordNotes: notesRecorder(options.createClient),
                attachDocument: attach,
                findPreview: options.findPreview ?? null,
              });
            } catch (error) {
              console.error(`[slack-gate] agent=${options.agent} recording ${scrub(error)}`);
              try {
                await post(ctx, { text: "Gate could not finish the recording." });
              } catch {
                console.error(`[slack-gate] agent=${options.agent} could not post the recording failure`);
              }
            }
          });
        }
        if (result.status === "revise" && result.decision?.stage === "srs" && options.agent === "specification") {
          await ctx.send(
            `Revise the SRS for pull request #${result.decision.pr}. Call create_srs_pull_request with supersededPullNumber ${result.decision.pr}. Reason: ${result.decision.reason ?? ""}`,
          );
        }
      } catch (error) {
        console.error(`[slack-gate] agent=${options.agent} ${scrub(error)}`);
        try {
          await post(ctx, { text: gateFailureText(scrub(error)) });
        } catch {
          console.error(`[slack-gate] agent=${options.agent} could not post the failure`);
        }
      }
    },
    async consumeReasonReply(ctx: SlackInboundMessageContext, message: SlackMessage) {
      try {
        await ctx.thread.refresh();
        const hasPending = ctx.thread.recentMessages.some(
          (entry) => (entry.isMe || Boolean(entry.botId)) && entry.text.includes("factory-gate-pending"),
        );
        const where = { thread: ctx.slack.threadTs ?? null, msg: message.ts };
        if (!hasPending) {
          trace({ ...where, step: "gate-reason", pending: false });
          return false;
        }
        const pendingRecord = pendingFromThread(ctx.thread.recentMessages.map((entry) => ({ text: entry.text, isBot: entry.isMe || Boolean(entry.botId) })));
        const traced = { project: pendingRecord?.projectId ?? null, ...where, pr: Number(pendingRecord?.pr) || null, stage: pendingRecord?.stage ?? null };
        const client = await options.createClient();
        const result = await handleReasonReply({
          text: message.text,
          actor: {
            id: message.author?.userId,
            isBot: message.author?.isBot === true,
            teamId: message.teamId ?? ctx.slack.teamId,
          },
          channelId: message.channelId,
          messageTs: message.ts,
          threadTs: message.threadTs,
          threadMessages: ctx.thread.recentMessages.map((entry) => ({
            text: entry.text,
            ts: entry.ts,
            isBot: entry.isMe || Boolean(entry.botId),
          })),
          trustedWebhook: "eve",
          env: process.env,
          client,
          allowedUserIds: options.allowedUserIds,
          allowedChannelIds: options.allowedChannelIds,
          post: (payload: GatePost) => post(ctx, payload),
        });
        trace({ ...traced, step: "gate-reason", pending: true, result: String(result.status ?? ""), reason: result.reason ? String(result.reason).replace(/\s+/g, "-") : null, consumed: result.status !== "ignored" });
        if (result.status === "ignored") return false;
        if (replayPassesOn(result, message.ts)) {
          trace({ ...traced, step: "gate-reason", result: "replay-passed-on" });
          await post(ctx, { text: REPLAY_PASSED_ON_TEXT });
          return false;
        }
        // A repeated click (or Slack's retry) replays a decision already
        // recorded: say it once. Live 2026-11-30: "Gate recorded approved for
        // pull request #191" was posted twice.
        if ((result.status === "approved" || result.status === "rejected" || result.status === "revise") && !(result as { replay?: boolean }).replay) {
          await post(ctx, decisionNotice(result.status, result.decision as { stage?: string; pr?: number } | undefined));
          await logGateDecision(options, result.decision as Record<string, unknown> | undefined, ctx);
        }
        if (result.status === "revise" && result.decision) {
          await deliverRevision(ctx, result.decision, {
            userId: message.author?.userId,
            teamId: message.teamId ?? ctx.slack.teamId,
            channelId: ctx.slack.channelId,
            threadTs: ctx.slack.threadTs,
          }, options.createClient, options.documents?.({ channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }) ?? null, options.findPreview ?? null);
        }
        return true;
      } catch (error) {
        trace({ thread: ctx.slack.threadTs ?? null, msg: message.ts, step: "gate-reason", result: "error" });
        console.error(`[slack-gate] agent=${options.agent} reason ${scrub(error)}`);
        return false;
      }
    },
  };
}
