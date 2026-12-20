import { isWebChannel } from "./web-thread.mjs";
import { webThreadRequest } from "./web-thread-live.mjs";
import { slackWebApi } from "./slack-token.js";
import { recordRun } from "./run-log.mjs";
import type { SlackInboundMessageContext, SlackInteractionAction, SlackInteractionContext, SlackMessage } from "eve/channels/slack";
import type { GithubClient } from "./github.mjs";
import { AUDIT_REFUSED, actorFromUsersInfo, cardTarget, decisionNotice, gateDecisionBlocks, gateFailureText, handleGateClick, handleReasonReply, handleWebDecision, pendingFromThread, reasonEntryBlocks, REPLAY_PASSED_ON_TEXT, replayPassesOn, swapDecisionBlocks, withApprovers, closedCard } from "./slack-gate.mjs";
import { trace } from "./trace.mjs";
import { followProjectLine, postRecord, reviseRecord, startRunStatus, whisper } from "./thread-messages.mjs";
import { refreshNextStep } from "./next-step.mjs";
import { NOT_READY_ACTION, notReadyText, readinessFromBlocks, withReadiness, withReadinessControls } from "./readiness.mjs";
import { commitReadiness } from "./github.mjs";
import { deliverRecordedRevision } from "./revision-delivery.mjs";
import { decisionLogFromMessages, decisionLogRecord, gateDecisionRecord, logDecision } from "./decision-log.mjs";
import { approvedCodeDefects, deferGateChain, runApprovedGateChain, workflowOutlook } from "./gate-chain.mjs";
import { actorFromDecision } from "./phase-actor.mjs";
import { deliverPhaseOutput, registerReader, notesRecorder, type DocumentAttacher, type PreviewFinder } from "./orchestrator.mjs";
import { readPhaseReply } from "./phase-hop.mjs";
import { clientFor } from "./thread-target.mjs";
import { INTERACTION, pressTarget, recordInteraction } from "./interaction-log.mjs";
import { CARD_CLOSED, NO_CARD_RECORD, cardRegistry, type CardRegistry } from "./gate-cards.mjs";
import { readThread, type ThreadMessage } from "./thread-reader.mjs";
import { NOTIFY_ACTION, reportFailedCard, sendGateCard } from "./card-delivery.mjs";
import { gateCardTarget } from "./gate-card-target.mjs";
import { notifyDevelopers } from "./developer-notice.mjs";
import { gateAuditHooks, recordGateEvent } from "./gate-decision-audit.mjs";
import { slackRequestTrace, startedByDecision } from "./request-trace.mjs";
import type { SlackPolicy } from "./authorize.mjs";

// CD-036: a client is made for a project and, for a card or a decision, the
// repository it was made in (lib/thread-target.mjs clientFor).
export type CreateClient = (target?: { projectId?: string | null; repo?: string | null } | null) => Promise<GithubClient>;

const GATE_ACTION: Record<string, string> = { approve: "phase.approve", reject: "phase.reject", "reject-draft": "phase.reject", revise: "phase.request_revision" };

// Who may take this decision here: from the platform's policy when it is
// connected, otherwise the configured allow-list.
async function decidersOf(options: { deciders?: SlackGateOptions["deciders"]; allowedUserIds: readonly string[] }, where: { teamId?: string | null; channelId?: string | null }, target: { projectId?: unknown; stage?: unknown; action?: unknown } | null | undefined) {
  if (!options.deciders) return options.allowedUserIds;
  const action = GATE_ACTION[String(target?.action ?? "")];
  if (!action || !target?.projectId) return [];
  return options.deciders({ teamId: where.teamId ?? null, channelId: where.channelId ?? null, action, projectId: String(target.projectId), stage: target.stage ? String(target.stage) : null });
}

// Owner, 2026-12-09: the thread as Slack holds it, every page of it, with each
// message's own text (lib/thread-reader.mjs). Empty when it cannot be read.
async function threadOf(ctx: SlackInteractionContext | SlackInboundMessageContext): Promise<readonly ThreadMessage[]> {
  const threadTs = ctx.slack.threadTs ?? null;
  if (!threadTs) return [];
  try {
    return (await readThread({ request: (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), channelId: ctx.slack.channelId, threadTs })).messages;
  } catch {
    return [];
  }
}

// What became of a press on an approval card, kept with the press itself.
async function recordResult(action: SlackInteractionAction, ctx: SlackInteractionContext, outcome: { status: string; reason: unknown; told: boolean }) {
  const target = pressTarget(action);
  await recordInteraction(INTERACTION.result, target.projectId, {
    user: action.user.id,
    channel: ctx.slack.channelId,
    thread: ctx.slack.threadTs ?? null,
    message: action.messageTs ?? null,
    control: action.actionId,
    stage: target.stage,
    pr: target.pr,
    typed: target.typed,
    status: outcome.status,
    reason: typeof outcome.reason === "string" ? outcome.reason : null,
    told: outcome.told,
  });
}

