// CD-034, for the phase watch (every 2 minutes): brings the newest gate card
// in a thread up to date with its commit's mandatory checks. The first button
// turns into Approve when every check has passed. When one fails, the work is
// sent back to the agent automatically, at most AUTO_REVISION_LIMIT times per
// pull request; after that the card stays failed and the person decides with
// Request revision or Reject.
import { gateCardTarget } from "./gate-card-target.mjs";
import { LOOP_POLICIES, decideStop } from "./loop-policy.mjs";
import { parseDecisionComment, parseFencedRecord } from "./gate-decision.mjs";
import { commentOnPullRequest, commitReadiness, getPullRequestStatus, listIssueComments } from "./github.mjs";
import {
  AUTO_REVISION_KIND,
  AUTO_REVISION_LIMIT,
  autoRevisionReason,
  failedChecks,
  readinessFromBlocks,
  renderAutoRevision,
  withReadiness,
} from "./readiness.mjs";
import { deliverRecordedRevision } from "./revision-delivery.mjs";
import { refreshNextStep } from "./next-step.mjs";
import { trace } from "./trace.mjs";
import { reviseRecord } from "./thread-messages.mjs";
import { clientFor } from "./thread-target.mjs";
import { cardLinks, LINK_LABELS, withCardLink } from "./slack-gate.mjs";
import { checksNeedRequest, checksStalledNote, inProjectRepository, requestProjectChecksQuietly } from "./project-checks.mjs";

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// The comment the project check writes for a commit's browser verification.
export async function verificationUrl(client, target) {
  const comments = await listIssueComments(client, target.pr);
  const found = [...comments].reverse().find((comment) => String(comment.body ?? "").includes(`<!-- iso-verification sha=${target.headSha} -->`));
  return found?.id ? `https://github.com/${client.owner}/${client.repo}/pull/${target.pr}#issuecomment-${found.id}` : null;
}

// Whether a card's controls offer Approve (they do not while checks run).
function offersApprove(blocks) {
  return blocks.some((block) => block?.type === "actions" && (block.elements ?? []).some((element) => element?.action_id === "gate:approve"));
}

// How long ago Slack posted the card. NaN when the message has no timestamp.
function cardAgeMs(message) {
  return Date.now() - Number(message.ts ?? NaN) * 1000;
}

// The newest gate card from the app that shows a readiness line.
export function newestReadinessCard(messages) {
  for (const message of [...(messages ?? [])].reverse()) {
    if (!fromApp(message) || !Array.isArray(message?.blocks)) continue;
    const target = gateCardTarget({ blocks: message.blocks });
    if (!target) continue;
    // A card posted before CD-034 still offers Approve: it gets its line now.
    const legacy = offersApprove(message.blocks);
    const shown = readinessFromBlocks(message.blocks) ?? (legacy ? { state: "unknown", passed: -1, total: -1 } : null);
    return shown ? { message, target, shown } : null;
  }
  return null;
}

// W2-1: whether the automatic send-back loop of a pull request stops, from
// the send-backs already recorded on it (lib/loop-policy.mjs). Each one was
// sent because its commit's mandatory checks failed, and this card's checks
// failed again: no round has passed.
export function autoRevisionDecision(autos) {
  return decideStop((autos ?? []).map(() => ({ passed: false })), LOOP_POLICIES.autoRevision);
}

export function autoRevisionsFrom(comments, botLogin) {
  const out = [];
  for (const comment of comments ?? []) {
    if (botLogin && comment.authorLogin !== botLogin) continue;
    const record = parseFencedRecord(String(comment?.body ?? ""), AUTO_REVISION_KIND);
    if (record?.kind === AUTO_REVISION_KIND) out.push(record);
  }
  return out;
}

function decidedOn(comments, botLogin, pr, headSha) {
  return (comments ?? []).some((comment) => {
    if (botLogin && comment.authorLogin !== botLogin) return false;
    const parsed = parseDecisionComment(comment.body);
    return parsed.ok && parsed.decision.pr === pr && parsed.decision.headSha === headSha;
  });
}

function sentBackNote(attempt) {
  return `Sent back to the agent automatically (attempt ${attempt} of ${AUTO_REVISION_LIMIT}). A new card follows when it pushes a fix.`;
}

const LIMIT_NOTE = `Automatic send-back used ${AUTO_REVISION_LIMIT} of ${AUTO_REVISION_LIMIT} attempts. Decide with Request revision or Reject.`;

