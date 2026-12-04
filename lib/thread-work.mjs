// Phase work for one Slack message or button answer: acknowledge in the thread,
// run the agent hop after Slack's webhook has been answered, and never run the
// same message twice. Live 2026-11-29: a typed reply whose agent turn took
// minutes posted nothing, and some answers were posted twice.

import { activityLabel } from "./activity.mjs";
import { trace } from "./trace.mjs";
import { stepTitle } from "./phases.mjs";

const REF = /\(ref ([A-Za-z0-9._:-]+)\)/;

export function workRef(kind, id) {
  return `${kind}:${String(id ?? "").replace(/[^A-Za-z0-9._-]/g, "")}`;
}

// What a person sees. The run markers ((ref …), (resume …)) stay in the
// message's text, which Eve's thread reader and the watch parse, but Slack
// shows a message's blocks instead of its text, so people never see them.
// Live 2026-11-30: "(resume implementation wrun_41M8… 9072)" in the thread.
const MARKERS = /\s*\((?:ref|resume) [^)]*\)/g;

export function visibleText(text) {
  return String(text ?? "").replace(MARKERS, "").trim();
}

// A quiet notice: grey context text, no machine markers.
export function quietBlocks(text) {
  return [{ type: "context", elements: [{ type: "mrkdwn", text: visibleText(text) || " " }] }];
}

function notice(text) {
  return { text, blocks: quietBlocks(text) };
}

// ack: the decision this run acts on (CD-031), shown above the notice so the
// person sees what was received before the agent acts on it.
export function workingNotice(ref, ack = null) {
  const lead = ack ? `${ack}\n` : "";
  return notice(`${lead}Working on it. This can take a few minutes. (ref ${ref})`);
}

export const FINISHED_NOTICE = notice("The agent finished this step.");

export const UNFINISHED_NOTICE = {
  text: "The agent is still working. Its answer will be posted here when it is ready, usually within two minutes of it finishing. You can also reply \"continue\" in this thread to get it.",
};

// Shown when a run has produced nothing for a while (F-029: a production
// deployment during a run stops it without a result or a notice).
export const STALLED_NOTICE = {
  text: "No progress for some time: the agent may have stopped, for example after a deployment. Reply \"continue\" in this thread to check again. If nothing follows, ask ISO Workflows to start this step again.",
};

// The unfinished notice names where reading stopped, so "continue" reads the
// rest of that turn (live 2026-11-29: the SRS gate card arrived after the cut
// and was never posted).
const RESUME = /\(resume ([a-z-]+) ([A-Za-z0-9_-]+) (\d+)\)/;

function clock(ms) {
  return `${new Date(ms).toISOString().slice(11, 16)} UTC`;
}

// Elapsed time is shown only when it is plausible for one run (under a day),
// so a wrong start time never shows as hours of work.
const MAX_ELAPSED_MS = 24 * 60 * 60 * 1000;

