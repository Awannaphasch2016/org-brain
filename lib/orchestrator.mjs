import { annotateGateCards, REGISTER_FILE } from "./open-items.mjs";
import { trace } from "./trace.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";
import { blockForStage, nextAgentAfter, PHASE_BLOCKS, PHASES, phaseForAgent, phaseForStage, SETUP_STAGE, stepTitle } from "./phases.mjs";
import { commentOnPullRequest, commitReadiness, readRepoTextFile } from "./github.mjs";
import { withReadiness } from "./readiness.mjs";
import { nextStepLine, nextStepMessage, pendingDecisionReader } from "./next-step.mjs";
import { actionsForStage } from "./gate-actions.mjs";
import { gateCardTarget } from "./gate-card-target.mjs";
import { withCardLink, withCardNote, withCardSummary } from "./slack-gate.mjs";
import { renderPhaseQuestion } from "./phase-actor.mjs";
import { answerPhaseSession, continuePhaseSession, phaseTaskMessage, projectSetupTaskMessage, readPhaseFollowUp, readPhaseReply, readPhaseTailIndex, startPhaseAgent } from "./phase-hop.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { activeReader, finalNotice, pendingResume, quietBlocks, unfinishedNotice } from "./thread-work.mjs";
import { startedNotice } from "./thread-messages.mjs";
import { buildCardTarget, cardsCarryReview, startBuildReview } from "./review.mjs";
import { planSetupFollowUp } from "./tor-interview.mjs";
import { clientFor } from "./thread-target.mjs";
import { deliveryLog, deliveryReport, sendGateCard } from "./card-delivery.mjs";
import { notifyDevelopers } from "./developer-notice.mjs";
import { definitionOf, nextAgentIn } from "./workflows.mjs";

export const THREAD_PROJECT_KIND = "factory-thread-project";

export function renderThreadProjectBinding({ projectId, threadTs, agent, sessionId, idempotencyKey, pr, repo = null }) {
  return ["```json", JSON.stringify({
    schema: 1,
    kind: THREAD_PROJECT_KIND,
    projectId,
    threadTs: threadTs ?? null,
    agent: agent ?? null,
    sessionId: sessionId ?? null,
    idempotencyKey: idempotencyKey ?? null,
    pr: pr ?? null,
    // CD-036: the repository of that pull request, when the record knows it.
    ...(repo ? { repo } : {}),
  }, null, 2), "```", ""].join("\n");
}

// The binding as it is posted: the record stays in the text, where
// phaseSessionFromThread finds it, and people see one line naming the step.
// Live 2026-11-30: a JSON block was posted after every approval.
export function bindingMessage(binding) {
  const record = parseFencedRecord(String(binding ?? ""), THREAD_PROJECT_KIND);
  const step = stepTitle({ agent: record?.agent ?? null });
  const visible = record?.projectId ? `${step} started for \`${record.projectId}\`.` : `${step} started.`;
  return { text: `${visible}\n${binding}`, blocks: quietBlocks(visible) };
}

export function phaseSessionFromThread(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    const record = parseFencedRecord(message?.text ?? message?.body ?? "", THREAD_PROJECT_KIND);
    if (typeof record?.projectId === "string" && record.projectId) return record;
    // A setup session bound before its project id was chosen.
    if (record?.agent === "tor" && typeof record.sessionId === "string" && record.sessionId) return record;
  }
  return null;
}

// Reads projects/<id>/open-items.md at a gate card's head commit (T1).
export function registerReader(createClient) {
  const read = async ({ projectId, headSha, repo = null }) => readRepoTextFile(await clientFor(createClient, { projectId, repo }), `projects/${projectId}/${REGISTER_FILE}`, headSha);
  // CD-034: the same client reads a card's mandatory checks (readinessReader).
  read.createClient = createClient;
  return read;
}

// CD-034: the readiness of a gate card's commit for its phase, or null.
export function readinessReader(createClient) {
  if (typeof createClient !== "function") return null;
  return async (target) => commitReadiness(await clientFor(createClient, target), { sha: target.headSha, stage: target.stage, projectId: target.projectId, withFailures: true });
}

