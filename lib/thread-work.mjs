// Phase work for one Slack message or button answer: acknowledge in the thread,
// run the agent hop after Slack's webhook has been answered, and never run the
// same message twice. Live 2026-11-29: a typed reply whose agent turn took
// minutes posted nothing, and some answers were posted twice.

import { trace } from "./trace.mjs";
import { finalNotice, statusHandle, workingNotice } from "./thread-messages.mjs";
import { readWholeThread } from "./thread-reader.mjs";

// The two message types, and everything about a run's status message, live
// in lib/thread-messages.mjs (CD-035). They are re-exported here for the
// modules that already import them from this file.
export {
  FINISHED_NOTICE,
  STALLED_NOTICE,
  UNFINISHED_NOTICE,
  elapsedText,
  finalNotice,
  isStalledNotice,
  pendingResume,
  quietBlocks,
  statusHandle,
  unfinishedNotice,
  visibleText,
  workingNotice,
} from "./thread-messages.mjs";

const REF = /\(ref ([A-Za-z0-9._:-]+)\)/;

export function workRef(kind, id) {
  return `${kind}:${String(id ?? "").replace(/[^A-Za-z0-9._-]/g, "")}`;
}


function fromApp(message) {
  return Boolean(message?.bot_id || message?.botId || message?.isBot || message?.isMe);
}

// A reader still at work in this thread: the app's latest output is a
// "Working on it" notice posted within the read budget. Live 2026-11-30: the
// owner typed a message while the answer to a button was being read; both
// readers read the same turn and every reply and card was posted twice.
export const READER_WINDOW_MS = 4 * 60 * 1000;

// The notice may open with an acknowledgement line of its own (workingNotice's
// ack), so its words are looked for at the start of any line.
const WORKING_LINE = /^Working on it\./m;

export function activeReader(messages, now = Date.now(), windowMs = READER_WINDOW_MS) {
  for (const message of [...(messages ?? [])].reverse()) {
    if (!fromApp(message)) continue;
    const ref = String(message?.text ?? "").match(REF);
    const ts = Number(message?.ts ?? 0) * 1000;
    if (ref && WORKING_LINE.test(String(message.text)) && ts > 0 && now - ts < windowMs) return { ref: ref[1], ts: message.ts };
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
    // Owner, 2026-12-09: every page of the thread (lib/thread-reader.mjs).
    return await readWholeThread({ request: (method, body) => slack.request(method, body), channelId, threadTs });
  } catch {
    return [];
  }
}

// Runs `work` once per ref. A repeated delivery of the same Slack message or
// click finds the earlier notice in the thread and stops.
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
  const status = statusHandle({ slack, channelId, ts: posted?.ts ?? null, ref, threadTs });
  try {
    await work(status);
    return { status: "done" };
  } catch (error) {
    trace({ thread: threadTs ?? null, step: "phase-work", result: "failed", ref });
    log(`[phase-work] ${ref} ${error instanceof Error ? error.message : "failed"}`);
    await post({ text: "karant.ai could not finish this step. Try again in a minute; nothing was changed." }).catch(() => undefined);
    if (status) await status.update(finalNotice({ state: "failed", ref })).catch(() => undefined);
    return { status: "failed" };
  }
}