// Where the card a press is about lives: from its button, or from the field
// a reason was typed in (lib/slack-gate.mjs cardTarget).
function pressedCard(action: SlackInteractionAction) {
  const card = cardTarget({ value: action.value, blockId: action.blockId });
  return card ? { target: { projectId: String(card.projectId), repo: typeof card.repo === "string" ? card.repo : null }, card: card as Record<string, unknown> } : { target: null, card: null };
}

export type SlackGateOptions = {
  agent: string;
  // CD-039: the platform's permission check for a Slack event, or null when
  // the platform has no database connected (the earlier allow-lists apply).
  policy?: SlackPolicy | null;
  // CD-039: with the policy, the Slack user ids that may take a decision in a
  // place. The merge step checks the recorded decider against it.
  deciders?: ((input: { teamId?: string | null; channelId?: string | null; action: string; projectId?: string | null; stage?: string | null }) => Promise<string[]>) | null;
  allowedUserIds: readonly string[];
  allowedChannelIds: readonly string[];
  createClient: CreateClient;
  // PR-7: makes a gate's document as a PDF in the thread. Passed in by the
  // channel that serves the karant.ai thread, so other agents' bundles
  // do not carry the PDF renderer.
  documents?: ((where: { channelId: string; threadTs: string | null }) => DocumentAttacher) | null;
  // PR-8: Vercel projects and production (set only when the platform has a
  // Vercel token): what to do after an Approve, and the preview for a card.
  onApproved?: ((input: { decision: Record<string, unknown>; mergeCommit: string | null }) => Promise<string | null>) | null;
  findPreview?: PreviewFinder | null;
  // CD-031: log gate decisions in the project's decision log. Off when null.
  logDecisions?: boolean;
  // Owner, 2026-12-09: registered gate cards (lib/gate-cards.mjs). Defaults to
  // the platform database.
  cards?: CardRegistry | null;
};

// The presses that decide a card: its buttons, and a reason typed in its field.
const DECISION_ACTION = /^gate:(approve|reject|revise|reject-draft)$/;

type GatePost = { text: string; blocks?: readonly Record<string, unknown>[] };

function scrub(error: unknown) {
  const message = error instanceof Error ? error.message : "gate failed";
  return message.replace(/ghs_[A-Za-z0-9_]+/g, "[redacted]").replace(/github_pat_[A-Za-z0-9_]+/g, "[redacted]").slice(0, 300);
}

// Every Slack message goes through lib/thread-messages.mjs (CD-035).
function slackOf(ctx: SlackInteractionContext | SlackInboundMessageContext) {
  return (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body);
}

async function post(ctx: SlackInteractionContext | SlackInboundMessageContext, payload: GatePost) {
  const send = (given: GatePost) => postRecord(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, given);
  // L-111: a gate card posted from here (the card that replaces an outdated
  // one) is checked and its answer read, like a turn's card.
  if (gateCardTarget(payload)) return sendGateCard({ post: send, card: payload, slack: { channel: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null } });
  return send(payload);
}

// A recorded revision goes to the thread's bound phase session
// (lib/revision-delivery.mjs), which revises the drafts; the workflow adds
// them to the same pull request (CD-029), and the new head gets a new gate
// card. The thread's messages keep which ones are the app's: without that
// an old "still working" notice looked current and the revision was never
// sent (live 2026-12-02).
async function deliverRevision(
  ctx: SlackInboundMessageContext | SlackInteractionContext,
  decision: Record<string, unknown>,
  createClient: CreateClient,
  attachDocument: DocumentAttacher | null = null,
  findPreview: PreviewFinder | null = null,
  actor: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null = null,
  requestTraceId: string | null = null,
) {
  await deliverRecordedRevision({
    actor,
    requestTraceId,
    slack: (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body),
    channelId: ctx.slack.channelId,
    threadTs: ctx.slack.threadTs ?? null,
    threadMessages: (await threadOf(ctx)).map((entry) => ({ ts: entry.ts, text: entry.text, botId: entry.botId })),
    decision,
    createClient,
    attachDocument,
    findPreview,
  });
}

// Owner, 2026-12-04: an approved test report says what runs next from its
// open defects, not from the phase order (CD-030).
async function approvalOutlook(options: SlackGateOptions, result: { status?: string; decision?: Record<string, any> }) {
  if (result.status !== "approved" || !result.decision) return {};
  // CD-037: a project on another workflow than ISO starts what that workflow says.
  let outlook: { next?: string | null } = {};
  try {
    outlook = await workflowOutlook(await clientFor(options.createClient, result.decision), result.decision);
  } catch {
    outlook = {};
  }
  if (result.decision.stage !== "testing") return outlook;
  try {
    return { ...outlook, codeFixes: await approvedCodeDefects(await clientFor(options.createClient, result.decision), result.decision) };
  } catch {
    return { ...outlook, codeFixes: null };
  }
}