export async function deliverAnsweredPhase({ answer, actor, threadTs, post, env, fetchImpl, auth, readRegister = null, status = null, recordNotes = null, attachDocument = null, findPreview = null }) {
  await answerPhaseSession({
    agent: answer.agent,
    sessionId: answer.sessionId,
    interactionId: answer.interactionId,
    optionId: answer.optionId,
    actor,
    env,
    fetchImpl,
    auth,
  });
  const turn = await readPhaseFollowUp({
    agent: answer.agent,
    sessionId: answer.sessionId,
    answeredInteractionId: answer.interactionId,
    env,
    fetchImpl,
    auth,
  });
  await deliverPhaseOutput({
    reply: turn.reply,
    question: turn.question,
    cards: turn.cards,
    ended: turn.ended, nextIndex: turn.nextIndex,
    failed: turn.failed ?? null,
    activity: turn.activity ?? null,
    agent: answer.agent,
    sessionId: answer.sessionId,
    threadTs,
    post,
    actor,
    readRegister,
    status,
    recordNotes,
    attachDocument,
    findPreview,
  });
  return turn;
}

// The opening of an agent's reply, as the summary on its gate card: the first
// paragraph, without Markdown emphasis, cut at a sentence end.
export function replySummary(reply, limit = 420) {
  const first = String(reply ?? "").trim().split(/\n\s*\n/)[0] ?? "";
  const plain = first.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s*/gm, "").replace(/\s*\n\s*/g, " ").trim();
  if (plain.length <= limit) return plain;
  const cut = plain.slice(0, limit);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > 80 ? cut.slice(0, end + 1) : `${cut.slice(0, limit - 1)}…`;
}

// Keeps an agent's full reply on the gate's pull request (Q-9).
export function notesRecorder(createClient) {
  const record = async ({ pr, text, projectId = null, repo = null }) => commentOnPullRequest(await clientFor(createClient, { projectId, repo }), pr, `**Notes from the agent for this pull request**\n\n${text}`);
  // L-111: the same pull request keeps the record of a card that did not
  // reach Slack, and a failure nobody in the thread could be told about is
  // reported from here. Whoever can record notes can do both.
  record.delivery = deliveryLog(createClient);
  record.report = async ({ target, outcome, attempts, slack, auto }) =>
    notifyDevelopers(deliveryReport({ target, outcome, attempts, slack, auto, at: new Date().toISOString() }), { client: await clientFor(createClient, target) });
  return record;
}