export function elapsedText(ms) {
  if (!Number.isFinite(ms) || ms < 0 || ms > MAX_ELAPSED_MS) return "";
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "under a minute";
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

// The status of one run, shown in one message that is edited in place (F-038).
// It is read from the session stream: running (with the latest activity),
// stalled, waiting for a person, done, or failed. lastActivity (ms): when the
// run last moved on; startedAt (ms): when the status message was first posted.
export function unfinishedNotice({ agent, sessionId, nextIndex, lastActivity = null, stalled = false, activity = null, startedAt = null, now = Date.now(), ref = null }) {
  if (!agent || !sessionId || !Number.isInteger(nextIndex)) return notice(UNFINISHED_NOTICE.text);
  const step = stepTitle({ agent });
  const doing = activity ? `: ${activityLabel(activity)}` : "";
  const spent = Number.isFinite(startedAt) ? elapsedText(now - startedAt) : "";
  const elapsed = spent ? ` ${capitalize(spent)} so far.` : "";
  const last = Number.isFinite(lastActivity) ? ` Last activity: ${clock(lastActivity)}.` : "";
  const lead = stalled
    ? `${step}: ${STALLED_NOTICE.text}`
    : `${step} is still working${doing}.${elapsed}${last} The answer is posted here when it is ready; reply "continue" to check now.`;
  const stalledLast = stalled ? last : "";
  return notice(`${lead}${stalledLast}${ref ? ` (ref ${ref})` : ""} (resume ${agent} ${sessionId} ${nextIndex})`);
}

// The final state of a run's status message.
export function finalNotice({ agent = null, state, failed = null, startedAt = null, now = Date.now(), ref = null }) {
  const step = stepTitle({ agent });
  const spent = Number.isFinite(startedAt) ? elapsedText(now - startedAt) : "";
  const took = spent ? ` (${spent})` : "";
  let text;
  if (state === "failed") {
    const why = failed?.message ? `: ${failed.message}` : failed?.outcome === "cancelled" ? ": the run was cancelled" : "";
    text = `${step} stopped with an error${why}. Reply "continue" in this thread to try again, or ask ISO Workflows to start this step again.`;
  } else if (state === "waiting") {
    text = `${step}: waiting for your answer below${took}.`;
  } else if (state === "posted") {
    text = `${step}: progress posted below.`;
  } else if (state === "decision") {
    text = `${step}: done${took}. Your decision is needed on the card below.`;
  } else {
    // Owner, 2026-12-04: "Ready for you below" was shown when no card came.
    text = `${step}: done${took}. The reply is below.`;
  }
  return notice(`${text}${ref ? ` (ref ${ref})` : ""}`);
}

function capitalize(text) {
  return text ? `${text[0].toUpperCase()}${text.slice(1)}` : text;
}

export function isStalledNotice(text) {
  return String(text ?? "").includes(STALLED_NOTICE.text);
}

function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// The resume point when the app's latest output in the thread is an
// unfinished notice for this session. Working notices and people's messages
// are skipped; any other app message means the turn was delivered.
export function pendingResume(messages, sessionId) {
  for (const message of [...(messages ?? [])].reverse()) {
    const text = String(message?.text ?? "");
    const match = text.match(RESUME);
    if (match) {
      if (match[2] !== sessionId) return null;
      // changedTs: when the notice was posted or last rewritten (Slack's edited.ts).
      return { agent: match[1], sessionId: match[2], startIndex: Number(match[3]), messageTs: message?.ts ?? null, changedTs: message?.edited?.ts ?? message?.ts ?? null, stalled: isStalledNotice(text), ref: text.match(REF)?.[1] ?? null };
    }
    if (!fromApp(message) || /\(ref [A-Za-z0-9._:-]+\)/.test(text)) continue;
    return null;
  }
  return null;
}

// A reader still at work in this thread: the app's latest output is a
// "Working on it" notice posted within the read budget. Live 2026-11-30: the
// owner typed a message while the answer to a button was being read; both
// readers read the same turn and every reply and card was posted twice.
export const READER_WINDOW_MS = 4 * 60 * 1000;

export function activeReader(messages, now = Date.now(), windowMs = READER_WINDOW_MS) {
  for (const message of [...(messages ?? [])].reverse()) {
    if (!fromApp(message)) continue;
    const ref = String(message?.text ?? "").match(REF);
    const ts = Number(message?.ts ?? 0) * 1000;
    if (ref && /^Working on it\./.test(String(message.text)) && ts > 0 && now - ts < windowMs) return { ref: ref[1], ts: message.ts };
    return null;
  }
  return null;
}

export function refsInThread(messages) {
  const refs = new Set();
  for (const message of messages ?? []) {
    if (!message?.bot_id && !message?.isBot && !message?.isMe) continue;
    const match = String(message.text ?? "").match(REF);
    if (match) refs.add(match[1]);
  }
  return refs;
}

async function threadMessages(slack, channelId, threadTs) {
  if (!slack?.request || !channelId || !threadTs) return [];
  try {
    const result = await slack.request("conversations.replies", { channel: channelId, ts: threadTs, limit: 200 });
    return Array.isArray(result?.messages) ? result.messages : [];
  } catch {
    return [];
  }
}

// Runs `work` once per ref. A repeated delivery of the same Slack message or
// click finds the earlier notice in the thread and stops.
// A run's status message, edited in place. Edits send no notification.
export function statusHandle({ slack, channelId, ts, ref = null, startedAt = null }) {
  const request = typeof slack === "function" ? slack : slack?.request?.bind(slack);
  if (!request || !channelId || !ts) return null;
  return {
    ts,
    ref,
    startedAt: Number.isFinite(startedAt) ? startedAt : Number(ts) * 1000,
    update: (payload) => request("chat.update", { channel: channelId, ts, text: payload.text, blocks: payload.blocks ?? [] }),
  };
}

export async function runPhaseWork({ slack, channelId, threadTs, ref, post, work, ack = null, log = console.error }) {
  const seen = refsInThread(await threadMessages(slack, channelId, threadTs));
  if (seen.has(ref)) {
    trace({ thread: threadTs ?? null, step: "phase-work", result: "duplicate", ref });
    return { status: "duplicate" };
  }
  trace({ thread: threadTs ?? null, step: "phase-work", result: "started", ref });
  const posted = await post(workingNotice(ref, ack));
  // The working notice becomes this run's status message: later states edit
  // it instead of posting more messages (F-038).
  const status = statusHandle({ slack, channelId, ts: posted?.ts ?? null, ref });
  try {
    await work(status);
    return { status: "done" };
  } catch (error) {
    trace({ thread: threadTs ?? null, step: "phase-work", result: "failed", ref });
    log(`[phase-work] ${ref} ${error instanceof Error ? error.message : "failed"}`);
    await post({ text: "ISO Workflows could not finish this step. Try again in a minute; nothing was changed." }).catch(() => undefined);
    if (status) await status.update(finalNotice({ state: "failed", ref })).catch(() => undefined);
    return { status: "failed" };
  }
}