// Plan #347: the project's message in the channel follows a decision: what
// was decided, and whether anything is left for anyone to do.
async function followDecision(ctx: SlackInteractionContext | SlackInboundMessageContext, status: string, decision: { stage?: string } | undefined, outlook: { next?: string | null }) {
  const threadTs = ctx.slack.threadTs;
  if (!threadTs || !decision?.stage) return;
  const state = status === "approved" ? (outlook.next === null ? "complete" : "approved") : status === "rejected" ? "rejected" : "revision";
  await followProjectLine(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs }, { stage: decision.stage, state });
}

// CD-031: a recorded gate decision also goes to the project's decision log,
// pointing at the signed decision comment on the pull request.
async function logGateDecision(options: SlackGateOptions, decision: Record<string, unknown> | undefined, ctx: SlackInteractionContext | SlackInboundMessageContext) {
  if (!options.logDecisions || !decision) return;
  try {
    const client = await clientFor(options.createClient, decision as { projectId?: string | null; repo?: string | null });
    const record = gateDecisionRecord(decision, { repo: `${(client as { owner?: string }).owner}/${(client as { repo?: string }).repo}` });
    if (!record) return;
    const messages: readonly { text?: string }[] = await threadOf(ctx);
    const knownIssue = record.projectId ? decisionLogFromMessages(messages, record.projectId) : null;
    const logged = await logDecision(client, record, { knownIssue });
    if (logged?.created && record.projectId) await post(ctx, decisionLogRecord(record.projectId, logged.issue));
    trace({ project: record.projectId, step: "decision-log", result: "logged", source: "gate", issue: logged?.issue ?? null });
  } catch {
    trace({ step: "decision-log", result: "failed", source: "gate" });
  }
}

// Replaces the gate card's decision controls in place (reviseRecord), keeping
// its summary, facts, links, and footer as Slack holds them.
async function readCard(ctx: SlackInteractionContext, messageTs: string) {
  const found = (await ctx.slack.request("conversations.replies", { channel: ctx.slack.channelId, ts: ctx.slack.threadTs, latest: messageTs, oldest: messageTs, inclusive: true, limit: 1 })) as { ok?: boolean; messages?: { ts?: string; text?: string; blocks?: Record<string, unknown>[] }[] };
  return found?.messages?.find((message) => message.ts === messageTs) ?? null;
}

// L-112: a decided card says what was decided, by whom and why, in place of
// its buttons, so an old card is never mistaken for one still waiting.
// Answers whether the card was updated (W3-3: the update is a recorded effect).
async function closeDecidedCard(ctx: SlackInteractionContext, messageTs: string | undefined, status: string, decision: { reason?: unknown } | undefined, userId: string | null, name: string | null = null) {
  if (!messageTs || !ctx.slack.threadTs) return false;
  const card = await readCard(ctx, messageTs);
  if (!card?.blocks) return false;
  const closed = closedCard({ text: card.text ?? "", blocks: card.blocks }, { status, userId, name, reason: typeof decision?.reason === "string" ? decision.reason : null });
  await reviseRecord(slackOf(ctx), { channelId: ctx.slack.channelId }, messageTs, { text: closed.text ?? "", blocks: closed.blocks as Record<string, unknown>[] });
  return true;
}

async function swapCardControls(ctx: SlackInteractionContext, messageTs: string | undefined, controls: (button: Record<string, any>, blocks: Record<string, unknown>[]) => Record<string, unknown>[], encodedButton: string | undefined) {
  if (!messageTs || !ctx.slack.threadTs) return;
  let button: Record<string, any>;
  try {
    button = JSON.parse(String(encodedButton ?? ""));
  } catch {
    return;
  }
  const card = await readCard(ctx, messageTs);
  if (!card?.blocks) return;
  await reviseRecord(slackOf(ctx), { channelId: ctx.slack.channelId }, messageTs, { text: card.text ?? "", blocks: swapDecisionBlocks(card.blocks, controls(button, card.blocks)) });
}