export async function deliverPhaseOutput({ binding, reply, question, cards, ended = true, nextIndex = null, agent, sessionId, threadTs, post: postRaw, actor = null, review = startBuildReview, readRegister = null, failed = null, activity = null, work = 0, status: statusGiven = null, startStatus = null, recordNotes = null, attachDocument = null, findPreview = null, readinessFor = readinessReader(readRegister?.createClient), threadMessages = null, pendingDecision = pendingDecisionReader(readRegister?.createClient) }) {
  // status: the run's status message (thread-work statusHandle). When it is
  // given, the run's state is shown by editing it, and a new notice is posted
  // only when other output came after it, so the resume notice stays last.
  let posted = false;
  const post = async (payload) => {
    posted = true;
    return postRaw(payload);
  };
  // CD-035: one status message per run, whatever started it. A new session's
  // binding record is kept in that message's text (people see the step that
  // started), so a run a gate approval starts has its status from the first
  // message, not a static "started" line followed by a second message.
  // startStatus: (payload, { carry }) => status handle, from a caller that
  // can post for itself (lib/thread-messages.mjs startRunStatus).
  let status = statusGiven;
  if (binding) {
    const record = parseFencedRecord(String(binding), THREAD_PROJECT_KIND);
    const started = startedNotice({ agent: record?.agent ?? agent ?? null, projectId: record?.projectId ?? null, ref: status?.ref ?? null });
    if (status && "carry" in status) {
      status.carry = binding;
      await status.update(started);
    } else if (!status && typeof startStatus === "function") {
      status = await Promise.resolve(startStatus(started, { carry: binding })).catch(() => null);
      if (!status) await post({ ...bindingMessage(binding), threadTs: threadTs ?? null });
    } else {
      await post({ ...bindingMessage(binding), threadTs: threadTs ?? null });
    }
  }
  // Q-9 (owner, 2026-11-30): when the turn ends with a gate card, the card is
  // what the person reads. The reply's opening becomes the card's summary and
  // the whole reply goes on the pull request. Without a place to keep it, the
  // reply is posted as before rather than lost.
  let shownCards = cards ?? [];
  const target = shownCards.length ? gateCardTarget(shownCards[0]) : null;
  let replyKept = false;
  if (typeof reply === "string" && reply && target && typeof recordNotes === "function") {
    try {
      await recordNotes({ pr: target.pr, text: reply, projectId: target.projectId, repo: target.repo ?? null });
      replyKept = true;
      shownCards = [withCardSummary(shownCards[0], replySummary(reply)), ...shownCards.slice(1)];
    } catch {
      replyKept = false;
    }
  }
  if (typeof reply === "string" && reply && !replyKept) await post({ text: reply, threadTs: threadTs ?? null });
  // T1: each gate card shows the open items due by its gate, read from the
  // register at the card's head commit.
  const postedCards = [];
  // L-111: cards that did not reach Slack. Each has its own notice in the
  // thread (lib/card-delivery.mjs).
  const undelivered = [];
  for (const annotated of await annotateGateCards(shownCards, readRegister)) {
    // PR-7: the document as a draft PDF, posted just before its card, and
    // linked from it. A card goes out without it if the PDF cannot be made.
    let card = annotated;
    const cardTarget = typeof attachDocument === "function" ? gateCardTarget(card) : null;
    if (cardTarget) {
      try {
        const pdf = await attachDocument({ target: cardTarget, status: "draft" });
        if (pdf) posted = true;
        if (pdf?.permalink) card = withCardLink(card, { label: "Open the PDF", url: pdf.permalink });
      } catch (error) {
        console.error(`[documents] draft PDF for ${cardTarget.projectId} ${cardTarget.stage} #${cardTarget.pr} failed: ${error instanceof Error ? error.message : "failed"}`);
      }
    }
    // PR-8: the preview of the commit being decided, or why there is none yet.
    const previewTarget = typeof findPreview === "function" ? gateCardTarget(card) : null;
    if (previewTarget) {
      const preview = await findPreview(previewTarget).catch(() => null);
      if (preview?.url) card = withCardLink(card, { label: preview.label ?? "Open the preview", url: preview.url });
      else if (preview?.note) card = withCardNote(card, preview.note);
    }
    // CD-034: Approve only once every mandatory check has passed; until then
    // the card says which are running or failed (the phase watch updates it).
    const readyTarget = typeof readinessFor === "function" ? gateCardTarget(card) : null;
    if (readyTarget && actionsForStage(readyTarget.stage, "open").includes("approve")) {
      const ready = await readinessFor(readyTarget).catch(() => null);
      if (ready) card = withReadiness(card, ready);
    }
    // L-111: the card is checked against Slack's limits, and Slack's answer
    // is read. Only a card that arrived counts as posted.
    posted = true;
    const sent = await sendGateCard({ post: postRaw, card, threadTs: threadTs ?? null, log: recordNotes?.delivery ?? null, report: recordNotes?.report ?? null, slack: actor?.channelId ? { channel: actor.channelId, threadTs: threadTs ?? null } : null });
    if (sent.status === "delivered") postedCards.push(sent.card);
    else undelivered.push(sent);
  }
  // A build gate card starts the Reviewer Agent (evidence only), unless the
  // build was already reviewed inside its own run (T4): then the card carries
  // the review and a second one would only repeat it.
  if (review && buildCardTarget(cards) && !cardsCarryReview(cards)) {
    await review({
      cards,
      threadTs: threadTs ?? null,
      post,
      recordNotes,
      startAgent: (input) => startPhaseAgent({ ...input, actor }),
      readReply: (invoked) => readPhaseReply({ agent: invoked.agent, sessionId: invoked.sessionId }),
    });
  }
  if (question && agent && sessionId) {
    const card = renderPhaseQuestion({ agent, sessionId, question });
    await post({ text: card.text, blocks: card.blocks, threadTs: threadTs ?? null });
  }
  const startedAt = status?.startedAt ?? null;
  const ref = status?.ref ?? null;
  // A failed or cancelled turn is said plainly, never shown as still working.
  if (failed) {
    const stopped = finalNotice({ agent, state: "failed", failed, startedAt, ref });
    if (status) await status.update(stopped);
    else await postRaw({ ...stopped, threadTs: threadTs ?? null });
    return;
  }
  if (ended === false) {
    // Owner, 2026-12-04 (option A): the run's one status holds its position,
    // also when output was posted below it meanwhile. No second notice.
    const count = Number(status?.work?.count ?? 0) + Number(work ?? 0);
    const progress = { stage: status?.stage ?? null, work: count ? { count, total: status?.work?.total ?? null } : null };
    if (status) {
      await status.update(unfinishedNotice({ agent, sessionId, nextIndex, activity, lastActivity: Date.now(), startedAt, ref, ...progress }));
      // A run that outlasts its first read is pinned until it ends.
      if (typeof status.pin === "function") await status.pin();
      return;
    }
    await postRaw({ ...unfinishedNotice({ agent, sessionId, nextIndex, activity, lastActivity: Date.now(), startedAt: startedAt ?? Date.now(), ...progress }), threadTs: threadTs ?? null });
    return;
  }
  // Owner, 2026-12-04: the turn ends with the person's next step, worked out
  // from what was posted and from the thread (lib/next-step.mjs).
  const decision = nextStepLine({ cards: postedCards, ended }).includes("card above");
  const cardMissing = undelivered.length > 0 && !decision;
  if (status) await status.update(finalNotice({ agent, state: question ? "waiting" : decision ? "decision" : cardMissing ? "undelivered" : "done", startedAt, ref }));
  // The notice about the card says what happens next.
  if (cardMissing && !question) return;
  let pending = null;
  if (!decision && !question && typeof pendingDecision === "function") pending = await pendingDecision(threadMessages).catch(() => null);
  const line = nextStepLine({ cards: postedCards, question, ended, failed, pending });
  if (line) await postRaw({ ...nextStepMessage(line), threadTs: threadTs ?? null });
}

