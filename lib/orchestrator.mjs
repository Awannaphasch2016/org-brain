import { chapterMessage } from "./chapters.mjs";
import { mergeNotes, mergeTeams } from "./run-team.mjs";
import { projectOfThreadRef, recordRun, turnEntries } from "./run-log.mjs";
import { annotateGateCards, decisionCounts, decisionsLine, decisionsUrl, REGISTER_FILE } from "./open-items.mjs";
import { trace } from "./trace.mjs";
import { parseFencedRecord } from "./gate-decision.mjs";
import { blockForStage, nextAgentAfter, PHASE_BLOCKS, PHASES, phaseForAgent, phaseForStage, SETUP_STAGE, stepTitle } from "./phases.mjs";
import { commentOnPullRequest, commitReadiness, listIssueComments, readRepoTextFile } from "./github.mjs";
import { withReadiness } from "./readiness.mjs";
import { publishWaiting } from "./agent-bus-notify.mjs";
import { nextStepLine, nextStepMessage, pendingDecisionReader } from "./next-step.mjs";
import { actionsForStage } from "./gate-actions.mjs";
import { gateCardTarget } from "./gate-card-target.mjs";
import { approvalPlanFor } from "./approval-plan.mjs";
import { changesUrl, draftDocumentLabel, FROM_DOCUMENT, GATE_SUMMARY_BLOCK, LINK_LABELS, withApprovers, withCardLink, withCardNote, withCardRevision, withCardSummary } from "./slack-gate.mjs";
import { renderPhaseQuestion } from "./phase-actor.mjs";
import { answerFromText, answerPhaseSession, continuePhaseSession, phaseSessionMessage, phaseTaskMessage, readOpenInteraction, readPhaseFollowUp, readPhaseReply, readPhaseTailIndex, startPhaseAgent } from "./phase-hop.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { activeReader, finalNotice, pendingResume, quietBlocks, unfinishedNotice } from "./thread-work.mjs";
import { runNamedByStatus, startedNotice } from "./thread-messages.mjs";
import { buildCardTarget, cardsCarryReview, startBuildReview } from "./review.mjs";
import { planSetupFollowUp } from "./tor-interview.mjs";
import { clientFor } from "./thread-target.mjs";
import { deliveryLog, deliveryReport, sendGateCard, threadLink } from "./card-delivery.mjs";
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
  return phaseRecordFromThread(messages)?.record ?? null;
}

// The thread's record as phaseSessionFromThread finds it, with the ts of the
// message it was read from. The watch logs that ts when it leaves a thread
// alone (issue #404: a status named its run, and no record did).
export function phaseRecordFromThread(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    const record = parseFencedRecord(message?.text ?? message?.body ?? "", THREAD_PROJECT_KIND);
    if (typeof record?.projectId === "string" && record.projectId) return { record, ts: message?.ts ?? null };
    // A setup session bound before its project id was chosen.
    if (record?.agent === "tor" && typeof record.sessionId === "string" && record.sessionId) return { record, ts: message?.ts ?? null };
  }
  return null;
}

// The run that the app's newest (v 2) status names, when that status is at
// least as new as the message the thread's record was read from and names
// another run; otherwise null. found: phaseRecordFromThread's result.
// Issue #435 (live 2026-12-11, lunch-poll-runner-1): the newest record named
// the finished Architecture run, while the newest status, posted after it,
// named Build's run. The watch followed the record, so Build's status froze
// at its first minutes and its card was never posted, and a "continue"
// started a second Build run. A status someone else posted never counts
// (runNamedByStatus reads the app's messages only).
export function newerStatusRun(found, messages) {
  const recorded = found?.record ?? null;
  if (!recorded?.projectId || !recorded.sessionId || found.ts === null || found.ts === undefined) return null;
  const named = runNamedByStatus(messages);
  if (!named || named.sessionId === recorded.sessionId || named.messageTs === null || named.messageTs === undefined) return null;
  return Number(named.messageTs) >= Number(found.ts) ? named : null;
}