// CD-034: the not-ready button. The card is brought up to date with the
// commit's checks, and the person who clicked is told privately why Approve
// is not offered yet.
async function explainNotReady(ctx: SlackInteractionContext, action: SlackInteractionAction, createClient: CreateClient) {
  let button: Record<string, any>;
  try {
    button = JSON.parse(String(action.value ?? ""));
  } catch {
    return;
  }
  const ready = await commitReadiness(await clientFor(createClient, { projectId: String(button.projectId), repo: typeof button.repo === "string" ? button.repo : null }), { sha: String(button.headSha), stage: String(button.stage), projectId: String(button.projectId), withFailures: true });
  if (action.messageTs && ctx.slack.threadTs) {
    const card = await readCard(ctx, action.messageTs);
    if (card?.blocks) {
      const updated = withReadiness({ text: card.text ?? "", blocks: card.blocks }, ready);
      await reviseRecord(slackOf(ctx), { channelId: ctx.slack.channelId }, action.messageTs, updated);
      // The next-step line under the card follows it (owner, 2026-12-04).
      try {
        const messages = (await threadOf(ctx)).map((entry) => ({ ts: entry.ts, text: entry.text, botId: entry.botId }));
        await refreshNextStep({ slack: (method: string, body: Record<string, unknown>) => ctx.slack.request(method, body), channelId: ctx.slack.channelId, messages, cardTs: action.messageTs, card: updated });
      } catch {
        // The card itself is up to date.
      }
    }
  }
  const text = ready.state === "passed" ? `All mandatory checks have passed for pull request #${button.pr}. The card now offers Approve.` : notReadyText(ready, Number(button.pr));
  await whisper(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, action.user.id, text);
}

// What follows a decision, for a click on Slack and a decision on the web
// (org-brain-ui #38): the card shows the approvers, the thread is told, the
// card closes, an approval is recorded and starts the next step, and a
// revision goes to the agent. at.userId: the Slack user who decided, or null
// for a web decision without one (at.name names them on the closed card).
type GateResult = Awaited<ReturnType<typeof handleGateClick>> & Record<string, any>;
// A gate_cards row (lib/platform-store.mjs).
export type WebCard = { id: string; project_key: string; stage: string; pr: number; head_sha: string; repo: string; channel_id: string; thread_ts: string; message_ts: string; state: string };
type FollowAt = {
  client: GithubClient;
  here: { teamId?: string | null; channelId?: string | null };
  clicked: Record<string, unknown> | null;
  messageTs: string | undefined;
  userId: string | null;
  name?: string | null;
  cards: CardRegistry | null;
  allowedUserIds?: string[];
  // The Slack person agent work runs for, when the decider's own (a web
  // decision): agent sessions work for a Slack user (lib/phase-actor.mjs).
  actor?: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null;
};
// requestTraceId (W3-3, lib/request-trace.mjs): what started this decision (the
// Slack press or message, the web request, the delegate agent's call).
type Decider = { via: "slack" | "web" | "agent"; orgId?: string | null; userId?: string | null; slackUserId?: string | null; teamId?: string | null; channelId?: string | null; cardId?: string | null; agent?: { id: string; name: string; grant: string; keyId?: string | null } | null; reason?: string | null; requestTraceId?: string | null };
// W3-3: the decision's acted-for record, as the gate returns it.
type TracedDecision = { id: string; requestTraceId: string | null; projectKey?: string | null; subject?: Record<string, unknown> | null };