export function projectIdFromThread(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    const text = message?.text ?? message?.body ?? "";
    const record = parseFencedRecord(text, THREAD_PROJECT_KIND);
    if (typeof record?.projectId === "string" && record.projectId) return record.projectId;
  }
  return null;
}

export const BOT_IDENTITY = "ISO Workflows";
export const PHASE_REQUEST_URL = "https://wewebplus-software-factory.vercel.app/eve/specification/v1/slack";

// Derived from lib/phases.mjs: entry i starts PHASES[i]'s agent after the
// previous phase (setup for the first).
export const PHASE_SEQUENCE = PHASES.map((phase, index) => ({
  phase: index === 0 ? SETUP_STAGE : PHASES[index - 1].agent,
  step: phase.agent,
  agent: phase.agent,
}));

const DOCUMENTS = PHASE_BLOCKS;

function statusOf(projectState, key) {
  return projectState?.[key]?.status ?? "none";
}

export function routeFor(projectState) {
  if (!projectState || projectState.status === "rejected") return null;
  if (DOCUMENTS.some((key) => statusOf(projectState, key) === "rejected")) return null;
  // CD-037: the project's workflow definition owns the phase order
  // (lib/workflows.mjs). A project that names none is routed nowhere.
  const definition = definitionOf(projectState);
  if (!definition) return null;
  const phases = definition.phases;
  const entry = (index) => (phases[index] ? { phase: index === 0 ? SETUP_STAGE : phases[index - 1].agent, step: phases[index].agent, agent: phases[index].agent } : null);
  // A baseline flagged for review goes back to its own phase first.
  const review = phases.findIndex((phase) => statusOf(projectState, phase.block) === "needs-review");
  if (review >= 0) return entry(review);
  // Otherwise the phase after the latest approved one; null after the last.
  let latest = -1;
  phases.forEach((phase, index) => {
    if (statusOf(projectState, phase.block) === "approved") latest = index;
  });
  return entry(latest + 1);
}