// What a thread holds, as far as the watch can tell: how many messages carry
// a gate card, and what it reads from the newest of them. For the log only.
export function cardsSeen(messages) {
  const list = messages ?? [];
  const cards = list.filter((message) => Array.isArray(message?.blocks) && gateCardTarget({ blocks: message.blocks }));
  const newest = cards.at(-1) ?? null;
  const target = newest ? gateCardTarget({ blocks: newest.blocks }) : null;
  return {
    messages: list.length,
    withBlocks: list.filter((message) => Array.isArray(message?.blocks)).length,
    cards: cards.length,
    newest: newest
      ? {
          pr: target.pr,
          sha: String(target.headSha).slice(0, 7),
          fromApp: fromApp(newest),
          shown: readinessFromBlocks(newest.blocks)?.state ?? "none",
          approve: offersApprove(newest.blocks),
        }
      : null,
  };
}

// L-111: Slack's answer to an edit is read too. -> "ok", or Slack's error code.
function editAnswer(answer) {
  if (answer && typeof answer === "object" && answer.ok === false) {
    const detail = Array.isArray(answer.response_metadata?.messages) ? ` ${answer.response_metadata.messages.join(" ").slice(0, 300)}` : "";
    return `${String(answer.error ?? "unknown_error")}${detail}`;
  }
  return "ok";
}