// Owner, 2026-12-15 (org-brain-ui #138): every decision that takes effect is
// written once with who made it; a replay is not a new decision.
// W0-5: the gate calls this inside the decision, before anything is commented,
// merged or closed (lib/slack-gate.mjs input.audit). A write that fails throws,
// and the decision is refused.
// W1-3 (owner, 19 Dec 2026): the same write also keeps the decision's
// acted-for record (lib/acted-for.mjs), and auditEffect the merge or close
// that follows it.
function decisionAudit(decider: Decider) {
  return gateAuditHooks(decider);
}
async function followGateResult(options: SlackGateOptions, ctx: SlackInteractionContext, result: GateResult, at: FollowAt) {
  const { client, here, clicked, cards } = at;
    // CD-045: the card says who approved and who it is still waiting
    // for. An approval that does not complete the phase changes only that.
    const collected = result as { plan?: Parameters<typeof withApprovers>[1]["plan"]; approvals?: { userId: string; at: string }[]; waiting?: string[]; replay?: boolean };
    if ((result.status === "approval-recorded" || result.status === "approved") && collected.plan && at.messageTs && ctx.slack.threadTs) {
      try {
        const card = await readCard(ctx, at.messageTs);
        if (card?.blocks) {
          const target = clicked ?? {};
          const blocks = withApprovers(card.blocks, { plan: collected.plan, approvals: collected.approvals ?? [], approved: result.status === "approved", projectId: String(target.projectId ?? ""), stage: String(target.stage ?? "") });
          await reviseRecord(slackOf(ctx), { channelId: ctx.slack.channelId }, at.messageTs, { text: card.text ?? "", blocks });
        }
      } catch {
        trace({ thread: ctx.slack.threadTs ?? null, step: "gate-approvers", result: "card-not-updated" });
      }
    }
    if (result.status === "approval-recorded") {
      if (!at.userId) return;
      const waiting = (collected.waiting ?? []).map((id) => `<@${id}>`).join(", ");
      await whisper(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, at.userId, collected.replay ? `Your approval is already recorded. Still waiting for ${waiting}.` : `Your approval is recorded. The phase is approved once ${waiting} ${(collected.waiting ?? []).length === 1 ? "has" : "have"} approved too.`).catch(() => undefined);
      return;
    }
    // A repeated click (or Slack's retry) replays a decision already
    // recorded: say it once. Live 2026-11-30: "Gate recorded approved for
    // pull request #191" was posted twice.
    if ((result.status === "approved" || result.status === "rejected" || result.status === "revise" || result.status === "reject-draft") && !(result as { replay?: boolean }).replay) {
      const outlook = await approvalOutlook(options, result);
      await post(ctx, decisionNotice(result.status, result.decision as { stage?: string; pr?: number } | undefined, outlook));
      await followDecision(ctx, result.status, result.decision as { stage?: string } | undefined, outlook);
      await logGateDecision(options, result.decision as Record<string, unknown> | undefined, ctx);
      // W3-3: the card's update is an effect of the decision, kept as a run
      // event with its request trace id (lib/gate-decision-audit.mjs).
      const traced = (result as { actedFor?: TracedDecision }).actedFor ?? null;
      const closed = await closeDecidedCard(ctx, at.messageTs, result.status, result.decision as { reason?: unknown } | undefined, at.userId, at.name ?? null).then((updated) => ({ updated, error: null as string | null }), (error) => {
        console.error(`[slack-gate] agent=${options.agent} close ${scrub(error)}`);
        return { updated: false, error: scrub(error) };
      });
      if (traced && (closed.updated || closed.error)) await recordGateEvent(traced, { name: "gate.card.updated", outcome: closed.error ? "failed" : "confirmed", what: `Slack card closed as ${result.status}`, detail: closed.error });
      // The card is no longer open (lib/gate-cards.mjs).
      await cards?.decide({ channelId: ctx.slack.channelId, messageTs: at.messageTs ?? null, decision: result.status });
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
            allowedUserIds: at.allowedUserIds ?? (await decidersOf(options, here, { ...decision, action: "approve" })),
            signingSecret: process.env.SLACK_SIGNING_SECRET,
            env: process.env,
            threadTs: ctx.slack.threadTs,
            channelId: ctx.slack.channelId,
            // W3-3: the next step is new work, started by this approval.
            requestTraceId: startedByDecision((result as { actedFor?: TracedDecision }).actedFor ?? null),
            actor: at.actor ?? actorFromDecision(decision, { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs }),
            readReply: (invoked: { agent: string; sessionId: string }) => readPhaseReply({
              agent: invoked.agent,
              sessionId: invoked.sessionId,
              env: process.env,
            }),
            // A next step on the step runner posts its run's status here.
            post: (payload: GatePost) => post(ctx, payload),
          });
          for (const notice of chain.notices ?? []) await post(ctx, notice);
          const attach = options.documents?.({ channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }) ?? null;
          // PR-7: once the baseline is recorded, the approved document as a
          // PDF that names the approver, made from the merge commit.
          const mergeCommit = (chain as { event?: { baselineMergeCommit?: string | null } | null }).event?.baselineMergeCommit ?? null;
          if (attach && mergeCommit) {
            try {
              await attach({
                target: { projectId: String(decision.projectId), stage: String(decision.stage), pr: Number(decision.pr), headSha: String(decision.headSha), repo: typeof decision.repo === "string" ? decision.repo : null },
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
          // A next step the step runner does has said what happens in its
          // own status message, which the step runner keeps current.
          if (chain.stepRun) return;
          await deliverPhaseOutput({
            binding: chain.handoff?.binding,
            reply: chain.handoff?.reply,
            question: chain.handoff?.question,
            cards: chain.handoff?.cards,
            ended: chain.handoff?.ended,
            nextIndex: chain.handoff?.nextIndex,
            failed: chain.handoff?.failed ?? null,
            activity: chain.handoff?.activity ?? null,
            team: chain.handoff?.team ?? null,
            recent: chain.handoff?.recent ?? null,
            notes: chain.handoff?.notes ?? null,
            workflow: chain.handoff?.workflow ?? null,
            actor: at.actor ?? actorFromDecision(decision, { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs }),
            agent: chain.handoff?.invoked?.agent,
            sessionId: chain.handoff?.invoked?.sessionId,
            threadTs: ctx.slack.threadTs,
            post: (payload: GatePost & { threadTs?: string | null }) => post(ctx, payload),
            // CD-035: the run a gate approval starts has one status
            // message from its first moment.
            startStatus: (payload: GatePost, extra: { carry?: string | null }) => startRunStatus(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, payload, extra),
            readRegister: registerReader(options.createClient),
            recordNotes: notesRecorder(options.createClient),
            attachDocument: attach,
            findPreview: options.findPreview ?? null,
          });
        } catch (error) {
          console.error(`[slack-gate] agent=${options.agent} recording ${scrub(error)}`);
          // org-brain-ui #29: the web shows the step as "recording blocked".
          if (decision?.projectId) await recordRun({ kind: "event", projectKey: String(decision.projectId), agent: options.agent, body: "Gate could not finish the recording.", structured: { type: "recording_blocked", stage: decision.stage ?? null, pr: decision.pr ?? null } });
          try {
            await post(ctx, { text: "Gate could not finish the recording." });
          } catch {
            console.error(`[slack-gate] agent=${options.agent} could not post the recording failure`);
          }
        }
      });
    }
    // CD-032: a revision typed in the card's field goes to the agent now,
    // the same way as one sent in the thread, not at the next phase watch.
    // The instruction names the tool the project's workflow runs the step
    // with (an SRS once got the older create_srs_pull_request instead,
    // org-brain-ui #15). A rejected Project plan draft goes to the planner
    // the same way, for a fresh attempt (it was dropped before).
    if ((result.status === "revise" || result.status === "reject-draft") && result.decision && !(result as { replay?: boolean }).replay) {
      await deliverRevision(ctx, result.decision as Record<string, unknown>, options.createClient, options.documents?.({ channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }) ?? null, options.findPreview ?? null, at.actor ?? null, (result as { requestTraceId?: string | null }).requestTraceId ?? null);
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
      // CD-032: a reason is entered in a field on the card (eve routes every
      // Slack view_submission to its own answer flow, so a pop-up's Submit
      // would never reach this handler). Request revision and Reject turn the
      // card's buttons into that field; Cancel brings the buttons back.
      const reasonCapture = "card" as const;
      if (action.actionId === "gate:cancel-reason") {
        // The buttons come back as the card last showed them (CD-034).
        await swapCardControls(ctx, action.messageTs, (button, blocks) => withReadinessControls(gateDecisionBlocks({ projectId: button.projectId, stage: button.stage, repo: button.repo, pr: button.pr, headSha: button.headSha }), readinessFromBlocks(blocks)), action.value);
        return;
      }
      // L-111: the button under "the approval card could not be delivered".
      if (action.actionId === NOTIFY_ACTION) {
        try {
          const button = JSON.parse(String(action.value ?? "")) as { projectId?: string; stage?: string; pr?: number; headSha?: string; repo?: string | null };
          if (!button.projectId || !button.stage || !button.pr || !button.headSha) return;
          await reportFailedCard({
            createClient: options.createClient,
            notify: notifyDevelopers,
            slack: slackOf(ctx),
            channelId: ctx.slack.channelId,
            threadTs: ctx.slack.threadTs ?? null,
            messageTs: action.messageTs ?? null,
            target: { projectId: button.projectId, stage: button.stage, pr: Number(button.pr), headSha: button.headSha, repo: button.repo ?? null },
            userId: action.user.id,
          });
        } catch (error) {
          console.error(`[slack-gate] agent=${options.agent} notify ${scrub(error)}`);
          await whisper(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, action.user.id, "The report could not be saved. Click Notify developers again in a minute.");
        }
        return;
      }
      if (action.actionId === NOT_READY_ACTION) {
        try {
          await explainNotReady(ctx, action, options.createClient);
        } catch (error) {
          console.error(`[slack-gate] agent=${options.agent} readiness ${scrub(error)}`);
        }
        return;
      }
      // Owner, 2026-12-09: a decision is taken only on a card karant.ai
      // registered and that is still open; anything else is refused and said.
      const cards = options.cards === undefined ? cardRegistry() : options.cards;
      if (cards?.available() && DECISION_ACTION.test(action.actionId)) {
        const row = await cards.byMessage({ channelId: ctx.slack.channelId, messageTs: action.messageTs ?? null });
        if (row === null || (row && row.state !== "open")) {
          await recordResult(action, ctx, { status: "ignored", reason: row ? `card ${row.state}` : "no card record", told: true });
          await whisper(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, action.user.id, row ? CARD_CLOSED : NO_CARD_RECORD).catch(() => undefined);
          return;
        }
      }
      try {
        const info = await ctx.slack.request("users.info", { user: action.user.id });
        const actorResult = actorFromUsersInfo(action.user.id, info as { ok?: boolean; user?: { is_bot?: boolean; is_app_user?: boolean; bot_id?: string } });
        if (!actorResult.ok) {
          await post(ctx, { text: "Gate could not confirm the Slack user, so the click was ignored." });
          return;
        }
        const pressed = pressedCard(action);
        const client = await clientFor(options.createClient, pressed.target);
        const clicked: Record<string, unknown> | null = pressed.card;
        const here = { teamId: ctx.slack.teamId, channelId: ctx.slack.channelId };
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
          allowedUserIds: await decidersOf(options, here, clicked),
          allowedChannelIds: options.allowedChannelIds,
          policy: options.policy ?? undefined,
          reasonCapture,
          post: (payload: GatePost) => post(ctx, payload),
          ...decisionAudit({ via: "slack", slackUserId: action.user.id, teamId: ctx.slack.teamId ?? null, channelId: ctx.slack.channelId, requestTraceId: slackRequestTrace({ teamId: ctx.slack.teamId ?? "", channelId: ctx.slack.channelId, ts: action.triggerId ?? action.messageTs ?? "" }) }),
        });
        // Owner, 2026-12-08: what became of the press, including a refusal the
        // person is not shown (lib/interaction-log.mjs).
        // Owner, 2026-12-08: a person whose press is not recorded is told, whatever
        // the reason; only a bot's click is ignored without a word.
        const whispered = result.status === "ignored" && Boolean(result.reason) && !/^bot click/.test(String(result.reason));
        await recordResult(action, ctx, { status: result.status, reason: (result as { reason?: unknown }).reason ?? null, told: result.status !== "ignored" || whispered });
        // CD-039: someone who may not decide this gate is told so, privately.
        if (whispered) {
          await whisper(slackOf(ctx), { channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }, action.user.id, typeof (result as { say?: unknown }).say === "string" ? String((result as { say?: unknown }).say) : `Your click was not recorded: ${String(result.reason)}. Nothing was changed. Try again on the newest card in this thread; if it happens again, tell the platform team.`).catch(() => undefined);
          return;
        }
        if (result.status === "needs-reason" && (result as { capture?: string }).capture === "card") {
          const button = (result as { button?: Record<string, any> }).button;
          if (button) await swapCardControls(ctx, action.messageTs, () => reasonEntryBlocks(button), JSON.stringify(button));
          return;
        }
        return await followGateResult(options, ctx, result, { client, here, clicked, messageTs: action.messageTs, userId: action.user.id, cards });
      } catch (error) {
        console.error(`[slack-gate] agent=${options.agent} ${scrub(error)}`);
        await recordResult(action, ctx, { status: "error", reason: scrub(error).slice(0, 120), told: true });
        try {
          await post(ctx, { text: gateFailureText(scrub(error)) });
        } catch {
          console.error(`[slack-gate] agent=${options.agent} could not post the failure`);
        }
      }
    },
    // Owner, 2026-12-10 (org-brain-ui #38): a decision taken on Org Brain UI.
    // It is recorded like a click (handleWebDecision), then followed in the
    // project's Slack thread exactly as a click there: the thread is told, the
    // Slack card closes, and the next step or the revision starts. follow: the
    // work after the answer, for the caller's waitUntil.
    // Owner, 2026-12-13: agent and reauthorize: an AI agent deciding for the
    // person under a grant (lib/agent-api.mjs). It is followed as the
    // person's own decision, and the thread names the agent.
    async onWebDecision(input: { card: WebCard; person: { orgId: string; userId: string; name: string; slackUserId?: string | null }; action: string; reason?: string | null; idempotencyKey?: string | null; teamId: string | null; agent?: { id: string; name: string; grant: string; keyId?: string | null } | null; reauthorize?: (() => Promise<{ allowed: boolean; reason?: string }>) | null; requestTraceId?: string | null }) {
      const { card, person } = input;
      // Org brain #449: a card of a web thread is followed in that thread.
      const request = isWebChannel(card.channel_id) ? webThreadRequest : slackWebApi(fetch, input.teamId);
      const ctx = { slack: { channelId: card.channel_id, threadTs: card.thread_ts, teamId: input.teamId ?? undefined, request }, send: async () => undefined } as unknown as SlackInteractionContext;
      const clicked = { projectId: card.project_key, stage: card.stage, repo: card.repo || null, pr: Number(card.pr), headSha: card.head_sha };
      const client = await clientFor(options.createClient, { projectId: card.project_key, repo: card.repo || null });
      const result = (await handleWebDecision({ client, card, person, action: input.action, reason: input.reason ?? undefined, idempotencyKey: input.idempotencyKey ?? null, env: process.env, post: (payload: GatePost) => post(ctx, payload), agent: input.agent ?? null, reauthorize: input.reauthorize ?? undefined, ...decisionAudit({ via: input.agent ? "agent" : "web", orgId: person.orgId, userId: person.userId, slackUserId: person.slackUserId ?? null, cardId: card.id, agent: input.agent ?? null, reason: input.agent ? input.reason ?? null : null, requestTraceId: input.requestTraceId ?? null }) })) as GateResult;
      const cards = options.cards === undefined ? cardRegistry() : options.cards;
      const follow = ["approved", "rejected", "revise", "reject-draft", "approval-recorded"].includes(String(result.status))
        ? followGateResult(options, ctx, result, { client, here: { teamId: input.teamId, channelId: card.channel_id }, clicked, messageTs: card.message_ts, userId: input.agent ? null : person.slackUserId ?? null, name: input.agent ? `${input.agent.name} (AI agent for ${person.name})` : person.name, cards, allowedUserIds: [`web:${person.orgId}:${person.userId}`], actor: person.slackUserId ? { userId: person.slackUserId, teamId: input.teamId, channelId: card.channel_id, threadTs: card.thread_ts } : null }).catch((error) => console.error(`[slack-gate] agent=${options.agent} web follow ${scrub(error)}`))
        : Promise.resolve();
      return { result, follow };
    },
    async consumeReasonReply(ctx: SlackInboundMessageContext, message: SlackMessage) {
      try {
        const thread = await threadOf(ctx);
        const hasPending = thread.some((entry) => Boolean(entry.botId) && entry.text.includes("factory-gate-pending"));
        const where = { thread: ctx.slack.threadTs ?? null, msg: message.ts };
        if (!hasPending) {
          trace({ ...where, step: "gate-reason", pending: false });
          return false;
        }
        const pendingRecord = pendingFromThread(thread.map((entry) => ({ text: entry.text, isBot: Boolean(entry.botId) })));
        const traced = { project: pendingRecord?.projectId ?? null, ...where, pr: Number(pendingRecord?.pr) || null, stage: pendingRecord?.stage ?? null };
        const client = await clientFor(options.createClient, pendingRecord ? { projectId: pendingRecord.projectId ?? null, repo: pendingRecord.repo ?? null } : null);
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
          threadMessages: thread.map((entry) => ({
            text: entry.text,
            ts: entry.ts,
            isBot: Boolean(entry.botId),
          })),
          trustedWebhook: "eve",
          env: process.env,
          client,
          allowedUserIds: await decidersOf(options, { teamId: message.teamId ?? ctx.slack.teamId, channelId: message.channelId }, pendingRecord),
          allowedChannelIds: options.allowedChannelIds,
          policy: options.policy ?? undefined,
          post: (payload: GatePost) => post(ctx, payload),
          ...decisionAudit({ via: "slack", slackUserId: message.author?.userId ?? null, teamId: message.teamId ?? ctx.slack.teamId ?? null, channelId: message.channelId, requestTraceId: slackRequestTrace({ teamId: message.teamId ?? ctx.slack.teamId ?? "", channelId: message.channelId, ts: message.ts }) }),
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
        if ((result.status === "approved" || result.status === "rejected" || result.status === "revise" || result.status === "reject-draft") && !(result as { replay?: boolean }).replay) {
          const outlook = await approvalOutlook(options, result);
          await post(ctx, decisionNotice(result.status, result.decision as { stage?: string; pr?: number } | undefined, outlook));
          await followDecision(ctx, result.status, result.decision as { stage?: string } | undefined, outlook);
          await logGateDecision(options, result.decision as Record<string, unknown> | undefined, ctx);
        }
        if ((result.status === "revise" || result.status === "reject-draft") && result.decision) {
          await deliverRevision(ctx, result.decision, options.createClient, options.documents?.({ channelId: ctx.slack.channelId, threadTs: ctx.slack.threadTs ?? null }) ?? null, options.findPreview ?? null, null, (result as { requestTraceId?: string | null }).requestTraceId ?? null);
        }
        return true;
      } catch (error) {
        trace({ thread: ctx.slack.threadTs ?? null, msg: message.ts, step: "gate-reason", result: "error" });
        console.error(`[slack-gate] agent=${options.agent} reason ${scrub(error)}`);
        // W0-5: a decision refused for want of its audit record is said, and
        // the reply is the gate's (consumed), so it is not passed on as chat.
        if (error instanceof Error && error.message === AUDIT_REFUSED) {
          await post(ctx, { text: gateFailureText(AUDIT_REFUSED) }).catch(() => undefined);
          return true;
        }
        // W2-1: a Request revision past the step's send-back cap is said too.
        if (error instanceof Error && error.message.startsWith("send-back refused")) {
          await post(ctx, { text: gateFailureText(error.message) }).catch(() => undefined);
          return true;
        }
        return false;
      }
    },
  };
}