function cloneState(projectState) {
  return JSON.parse(JSON.stringify(projectState));
}

export function createWorkflowThread(projectState) {
  return {
    bot: BOT_IDENTITY,
    requestUrl: PHASE_REQUEST_URL,
    projectState: cloneState(projectState),
    messages: [],
  };
}

function agentPost(thread, agent, text, source) {
  thread.messages.push({ role: "agent", agent, bot: thread.bot, text, source });
}

export function postSlackMessage(thread, text) {
  const route = routeFor(thread.projectState);
  const before = thread.projectState;
  thread.messages.push({ role: "user", text, agent: route?.agent ?? null });
  if (route) {
    agentPost(thread, route.agent, `ISO Workflows received that for ${route.agent}.`, "slack-message");
  }
  return {
    agent: route?.agent ?? null,
    advanced: false,
    posted: Boolean(route),
    requestUrl: thread.requestUrl,
    projectState: before,
  };
}

function transitionMatches(projectState, event) {
  if (!projectState || !event) return false;
  const route = routeFor(projectState);
  const first = nextAgentIn(projectState, SETUP_STAGE);
  if (event.completedStage === SETUP_STAGE && event.next === first) return route?.agent === first;
  const phase = phaseForStage(event.completedStage);
  if (!phase) return false;
  const next = nextAgentIn(projectState, phase.stage) ?? null;
  if ((event.next ?? null) !== next) return false;
  const status = statusOf(projectState, phase.block);
  // The completing phase is still current, or the state already moved on.
  if (route?.agent === phase.agent && status !== "approved") return true;
  return status === "approved" && (route?.agent ?? null) === next;
}

function withApproved(projectState, key) {
  const next = cloneState(projectState);
  next[key] = { ...(next[key] ?? {}), status: "approved" };
  return next;
}

export function applyGateEvent(thread, event) {
  const setup = planSetupFollowUp(event);
  if (setup) {
    const route = routeFor(thread.projectState);
    if (route?.agent !== "tor") return { advanced: false, agent: route?.agent ?? null, posted: false, requestUrl: thread.requestUrl };
    agentPost(thread, "tor", setup.prompt, "gate-event");
    return { advanced: false, agent: "tor", posted: true, requestUrl: thread.requestUrl };
  }
  if (!transitionMatches(thread.projectState, event)) {
    return { advanced: false, agent: routeFor(thread.projectState)?.agent ?? null, posted: false, requestUrl: thread.requestUrl };
  }
  const completed = blockForStage(event.completedStage);
  if (completed) thread.projectState = withApproved(thread.projectState, completed);
  const route = routeFor(thread.projectState);
  if (route) {
    agentPost(
      thread,
      route.agent,
      `${route.agent} is starting from the gate transition. No user message is required.`,
      "gate-event",
    );
  }
  return { advanced: true, agent: route?.agent ?? null, posted: Boolean(route), requestUrl: thread.requestUrl };
}

export function projectIdFromSlackText(text) {
  const match = String(text ?? "").match(/\bProject `([a-z0-9][a-z0-9-]*)`/);
  return match?.[1] ?? null;
}

export async function loadOrchestratorProject(client, projectId) {
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const ref = repository?.default_branch;
  if (typeof ref !== "string" || !ref) return null;
  const yaml = await readRepoTextFile(client, `projects/${projectId}/project.yaml`, ref);
  if (!yaml) return null;
  return parseSimpleYaml(yaml);
}

export function dispatchSpecificationInbound({ projectState, text, requestUrl = PHASE_REQUEST_URL }) {
  const route = routeFor(projectState);
  return {
    agent: route?.agent ?? null,
    phase: route?.phase ?? null,
    step: route?.step ?? null,
    advanced: false,
    requestUrl,
    bot: BOT_IDENTITY,
    text,
    prompt: route ? `${BOT_IDENTITY} routed this message to ${route.agent}. ${text}` : null,
    projectState,
  };
}

