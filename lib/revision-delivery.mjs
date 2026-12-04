// A recorded Request revision reaches its agent exactly once (owner,
// 2026-12-02). Live 2026-12-02 the gate recorded two revisions of the test
// pull request, but neither was sent: the revision path dropped which thread
// messages were the app's, so an old "still working" notice looked current,
// and the gate re-read the agent's previous answer instead of sending the
// revision. Now a revision is always sent, its delivery is recorded on the
// pull request, and the phase watch re-sends a recorded revision that has no
// delivery record.
import { commentOnPullRequest, getPullRequestStatus, listIssueComments } from "./github.mjs";
import { parseDecisionComment, parseFencedRecord } from "./gate-decision.mjs";
import { deliverPhaseOutput, handleSpecificationInbound, notesRecorder, phaseSessionFromThread, registerReader } from "./orchestrator.mjs";
import { actorFromDecision } from "./phase-actor.mjs";
import { continuePhaseSession, readPhaseReply, readPhaseTailIndex } from "./phase-hop.mjs";
import { pendingFromThread, revisionInstruction } from "./slack-gate.mjs";
import { finalNotice, runPhaseWork, workRef } from "./thread-work.mjs";
import { trace } from "./trace.mjs";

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
}) {
  const instruction = revisionInstruction(decision);
  const where = { project: String(decision?.projectId ?? ""), thread: threadTs ?? null, pr: Number(decision?.pr) || null };
  if (!instruction) return { status: "no-instruction" };
  const messages = threadMessages ?? [];
  const bound = phaseSessionFromThread(messages);
  const post = async (payload) => {
    const body = { channel: channelId, text: payload.text };
    const thread = payload.threadTs ?? threadTs;
    if (thread) body.thread_ts = thread;
    if (payload.blocks && payload.blocks.length > 0) body.blocks = payload.blocks;
    return slack("chat.postMessage", body);
  };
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
          const client = await createClient();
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
        await post({ text: "Gate recorded the revision, but could not reach the agent. ISO Workflows tries again in a few minutes." });
        if (status) await status.update(finalNotice({ state: "failed", ref })).catch(() => undefined);
      }
    },
  });
  return { status: outcomeStatus };
}

// For the phase watch: re-send a thread's recorded revision that never
// reached its agent. Returns null when there is nothing to send.
export function revisionRedeliverer({ createClient, attachDocument = null, findPreview = null, deliver = deliverRecordedRevision }) {
  return async ({ slack, channelId, threadTs, messages, now = Date.now() }) => {
    const client = await createClient();
    const decision = await undeliveredRevision(client, messages, { now });
    if (!decision) return null;
    trace({ project: decision.projectId ?? null, thread: threadTs, pr: Number(decision.pr) || null, step: "revision-redeliver" });
    return deliver({ slack, channelId, threadTs, threadMessages: messages, decision, createClient, attachDocument, findPreview, attempt: String(Math.floor(now / 60000)) });
  };
}