// log: one line for each thread that holds a gate card, on every run, saying
// what the watch read and what it did (live 2026-12-06: a card kept a plain
// Approve button for an hour while its commit's verification had failed, and
// the log said only "idle").
// documentsFor: ({ channelId, threadTs }) => the draft-document attacher for
// that thread (lib/document-delivery.mjs). Owner, 2026-12-06: the card that
// follows an automatic send-back gets its draft document like any other
// card, so the reviewer reads the current revision and not an earlier one.
export function readinessWatcher({ createClient, attachDocument = null, documentsFor = null, findPreview = null, deliver = deliverRecordedRevision, now = () => new Date().toISOString(), log = console.log }) {
  return async ({ slack, channelId, teamId = null, threadTs, rootUser = null, allowedUserIds = [], messages }) => {
    const say = (fields) => log(`[readiness] thread=${threadTs} ${Object.entries(fields).map(([key, value]) => `${key}=${value}`).join(" ")}`);
    const found = newestReadinessCard(messages);
    if (!found) {
      const seen = cardsSeen(messages);
      // A thread with a card the watch does not take up says why; so does a
      // thread that points to a card the watch cannot see in its messages.
      const pointed = (messages ?? []).some((entry) => /card above \(pull request #\d+\)/.test(String(entry?.text ?? "")));
      if (seen.cards > 0) say({ result: "no-card-taken", messages: seen.messages, withBlocks: seen.withBlocks, cards: seen.cards, pr: seen.newest.pr, sha: seen.newest.sha, fromApp: seen.newest.fromApp, shown: seen.newest.shown, approve: seen.newest.approve });
      else if (pointed) say({ result: "no-card-in-messages", messages: seen.messages, withBlocks: seen.withBlocks });
      return null;
    }
    if (found.shown.state === "passed") {
      say({ result: "shown-passed", pr: found.target.pr, sha: String(found.target.headSha).slice(0, 7) });
      return null;
    }
    const { message, target, shown } = found;
    const where0 = { pr: target.pr, sha: String(target.headSha).slice(0, 7), stage: target.stage, shown: shown.state };
    const client = await clientFor(createClient, target);
    const pull = await getPullRequestStatus(client, target.pr);
    // A closed pull request or a newer commit has its own card.
    if (pull.state !== "open" || pull.headSha !== target.headSha) {
      say({ result: "pull-moved-or-closed", ...where0, repo: `${client.owner}/${client.repo}`, pull: pull.state, head: String(pull.headSha ?? "").slice(0, 7) });
      return null;
    }
    const ready = await commitReadiness(client, { sha: target.headSha, stage: target.stage, projectId: target.projectId, withFailures: true });
    const checks = ready.items.map((item) => `${item.name}:${item.state}`).join(",");
    // CD-036: in a project's own repository the checks are asked for; a
    // request that was lost, or a run that died, is asked for again.
    if (inProjectRepository(client) && ready.state === "running") {
      if (checksNeedRequest(ready.items, { cardAgeMs: cardAgeMs(message) })) await requestProjectChecksQuietly(client, { sha: target.headSha, branch: pull.headRef ?? null });
    }
    // L-112: once the checks are done, the card links the browser
    // verification of this commit (its comment on the pull request).
    let linked = { blocks: message.blocks };
    if (ready.state !== "running" && !cardLinks(linked).some((link) => link.label === LINK_LABELS.verification)) {
      const url = await verificationUrl(client, target).catch(() => null);
      if (url) linked = withCardLink(linked, { label: LINK_LABELS.verification, url });
    }
    // The card, then the next-step line under it, so the two agree
    // (owner, 2026-12-04).
    let edit = "none";
    const updateCard = async (cardNote) => {
      const updated = { text: message.text ?? "", ...withReadiness(linked, ready, { note: cardNote }) };
      edit = editAnswer(await reviseRecord(slack, { channelId }, message.ts, updated));
      if (edit !== "ok") console.error(`[readiness] thread=${threadTs} pr=${target.pr} the card could not be edited: ${edit}`);
      await refreshNextStep({ slack, channelId, messages, cardTs: message.ts, card: updated }).catch(() => false);
    };
    const where = { project: target.projectId, thread: threadTs, pr: target.pr, step: "readiness" };
    let note = null;
    let sent = null;
    // Issue #360: checks that never report say so on the card.
    if (inProjectRepository(client) && ready.state === "running") {
      note = checksStalledNote(ready.items, { cardAgeMs: cardAgeMs(message) });
    }
    if (ready.state === "failed") {
      const botLogin = client.identity?.botLogin ?? null;
      const comments = await listIssueComments(client, target.pr);
      const autos = autoRevisionsFrom(comments, botLogin);
      const earlier = autos.find((record) => record.headSha === target.headSha);
      const capped = autoRevisionDecision(autos);
      const actor = rootUser && allowedUserIds.includes(rootUser) ? { userId: rootUser, teamId, channelId, threadTs } : null;
      if (earlier) {
        note = sentBackNote(earlier.attempt);
      } else if (decidedOn(comments, botLogin, target.pr, target.headSha)) {
        // A person already decided on this commit: nothing is sent.
        note = null;
      } else if (capped.stop) {
        // W2-1: the automatic send-back loop stops at its cap; a person decides.
        note = LIMIT_NOTE;
        trace({ ...where, result: "auto-revision-limit", stopReason: capped.reason });
      } else if (!actor) {
        note = "Not sent back automatically: the thread's owner is not an allowed user. Decide with Request revision or Reject.";
      } else {
        const attempt = autos.length + 1;
        const failed = failedChecks(ready);
        // The record goes first, so a second watch run does not send it twice.
        await commentOnPullRequest(client, target.pr, renderAutoRevision({ projectId: target.projectId, stage: target.stage, pr: target.pr, headSha: target.headSha, attempt, failed, at: now() }));
        note = sentBackNote(attempt);
        await updateCard(note);
        trace({ ...where, result: "auto-revision", attempt });
        const decision = {
          projectId: target.projectId,
          stage: target.stage,
          pr: target.pr,
          headSha: target.headSha,
          action: "revise",
          reason: autoRevisionReason({ pr: target.pr, headSha: target.headSha, failed, attempt, result: ready }),
          idempotencyKey: `auto-revision:${target.pr}:${target.headSha.slice(0, 12)}`,
        };
        const attach = attachDocument ?? (typeof documentsFor === "function" ? documentsFor({ channelId, threadTs }) : null);
        sent = await deliver({ slack, channelId, threadTs, threadMessages: messages, decision, createClient, attachDocument: attach, findPreview, actor });
        say({ result: "auto-revision", ...where0, state: ready.state, checks, attempt, edit, sent: sent?.status ?? "none" });
        return { status: "auto-revision", attempt, sent: sent?.status ?? null };
      }
    }
    const noteShown = !note || JSON.stringify(message.blocks).includes(note.slice(0, 60));
    const changed = ready.state !== shown.state || ready.passed !== shown.passed || ready.total !== shown.total || !noteShown;
    if (changed) {
      await updateCard(note);
      trace({ ...where, result: ready.state, passed: ready.passed, total: ready.total });
    }
    say({ result: changed ? "edited" : "unchanged", ...where0, state: ready.state, checks, edit, note: note ? `"${note.slice(0, 40)}"` : "none" });
    return changed ? { status: `readiness-${ready.state}` } : null;
  };
}