export async function startFromTransition(projectState, event, startAgent = startPhaseAgent, actor = null) {
  if (!transitionMatches(projectState, event) || !event?.next) {
    return { advanced: false, agent: null, invoked: null, event, messages: [] };
  }
  const message = phaseTaskMessage({
    agent: event.next,
    projectId: event.projectId ?? projectState?.id,
    threadTs: actor?.threadTs,
  });
  const invoked = await startAgent({ agent: event.next, message, actor });
  return {
    advanced: true,
    agent: event.next,
    invoked,
    event,
    messages: [{ role: "agent", agent: event.next, source: "session", text: message }],
  };
}

export async function handleSpecificationInbound({
  projectState,
  text,
  threadMessages,
  startAgent = startPhaseAgent,
  continueAgent = continuePhaseSession,
  readReply = readPhaseReply,
  readTail = readPhaseTailIndex,
  recordSession,
  actor = null,
  requestUrl = PHASE_REQUEST_URL,
  now = Date.now(),
  tailSleep = undefined,
  mustSend = false,
}) {
  const continueAndRead = async (target) => {
    const tail = await streamTail(readTail, target, { sleep: tailSleep });
    // Without a known end, the reply cannot be told apart from older output:
    // send nothing and say so, instead of posting an older answer.
    if (readTail && tail == null) throw new Error(`could not find where ${target.agent}'s output ends; the message was not sent`);
    const invoked = await continueAgent({ ...target, message: text ?? "", actor });
    const turn = await readBoundTurn(readReply, tail == null ? invoked : { ...invoked, startIndex: tail + 1 });
    return { invoked, turn };
  };
  const latest = phaseSessionFromThread(threadMessages);
  const projectId = latest?.projectId ?? projectIdFromThread(threadMessages) ?? projectState?.id;
  const dispatched = dispatchSpecificationInbound({ projectState, text, requestUrl });
  // A thread stays bound to its last session. Once that session's phase is
  // approved and the router names a later phase, the message starts the later
  // phase instead (live 2026-11-29: after the SRS was approved, "what is
  // next?" went back to the finished SRS session).
  const boundPhase = phaseForAgent(latest?.agent);
  const boundDone = Boolean(
    boundPhase
      && dispatched.agent
      && dispatched.agent !== latest.agent
      && statusOf(projectState, boundPhase.block) === "approved",
  );
  const bound = boundDone ? { projectId, threadTs: latest.threadTs } : latest;
  const where = { project: projectId ?? null, thread: actor?.threadTs ?? bound?.threadTs ?? null };
  trace({ ...where, step: "phase-target", bound: latest?.agent ?? null, boundSession: latest?.sessionId ?? null, boundDone, router: dispatched.agent ?? null });
  if (bound?.sessionId) {
    // The latest app output is an unfinished notice for this session: read
    // the rest of that turn from where the last read stopped, and send the
    // agent nothing new.
    // mustSend (a recorded revision): the message is always sent; an earlier
    // notice in the thread never turns it into a re-read of an older turn.
    const resume = mustSend ? null : pendingResume(threadMessages, bound.sessionId);
    if (resume) {
      trace({ ...where, step: "phase-session", action: "resume-reading", agent: bound.agent, session: bound.sessionId });
      const invoked = { agent: bound.agent, sessionId: bound.sessionId };
      const turn = await readBoundTurn(readReply, { ...invoked, startIndex: resume.startIndex });
      return { ...dispatched, agent: bound.agent, advanced: false, invoked, projectId, resumed: true, caughtUp: true, reply: turn.reply, question: turn.question, cards: turn.cards, ended: turn.ended, nextIndex: turn.nextIndex, failed: turn.failed ?? null, activity: turn.activity ?? null, work: turn.work ?? 0, resume, binding: null };
    }
    // Another reader is still reading this session: pass the message on and
    // leave the reading to it, so nothing is posted twice.
    const reading = mustSend ? null : activeReader(threadMessages, now);
    if (reading) {
      trace({ ...where, step: "phase-session", action: "pass-to-active-reader", agent: bound.agent, session: bound.sessionId });
      const invoked = await continueAgent({ agent: bound.agent, sessionId: bound.sessionId, message: text ?? "", actor });
      return { ...dispatched, agent: bound.agent, advanced: false, invoked, projectId, resumed: true, deferredTo: reading.ref, reply: "Passed to the agent. Its answer will be posted with the reply it is already working on.", question: null, cards: [], ended: true, nextIndex: null, binding: null };
    }
    const { invoked, turn } = await continueAndRead({ agent: bound.agent, sessionId: bound.sessionId });
    trace({ ...where, step: "phase-session", action: "continue", agent: bound.agent, session: bound.sessionId, reply: Boolean(turn.reply), cards: turn.cards?.length ?? 0, ended: turn.ended ?? null, failed: Boolean(turn.failed) });
    return { ...dispatched, agent: bound.agent, advanced: false, invoked, projectId, resumed: true, reply: turn.reply, question: turn.question, cards: turn.cards, ended: turn.ended, nextIndex: turn.nextIndex, failed: turn.failed ?? null, activity: turn.activity ?? null, binding: null };
  }
  const agent = bound?.agent && !bound.sessionId ? bound.agent : dispatched.agent;
  if (!agent) {
    trace({ ...where, step: "phase-session", action: "none", reason: "no-agent-for-project" });
    return { ...dispatched, invoked: null, projectId, resumed: false, reply: null, binding: null };
  }
  if (recordSession && bound?.pr && bound?.idempotencyKey) {
    const existing = await recordSession({
      pr: bound.pr,
      repo: bound.repo ?? null,
      idempotencyKey: bound.idempotencyKey,
      projectId,
      agent,
    });
    if (existing?.sessionId) {
      const { invoked, turn } = await continueAndRead({ agent: existing.agent ?? agent, sessionId: existing.sessionId });
      return { ...dispatched, agent: invoked.agent, advanced: false, invoked, projectId, resumed: true, reply: turn.reply, question: turn.question, cards: turn.cards, ended: turn.ended, nextIndex: turn.nextIndex, failed: turn.failed ?? null, activity: turn.activity ?? null, binding: null };
    }
  }
  const message = phaseTaskMessage({ agent, projectId, text, threadTs: bound?.threadTs });
  const invoked = await startAgent({ agent, message, actor });
  if (recordSession && bound?.pr && bound?.idempotencyKey && invoked?.sessionId) {
    const stored = await recordSession({
      pr: bound.pr,
      repo: bound.repo ?? null,
      idempotencyKey: bound.idempotencyKey,
      projectId,
      agent: invoked.agent,
      sessionId: invoked.sessionId,
    });
    if (stored?.sessionId && stored.sessionId !== invoked.sessionId) {
      const { invoked: continued, turn } = await continueAndRead({ agent: stored.agent ?? agent, sessionId: stored.sessionId });
      return { ...dispatched, agent: continued.agent, advanced: false, invoked: continued, projectId, resumed: true, reply: turn.reply, question: turn.question, cards: turn.cards, ended: turn.ended, nextIndex: turn.nextIndex, failed: turn.failed ?? null, activity: turn.activity ?? null, binding: null };
    }
  }
  const turn = await readBoundTurn(readReply, invoked);
  trace({ ...where, step: "phase-session", action: "start", agent: invoked?.agent ?? agent, session: invoked?.sessionId ?? null, reply: Boolean(turn.reply), cards: turn.cards?.length ?? 0, ended: turn.ended ?? null, failed: Boolean(turn.failed) });
  const reply = turn.reply;
  const question = turn.question;
  const cards = turn.cards;
  const ended = turn.ended;
  const nextIndex = turn.nextIndex;
  const binding = renderThreadProjectBinding({
    projectId,
    threadTs: bound?.threadTs,
    agent: invoked.agent,
    sessionId: invoked.sessionId,
    idempotencyKey: bound?.idempotencyKey,
    pr: bound?.pr,
    repo: bound?.repo ?? null,
  });
  return { ...dispatched, agent, advanced: false, invoked, projectId, resumed: false, reply, question, cards, ended, nextIndex, failed: turn.failed ?? null, activity: turn.activity ?? null, binding };
}

