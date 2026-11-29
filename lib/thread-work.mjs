// Phase work for one Slack message or button answer: acknowledge in the thread,
// run the agent hop after Slack's webhook has been answered, and never run the
// same message twice. Live 2026-11-29: a typed reply whose agent turn took
// minutes posted nothing, and some answers were posted twice.

const REF = /\(ref ([A-Za-z0-9._:-]+)\)/;

export function workRef(kind, id) {
  return `${kind}:${String(id ?? "").replace(/[^A-Za-z0-9._-]/g, "")}`;
}

export function workingNotice(ref) {
  return { text: `Working on it. This can take a few minutes. (ref ${ref})` };
}

export const UNFINISHED_NOTICE = {
  text: "The agent is still working, and its answer did not arrive in time. In a few minutes, reply \"continue\" in this thread to get it.",
};

// The unfinished notice names where reading stopped, so "continue" reads the
// rest of that turn (live 2026-11-29: the SRS gate card arrived after the cut
// and was never posted).
const RESUME = /\(resume ([a-z-]+) ([A-Za-z0-9_-]+) (\d+)\)/;

export function unfinishedNotice({ agent, sessionId, nextIndex }) {
  if (!agent || !sessionId || !Number.isInteger(nextIndex)) return UNFINISHED_NOTICE;
  return { text: `${UNFINISHED_NOTICE.text} (resume ${agent} ${sessionId} ${nextIndex})` };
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
      return { agent: match[1], sessionId: match[2], startIndex: Number(match[3]), messageTs: message?.ts ?? null };
    }
    if (!fromApp(message) || /\(ref [A-Za-z0-9._:-]+\)/.test(text)) continue;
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
export async function runPhaseWork({ slack, channelId, threadTs, ref, post, work, log = console.error }) {
  const seen = refsInThread(await threadMessages(slack, channelId, threadTs));
  if (seen.has(ref)) return { status: "duplicate" };
  await post(workingNotice(ref));
  try {
    await work();
    return { status: "done" };
  } catch (error) {
    log(`[phase-work] ${ref} ${error instanceof Error ? error.message : "failed"}`);
    await post({ text: "ISO Workflows could not finish this step. Try again in a minute; nothing was changed." }).catch(() => undefined);
    return { status: "failed" };
  }
}