// The thread's record with the run a status names in place of its own (the
// gate transition's pull request and key belong to the record's run), and
// that record as a status carries it, so the status's next edit keeps it.
export function recordForRun(recorded, named, threadTs = null) {
  const bound = { ...recorded, agent: named.agent, sessionId: named.sessionId, ...(recorded?.sessionId ? { idempotencyKey: null, pr: null } : {}) };
  const carry = renderThreadProjectBinding({
    projectId: recorded.projectId,
    threadTs: recorded.threadTs ?? threadTs ?? null,
    agent: named.agent,
    sessionId: named.sessionId,
    ...(recorded.repo ? { repo: recorded.repo } : {}),
  });
  return { bound, carry };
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

// The summary a step's tool put on its card from the document itself, or null
// when the card still has its default opening.
export function documentSummary(card) {
  const text = String((card?.blocks ?? []).find((block) => block?.block_id === GATE_SUMMARY_BLOCK)?.text?.text ?? "").trim();
  if (!text || /^(The agent's work for this step is in pull request #|This card replaces an earlier one)/.test(text)) return null;
  const at = text.indexOf(FROM_DOCUMENT);
  return at < 0 ? text : text.slice(at + FROM_DOCUMENT.length).trim();
}

// Keeps an agent's full reply on the gate's pull request (Q-9).
export const BRIEF_KIND = "factory-gate-brief";
const NOTES_HEADING = "**Notes from the agent for this pull request**";
const CARD_PENDING = "Slack card: not posted yet.";

// L-112: the comment that keeps an agent's reply is the gate brief of one
// revision. It says which revision of the pull request it is for, repeats
// what the card says (the document's summary, the decisions as counts), and
// links to the card once the card is in Slack. The revision is the number of
// briefs this pull request already has, plus one; a commit that already has a
// brief keeps its number.
// previous: [{ revision, headSha }] read from the pull request's comments.
export function renderGateBrief({ stage, pr, projectId, headSha, revision, previousSha = null, repo = null, summary = null, decisions = null, text }) {
  const record = { schema: 1, kind: BRIEF_KIND, projectId, stage, pr, headSha, revision };
  const lines = [`**Gate brief: ${stepTitle({ stage })} · revision ${revision} · commit \`${String(headSha).slice(0, 7)}\`**`, CARD_PENDING];
  if (summary) lines.push("", `**From the document.** ${summary}`);
  if (decisions?.line) lines.push("", `${decisions.line}.${decisions.url ? ` [${LINK_LABELS.decisions}](${decisions.url})` : ""}`);
  if (previousSha && repo) lines.push("", `[${LINK_LABELS.changes} since revision ${revision - 1}](${changesUrl({ repo, pr, headSha, since: previousSha })})`);
  lines.push("", NOTES_HEADING, "", String(text ?? ""), "", `<!-- ${BRIEF_KIND} v1 -->`, "```json", JSON.stringify(record), "```", "");
  return lines.join("\n");
}

// Which revision a new brief is, from the pull request's comments.
export function briefNumber(comments, headSha, botLogin = null) {
  const mine = (comments ?? []).filter((comment) => !botLogin || comment.authorLogin === botLogin);
  const briefs = mine.map((comment) => parseFencedRecord(comment.body, BRIEF_KIND)).filter((record) => Number.isInteger(record?.revision));
  // Notes written before briefs had numbers each count as one revision.
  const older = mine.filter((comment) => String(comment.body ?? "").startsWith(NOTES_HEADING)).length;
  const same = briefs.find((record) => record.headSha === headSha);
  const revision = same?.revision ?? Math.max(older, ...briefs.map((record) => record.revision)) + 1;
  const before = briefs.filter((record) => record.revision < revision).sort((a, b) => b.revision - a.revision)[0] ?? null;
  return { revision, previousSha: before?.headSha ?? null };
}

export function notesRecorder(createClient) {
  const record = async ({ pr, text, projectId = null, repo = null, stage = null, headSha = null, summary = null, decisions = null }) => {
    const client = await clientFor(createClient, { projectId, repo });
    if (!stage || !headSha) return commentOnPullRequest(client, pr, `${NOTES_HEADING}\n\n${text}`);
    const numbered = briefNumber(await listIssueComments(client, pr).catch(() => []), headSha, client.identity?.botLogin ?? null);
    const posted = await commentOnPullRequest(client, pr, renderGateBrief({ stage, pr, projectId, headSha, ...numbered, repo: repo ?? `${client.owner}/${client.repo}`, summary, decisions, text }));
    return { ...numbered, id: posted?.id ?? null, url: posted?.html_url ?? null, body: posted?.body ?? null };
  };
  // The brief gets its link to the card once the card is in Slack.
  record.linkCard = async ({ projectId = null, repo = null, id, body, url }) => {
    if (!id || !body || !url || !body.includes(CARD_PENDING)) return null;
    const client = await clientFor(createClient, { projectId, repo });
    return client.request("PATCH", `/repos/${client.owner}/${client.repo}/issues/comments/${id}`, { body: { body: body.replace(CARD_PENDING, `[Decide in Slack](${url})`) } });
  };
  // L-111: the same pull request keeps the record of a card that did not
  // reach Slack, and a failure nobody in the thread could be told about is
  // reported from here. Whoever can record notes can do both.
  record.delivery = deliveryLog(createClient);
  record.report = async ({ target, outcome, attempts, slack, auto }) =>
    notifyDevelopers(deliveryReport({ target, outcome, attempts, slack, auto, at: new Date().toISOString() }), { client: await clientFor(createClient, target) });
  return record;
}

// Issue #404 (live 2026-12-10, salon-booking-v2b): the record that ties a
// thread to its run goes on the run's status as soon as the session exists.
// Written only once the first read had ended, it was missing when that read
// never finished, and the watch never took the run over: the step's card and
// the error that stopped the run were not posted. Returns true when the
// status carries the record.
export async function carryRunRecord(status, binding, { agent = null } = {}) {
  if (!binding || !status || !("carry" in status)) return false;
  if (status.carry === binding) return true;
  const record = parseFencedRecord(String(binding), THREAD_PROJECT_KIND);
  status.carry = binding;
  await status.update(startedNotice({ agent: record?.agent ?? agent ?? null, projectId: record?.projectId ?? null, ref: status.ref ?? null }));
  return true;
}

export async function deliverPhaseOutput({ binding, reply, question, cards, ended = true, nextIndex = null, agent, sessionId, threadTs, post: postRaw, actor = null, review = startBuildReview, readRegister = null, failed = null, activity = null, work = 0, team = null, recent = null, notes = null, status: statusGiven = null, startStatus = null, recordNotes = null, attachDocument = null, findPreview = null, readinessFor = readinessReader(readRegister?.createClient), threadMessages = null, pendingDecision = pendingDecisionReader(readRegister?.createClient), approvalFor = approvalPlanFor, followLine = null, runLog = recordRun, projectKey = null, workflow = null }) {
  // status: the run's status message (thread-work statusHandle). When it is
  // given, the run's state is shown by editing it, and a new notice is posted
  // only when other output came after it, so the resume notice stays last.
  let posted = false;
  // Plan #347: who has to act next, for the run's final status: the people
  // who may decide its card, or the person the agent asked.
  const waitingFor = new Set();
  // The AI agents that may decide this turn's card for a named approver.
  const actingAgents = [];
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
  // Owner, 2026-12-10: the run is also written down for every channel
  // (lib/run-log.mjs). It never stops the delivery.
  if (typeof runLog === "function") {
    const bound = binding ? parseFencedRecord(String(binding), THREAD_PROJECT_KIND) : null;
    // A turn that continues a session names no project: it is the thread's
    // (org-brain-ui #118, a re-asked SRS question never reached the web).
    const project = projectKey ?? bound?.projectId ?? projectIdFromThread(threadMessages ?? []) ?? (runLog === recordRun ? await projectOfThreadRef({ channelId: actor?.channelId ?? null, threadTs: threadTs ?? actor?.threadTs ?? null }) : null);
    for (const entry of turnEntries({ binding: bound, reply, question, cards, agent, projectKey: project, threadRef: threadTs ?? "", sessionId })) await Promise.resolve(runLog(entry)).catch(() => false);
  }
  if (binding) {
    const record = parseFencedRecord(String(binding), THREAD_PROJECT_KIND);
    const started = startedNotice({ agent: record?.agent ?? agent ?? null, projectId: record?.projectId ?? null, ref: status?.ref ?? null });
    if (status && "carry" in status) {
      await carryRunRecord(status, binding, { agent });
    } else if (!status && typeof startStatus === "function") {
      // A run a gate approval starts opens its phase's chapter (C2, owner
      // 2026-12-15): a text heading and one italic line, above its status.
      const chapter = chapterMessage(phaseForAgent(record?.agent ?? agent)?.id ?? "", { workflow });
      if (chapter) await Promise.resolve(postRaw({ ...chapter, threadTs: threadTs ?? null })).catch(() => undefined);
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
  // The register is read once for the brief and the card.
  const registers = new Map();
  const register = typeof readRegister === "function"
    ? (given) => {
        const key = `${given.pr}:${given.headSha}`;
        if (!registers.has(key)) registers.set(key, Promise.resolve(readRegister(given)));
        return registers.get(key);
      }
    : null;
  // L-112: the brief on the pull request and the card say the same things:
  // which revision this is, the document's own summary when the step's tool
  // gave one, and the decisions as counts.
  let brief = null;
  if (typeof reply === "string" && reply && target && typeof recordNotes === "function") {
    try {
      const first = shownCards[0];
      const own = documentSummary(first);
      const counts = register ? decisionCounts(await Promise.resolve(register(target)).catch(() => null), target.stage) : null;
      const kept = await recordNotes({ pr: target.pr, text: reply, projectId: target.projectId, repo: target.repo ?? null, stage: target.stage, headSha: target.headSha, summary: own, decisions: counts?.total ? { line: decisionsLine(counts, { bold: "**" }), url: decisionsUrl(target) } : null });
      replyKept = true;
      brief = Number.isInteger(kept?.revision) ? kept : null;
      let card = own ? first : withCardSummary(first, replySummary(reply));
      if (brief) {
        card = withCardRevision(card, { ...target, revision: brief.revision });
        if (brief.url) card = withCardLink(card, { label: LINK_LABELS.notes, url: brief.url, replaces: LINK_LABELS.pullRequest });
        if (brief.previousSha && target.repo) card = withCardLink(card, { label: LINK_LABELS.changes, url: changesUrl({ ...target, since: brief.previousSha }) });
      }
      shownCards = [card, ...shownCards.slice(1)];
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
  for (const annotated of await annotateGateCards(shownCards, register)) {
    // PR-7: the document as a draft PDF, posted just before its card, and
    // linked from it. A card goes out without it if the PDF cannot be made.
    let card = annotated;
    const cardTarget = typeof attachDocument === "function" ? gateCardTarget(card) : null;
    if (cardTarget) {
      try {
        const pdf = await attachDocument({ target: cardTarget, status: "draft" });
        if (pdf) posted = true;
        if (pdf?.permalink) card = withCardLink(card, { label: draftDocumentLabel(cardTarget.stage), url: pdf.permalink });
      } catch (error) {
        console.error(`[documents] draft PDF for ${cardTarget.projectId} ${cardTarget.stage} #${cardTarget.pr} failed: ${error instanceof Error ? error.message : "failed"}`);
      }
    }
    // PR-8: the preview of the commit being decided, or why there is none yet.
    const previewTarget = typeof findPreview === "function" ? gateCardTarget(card) : null;
    if (previewTarget) {
      const preview = await findPreview(previewTarget).catch(() => null);
      if (preview?.url) card = withCardLink(card, { label: preview.label ?? "Open the preview", url: preview.url });
      // A link may come with a note: the preview of a commit Vercel did not build.
      if (preview?.note) card = withCardNote(card, preview.note);
    }
    // CD-034: Approve only once every mandatory check has passed; until then
    // the card says which are running or failed (the phase watch updates it).
    const readyTarget = typeof readinessFor === "function" ? gateCardTarget(card) : null;
    if (readyTarget && actionsForStage(readyTarget.stage, "open").includes("approve")) {
      const ready = await readinessFor(readyTarget).catch(() => null);
      if (ready) card = withReadiness(card, ready);
    }
    // CD-045: the card says who decides it: the approvers named for the
    // phase and their rule, that nobody is named, or that the rules are off.
    const decidedBy = typeof approvalFor === "function" ? gateCardTarget(card) : null;
    if (decidedBy) {
      const plan = await approvalFor({ projectId: decidedBy.projectId, stage: decidedBy.stage, teamId: actor?.teamId ?? null, channelId: actor?.channelId ?? null }).catch(() => null);
      if (plan) card = { ...card, blocks: withApprovers(card.blocks, { plan, projectId: decidedBy.projectId, stage: decidedBy.stage }) };
      if (plan?.mode === "named") for (const id of plan.approvers) waitingFor.add(id);
      if (plan?.mode === "named") actingAgents.push(...(plan.agents ?? []));
    }
    // L-111: the card is checked against Slack's limits, and Slack's answer
    // is read. Only a card that arrived counts as posted.
    posted = true;
    const sent = await sendGateCard({ post: postRaw, card, threadTs: threadTs ?? null, log: recordNotes?.delivery ?? null, report: recordNotes?.report ?? null, slack: actor?.channelId ? { channel: actor.channelId, threadTs: threadTs ?? null } : null });
    if (sent.status === "delivered") {
      // The brief links back to the card it belongs to (the first card).
      const link = brief && postedCards.length === 0 && undelivered.length === 0 ? threadLink({ channel: sent.outcome?.channel ?? actor?.channelId ?? null, threadTs: threadTs ?? sent.outcome?.ts ?? null, messageTs: sent.outcome?.ts ?? null }) : null;
      if (link && sent.outcome?.ts && typeof recordNotes?.linkCard === "function") await Promise.resolve(recordNotes.linkCard({ projectId: target.projectId, repo: target.repo ?? null, id: brief.id, body: brief.body, url: link })).catch(() => undefined);
      postedCards.push(sent.card);
    } else undelivered.push(sent);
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
    await post({ text: card.text, blocks: card.blocks, color: card.color, threadTs: threadTs ?? null });
  }
  const startedAt = status?.startedAt ?? null;
  const ref = status?.ref ?? null;
  // A failed or cancelled turn is said plainly, never shown as still working.
  if (failed) {
    // Live 10 Dec (#435): the SRS run's tool posted its card, and only then
    // did the agent's next model call fail. The status offered Try again and
    // the project's line in the channel said "stopped with an error" while
    // the card waited: the tester could not tell whether to decide or retry.
    // A card this turn posted is what the person decides, so the run ends
    // as a decision that names the error after it.
    if ((nextStepLine({ cards: postedCards }) ?? "").includes("card above")) {
      const deciders = [...waitingFor];
      const shown = finalNotice({ agent, state: "decision", failed, startedAt, ref, waitingFor: deciders });
      const notice = !shown.line && target?.stage ? { ...shown, line: { stage: target.stage, state: "decision", waitingFor: deciders } } : shown;
      if (status) await status.update(notice);
      else {
        await postRaw({ ...notice, threadTs: threadTs ?? null });
        if (notice.line && typeof followLine === "function") await Promise.resolve(followLine(notice.line)).catch(() => undefined);
      }
      const line = nextStepLine({ cards: postedCards, deciders, agents: actingAgents });
      if (line) {
        const posted = await postRaw({ ...nextStepMessage(line), threadTs: threadTs ?? null });
        await publishWaiting({ line, channelId: actor?.channelId ?? null, threadTs: threadTs ?? null, messageTs: posted?.ts ?? null, projectId: target?.projectId ?? projectKey ?? null, waitingFor: deciders });
      }
      return;
    }
    const stopped = finalNotice({ agent, state: "failed", failed, startedAt, ref });
    if (status) await status.update(stopped);
    else await postRaw({ ...stopped, threadTs: threadTs ?? null });
    return;
  }
  if (ended === false) {
    // Owner, 2026-12-04 (option A): the run's one status holds its position,
    // also when output was posted below it meanwhile. No second notice.
    const count = Number(status?.work?.count ?? 0) + Number(work ?? 0);
    // A run that had shown "may have stopped" and has moved on since says so.
    const resumedAt = Number.isInteger(status?.stalledFrom) && Number.isInteger(nextIndex) && nextIndex > status.stalledFrom ? Date.now() : status?.resumedAt ?? null;
    // The run's team so far (T1, owner 2026-12-13): what the status held, then what this read saw.
    const members = mergeTeams(status?.team, team);
    const progress = { stage: status?.stage ?? null, work: count ? { count, total: status?.work?.total ?? null } : null, resumedAt, team: members.length ? members : null, recent, notes: mergeNotes(status?.notes, notes) };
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
  // Owner, 2026-12-09: a card posted earlier and still waiting is found in the
  // card registry, so neither the next-step line nor the project's message in
  // the channel says nothing is waiting (live 8 Dec, #386).
  let pending = null;
  if (!decision && !question && !cardMissing && typeof pendingDecision === "function") pending = await pendingDecision(threadMessages, { channelId: actor?.channelId ?? null, threadTs: threadTs ?? null }).catch(() => null);
  let pendingDeciders = [];
  let pendingAgents = [];
  if (pending?.projectId) {
    const plan = await approvalFor({ projectId: pending.projectId, stage: pending.stage, teamId: actor?.teamId ?? null, channelId: actor?.channelId ?? null }).catch(() => null);
    if (plan?.mode === "named") pendingDeciders = [...plan.approvers];
    if (plan?.mode === "named") pendingAgents = [...(plan.agents ?? [])];
  }
  const notice = finalNotice({ agent, state: question ? "waiting" : decision ? "decision" : cardMissing ? "undelivered" : "done", startedAt, ref, waitingFor: question ? [actor?.userId].filter(Boolean) : decision ? [...waitingFor] : [] });
  // A card posted with no agent run behind it (the designer's hand-over) still
  // moves the project's message to "waiting for approval": the card says its
  // step (live 9 Dec, #386 Part F: the UI/UX design card left it unchanged).
  const cardLine = decision && !notice.line && target?.stage ? { stage: target.stage, state: "decision", waitingFor: [...waitingFor] } : null;
  const final = pending?.stage ? { ...notice, line: { stage: pending.stage, state: "decision", waitingFor: pendingDeciders } } : cardLine ? { ...notice, line: cardLine } : notice;
  if (status) await status.update(final);
  else if (final.line && typeof followLine === "function") await Promise.resolve(followLine(final.line)).catch(() => undefined);
  // The notice about the card says what happens next.
  if (cardMissing && !question) return;
  const line = nextStepLine({ cards: postedCards, question, ended, failed, pending, deciders: decision ? [...waitingFor] : [], agents: decision ? actingAgents : pendingAgents });
  if (line) {
    const posted = await postRaw({ ...nextStepMessage(line), threadTs: threadTs ?? null });
    // Owner, 2026-12-12: a wait on a person is published to the agent bus.
    const waitingOn = question ? [actor?.userId] : decision ? [...waitingFor] : pendingDeciders;
    await publishWaiting({ line, channelId: actor?.channelId ?? null, threadTs: threadTs ?? null, messageTs: posted?.ts ?? null, projectId: target?.projectId ?? pending?.projectId ?? projectKey ?? null, waitingFor: waitingOn });
  }
}

export function projectIdFromThread(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    const text = message?.text ?? message?.body ?? "";
    const record = parseFencedRecord(text, THREAD_PROJECT_KIND);
    if (typeof record?.projectId === "string" && record.projectId) return record.projectId;
  }
  return null;
}

export const BOT_IDENTITY = "karant.ai";
// The app's own address, where Slack fetches the chapter heading images.
export function chapterBaseUrl(env = process.env) {
  return String(env.KARANT_PUBLIC_URL ?? new URL(PHASE_REQUEST_URL).origin).trim().replace(/\/+$/, "");
}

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
  // Owner, 2026-12-06 and 2026-12-08: a project that starts from a brief
  // goes on only when its first step starts from the brief: the UI/UX
  // workflow's SRS does (lib/workflows.mjs briefFirst), and so did the first
  // revision's UI/UX design, which no agent runs. Prototype's build does not
  // yet, so no agent is started for it.
  if (projectState.startsFrom === "brief" && phases[0]?.agent && !definition.briefFirst) return null;
  // A step without an agent of its own (UI/UX design on the first revision
  // of the UI/UX workflow) is routed to no agent: its work is started by
  // Karant itself (lib/design-runs.mjs).
  const entry = (index) => (phases[index] ? { phase: index === 0 ? SETUP_STAGE : phases[index - 1].agent ?? phases[index - 1].stage, step: phases[index].agent ?? phases[index].stage, agent: phases[index].agent ?? null, stage: phases[index].stage } : null);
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
    agentPost(thread, route.agent, `karant.ai received that for ${route.agent}.`, "slack-message");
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
  // The step as the project's own workflow revision runs it.
  const phase = definitionOf(projectState)?.phases.find((entry) => entry?.stage === event.completedStage) ?? phaseForStage(event.completedStage);
  if (!phase) return false;
  const next = nextAgentIn(projectState, phase.stage) ?? null;
  if ((event.next ?? null) !== next) return false;
  const status = statusOf(projectState, phase.block);
  // The completing phase is still current, or the state already moved on.
  if (route?.agent === phase.agent && status !== "approved") return true;
  return status === "approved" && (route?.agent ?? null) === next;
}

// Whether an approval's transition starts its next step: it names one, and
// the project's file agrees (startFromTransition starts nothing otherwise).
export function transitionStartsNext(projectState, event) {
  return Boolean(event?.next) && transitionMatches(projectState, event);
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
    prompt: route?.agent ? `${BOT_IDENTITY} routed this message to ${route.agent}. ${text}` : null,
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
    workflow: definitionOf(projectState)?.key ?? null,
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
  // org-brain-ui #118: a session waiting on a question gets the person's
  // words as that question's answer; otherwise Eve keeps it paused.
  openQuestion = readOpenInteraction,
  readFollowUp = readPhaseFollowUp,
  recordSession,
  actor = null,
  requestUrl = PHASE_REQUEST_URL,
  now = Date.now(),
  tailSleep = undefined,
  mustSend = false,
  // Try again on a run that stopped (live 2026-12-17, nrct-ecert): the
  // stopped session's output can't be read (its first model call failed
  // on an expired key, so it has no tail), and continuing it refuses every
  // time. A retry then starts the step again in a new session, as the
  // stopped notice tells the person to ask for. Only Try again sets this.
  startOverWhenUnreadable = false,
}) {
  // Issue #435: a newer status that names another run is the thread's run, so
  // a "continue" reads on from it instead of starting the step again.
  const found = phaseRecordFromThread(threadMessages);
  const newer = newerStatusRun(found, threadMessages);
  const taken = newer ? recordForRun(found.record, newer) : null;
  const latest = taken?.bound ?? found?.record ?? null;
  const projectId = latest?.projectId ?? projectIdFromThread(threadMessages) ?? projectState?.id;
  // What a session already running is sent: the person's words after the
  // project and its workflow, so a session that lost them finds them again
  // and never runs with another workflow's settings (owner, 2026-12-10).
  const sessionText = phaseSessionMessage({ projectId: projectId ?? null, workflow: definitionOf(projectState)?.key ?? null, text });
  const continueAndRead = async (target) => {
    const asked = openQuestion ? await Promise.resolve(openQuestion({ agent: target.agent, sessionId: target.sessionId })).catch(() => null) : null;
    const answer = asked ? answerFromText(text, asked) : null;
    if (answer) {
      const invoked = await continueAgent({ ...target, answers: [answer], actor });
      let turn;
      try {
        turn = await readFollowUp({ agent: target.agent, sessionId: target.sessionId, answeredInteractionId: answer.interactionId });
      } catch {
        turn = { reply: null, question: null, cards: [], ended: false, nextIndex: null, readFailed: true };
      }
      return { invoked, turn: { reply: turn.reply || null, question: turn.question ?? null, cards: turn.cards ?? [], ended: turn.ended !== false, nextIndex: turn.nextIndex ?? null, activity: turn.activity ?? null, failed: turn.failed ?? null, work: turn.work ?? 0 } };
    }
    const tail = await streamTail(readTail, target, { sleep: tailSleep });
    // Without a known end, the reply cannot be told apart from older output:
    // send nothing and say so, instead of posting an older answer.
    if (readTail && tail == null) throw Object.assign(new Error(`could not find where ${target.agent}'s output ends; the message was not sent`), { unreadableSession: true });
    const invoked = await continueAgent({ ...target, message: sessionText, actor });
    const turn = await readBoundTurn(readReply, tail == null ? invoked : { ...invoked, startIndex: tail + 1 });
    return { invoked, turn };
  };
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
  trace({ ...where, step: "phase-target", bound: latest?.agent ?? null, boundSession: latest?.sessionId ?? null, boundDone, router: dispatched.agent ?? null, ...(taken ? { replacedRecord: `${found.record.agent}/${found.record.sessionId}`, status: newer.messageTs } : {}) });
  if (bound?.sessionId) {
    // The latest app output is an unfinished notice for this session: read
    // the rest of that turn from where the last read stopped, and send the
    // agent nothing new.
    // mustSend (a recorded revision): the message is always sent; an earlier
    // notice in the thread never turns it into a re-read of an older turn.
    const pending = mustSend ? null : pendingResume(threadMessages, bound.sessionId);
    // A status taken in place of the record gets that run's record back on
    // its next edit (adoptRunStatus keeps resume.carry).
    const resume = pending && taken && taken.bound.sessionId === bound.sessionId ? { ...pending, carry: taken.carry } : pending;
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
      const invoked = await continueAgent({ agent: bound.agent, sessionId: bound.sessionId, message: sessionText, actor });
      return { ...dispatched, agent: bound.agent, advanced: false, invoked, projectId, resumed: true, deferredTo: reading.ref, reply: "Passed to the agent. Its answer will be posted with the reply it is already working on.", question: null, cards: [], ended: true, nextIndex: null, binding: null };
    }
    let continued;
    try {
      continued = await continueAndRead({ agent: bound.agent, sessionId: bound.sessionId });
    } catch (error) {
      if (!(startOverWhenUnreadable && error?.unreadableSession && dispatched.agent)) throw error;
      trace({ ...where, step: "phase-session", action: "start-over", agent: bound.agent, session: bound.sessionId, reason: "unreadable-session" });
      return startFresh({ projectId, threadTs: bound.threadTs ?? latest?.threadTs ?? null });
    }
    const { invoked, turn } = continued;
    trace({ ...where, step: "phase-session", action: "continue", agent: bound.agent, session: bound.sessionId, reply: Boolean(turn.reply), cards: turn.cards?.length ?? 0, ended: turn.ended ?? null, failed: Boolean(turn.failed) });
    return { ...dispatched, agent: bound.agent, advanced: false, invoked, projectId, resumed: true, reply: turn.reply, question: turn.question, cards: turn.cards, ended: turn.ended, nextIndex: turn.nextIndex, failed: turn.failed ?? null, activity: turn.activity ?? null, binding: null };
  }
  return startFresh(bound);

  // Starts the step in a new session; bound is the thread's record, or only
  // its project and thread when the bound session is left behind.
  async function startFresh(bound) {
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
    const message = phaseTaskMessage({ agent, projectId, text, threadTs: bound?.threadTs, workflow: definitionOf(projectState)?.key ?? null });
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
}

// A top-level message that mentions the bot and names no project asks for a
// new project. It leads into Setup (lib/project-start.mjs), which makes the
// project; no agent is started for it here.
export function isNewProjectRequest({ projectId, botMentioned, threadMessages, isTopLevel }) {
  if (projectId || !botMentioned || !isTopLevel) return false;
  return !phaseSessionFromThread(threadMessages);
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