// A new project has no projects/<id>/ yet, so the Specification Agent cannot
// load it. A top-level message that mentions the bot and names no project is
// handed to the TOR agent, which owns create_project and the setup gate.
export function isNewProjectRequest({ projectId, botMentioned, threadMessages, isTopLevel }) {
  if (projectId || !botMentioned || !isTopLevel) return false;
  return !phaseSessionFromThread(threadMessages);
}

function setupProjectIdFromCards(cards) {
  for (const card of cards ?? []) {
    const actions = card.blocks?.find((block) => block?.type === "actions");
    for (const element of actions?.elements ?? []) {
      try {
        const value = JSON.parse(element?.value ?? "");
        if (value?.stage === "setup" && typeof value.projectId === "string" && value.projectId) return value.projectId;
      } catch {
        // not a gate button value
      }
    }
  }
  return null;
}

export async function startProjectSetup({
  text,
  torFile = null,
  actor = null,
  channelId,
  messageTs,
  threadTs,
  startAgent = startPhaseAgent,
  readReply = readPhaseReply,
}) {
  const message = projectSetupTaskMessage({ text, channelId, messageTs, threadTs, torFile });
  const invoked = await startAgent({ agent: "tor", message, actor });
  const turn = await readBoundTurn(readReply, invoked);
  const projectId = setupProjectIdFromCards(turn.cards);
  // The binding keeps later thread messages on this TOR session while the setup
  // pull request is open and projects/<id>/ is not on the default branch yet.
  // It is posted even when no project exists yet (live 2026-11-29: setup was
  // refused, and the owner's reply in the thread got no answer at all).
  const binding = invoked?.sessionId
    ? renderThreadProjectBinding({ projectId: projectId ?? null, threadTs, agent: invoked.agent ?? "tor", sessionId: invoked.sessionId })
    : null;
  return { agent: "tor", invoked, projectId, reply: turn.reply, question: turn.question, cards: turn.cards, ended: turn.ended, nextIndex: turn.nextIndex, failed: turn.failed ?? null, activity: turn.activity ?? null, binding };
}

// The stream tail before a message is sent. A failed or unsupported read gives
// null, and the reply is then read from the start as before.
// Where the session's output ends before a message is sent, so only the
// answer to that message is read. A failed lookup is tried again; it never
// falls back to reading from the start, which posts an older answer as the
// new one (live 2026-12-02: a revision got the agent's previous answer back
// within seconds, marked finished, and nothing followed the real work).
export const TAIL_ATTEMPTS = 3;

async function streamTail(readTail, target, { attempts = TAIL_ATTEMPTS, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) } = {}) {
  if (!readTail || !target?.sessionId) return null;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const tail = await readTail({ agent: target.agent, sessionId: target.sessionId });
      if (Number.isInteger(tail) && tail >= -1) return tail;
    } catch {
      // tried again below
    }
    if (attempt < attempts) await sleep(500 * attempt);
  }
  return null;
}

export async function readBoundTurn(readReply, invoked) {
  if (!readReply || !invoked?.sessionId) return { reply: null, question: null, cards: [], ended: true };
  try {
    const turn = await readReply(invoked);
    if (typeof turn === "string") return { reply: turn || null, question: null, cards: [], ended: true };
    return {
      reply: typeof turn?.reply === "string" && turn.reply ? turn.reply : null,
      question: turn?.question ?? null,
      cards: Array.isArray(turn?.cards) ? turn.cards : [],
      ended: turn?.ended !== false,
      nextIndex: Number.isInteger(turn?.nextIndex) ? turn.nextIndex : null,
      activity: turn?.activity ?? null,
      failed: turn?.failed ?? null,
      work: Number.isInteger(turn?.work) ? turn.work : 0,
    };
  } catch {
    // A failed read posts nothing and keeps the place it started from, so
    // the next read picks the run up again. Live 2026-12-03: a failed read
    // left no resume point, and the Testing card for #302 was never posted.
    return { reply: null, question: null, cards: [], ended: false, nextIndex: Number.isInteger(invoked.startIndex) ? invoked.startIndex : 0, readFailed: true };
  }
}
