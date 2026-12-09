// Owner, 2026-12-09: karant.ai reads a project's whole Slack thread, and
// never works from part of it without saying so.
//
// Slack's conversations.replies answers a thread in pages, oldest first, with
// a cursor to the next page; every page is read. The Slack framework's own
// thread refresh (eve) asks for one page of 50, so in a longer thread the
// newest messages were missing (live 9 Dec, #386).
//
// A workflow sets how many messages karant.ai works from (lib/workflows.mjs
// threadMessageLimit, 200 by default). A thread longer than that keeps its
// first message (the project's record) and its newest ones, and the thread is
// told once how many were left out, so a developer can raise the limit or
// change how the thread is read.
//
// Messages are given as Slack sent them: their own text (never text rebuilt
// from their blocks), blocks and message metadata, with the fields karant.ai's
// readers use (ts, text, user, botId, blocks, metadata).
import { DEFAULT_THREAD_MESSAGE_LIMIT } from "./workflows.mjs";
import { trace } from "./trace.mjs";

const PAGE = 200;
const MAX_PAGES = 100;

// One message as karant.ai's readers use it.
export function threadMessage(raw, threadTs = null) {
  return {
    ts: typeof raw?.ts === "string" ? raw.ts : "",
    threadTs: typeof raw?.thread_ts === "string" ? raw.thread_ts : threadTs,
    text: typeof raw?.text === "string" ? raw.text : "",
    user: typeof raw?.user === "string" ? raw.user : undefined,
    botId: typeof raw?.bot_id === "string" ? raw.bot_id : undefined,
    bot_id: typeof raw?.bot_id === "string" ? raw.bot_id : undefined,
    blocks: Array.isArray(raw?.blocks) ? raw.blocks : [],
    metadata: raw?.metadata ?? null,
    raw,
  };
}

// Every message of a thread, page by page. request: (method, body) -> Slack's
// answer. Throws when Slack refuses a page, so a caller never takes part of a
// thread for all of it.
export async function readWholeThread({ request, channelId, threadTs }) {
  const messages = [];
  let cursor;
  let pages = 0;
  do {
    const result = await request("conversations.replies", { channel: channelId, ts: threadTs, limit: PAGE, include_all_metadata: true, ...(cursor ? { cursor } : {}) });
    if (!result?.ok) throw new Error(`conversations.replies failed: ${String(result?.error ?? "no answer")}`);
    for (const message of result.messages ?? []) if (!messages.length || message.ts !== messages[messages.length - 1].ts) messages.push(message);
    cursor = result.response_metadata?.next_cursor || null;
    pages += 1;
  } while (cursor && pages < MAX_PAGES);
  if (cursor) throw new Error(`the thread is longer than ${MAX_PAGES * PAGE} messages`);
  return messages;
}

// What a reader works from, within a limit: the first message and the newest
// ones. -> { messages, total, limit, complete, left }
export function withinLimit(messages, limit = DEFAULT_THREAD_MESSAGE_LIMIT) {
  const total = messages.length;
  if (total <= limit) return { messages, total, limit, complete: true, left: 0 };
  const kept = [messages[0], ...messages.slice(total - (limit - 1))];
  return { messages: kept, total, limit, complete: false, left: total - kept.length };
}

const OVER_LIMIT = /\(thread-over-limit (\d+)\)/;

// The notice a thread gets once when it is longer than its workflow reads.
export function overLimitNotice({ total, limit, workflow = null, left }) {
  const words = `:warning: This thread has ${total} messages. ${workflow ? `The ${workflow} workflow` : "karant.ai"} works from at most ${limit}: the first message and the newest ${limit - 1}. ${left} older message${left === 1 ? " was" : "s were"} not read, so karant.ai may miss something said there. Please tell the platform team; they can raise this workflow's limit.`;
  return { text: `${words} (thread-over-limit ${limit})`, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text: words }] }] };
}

// Reads a thread for work, within the workflow's limit, and says once in the
// thread when it is longer. post: (payload) -> posts in the thread; without it
// nothing is said (the read is still logged).
// -> { messages: threadMessage[], total, limit, complete }
export async function readThread({ request, channelId, threadTs, limit = DEFAULT_THREAD_MESSAGE_LIMIT, workflow = null, post = null, log = console.log }) {
  return limitThread({ all: await readWholeThread({ request, channelId, threadTs }), threadTs, limit, workflow, post, log });
}

// The same, for a thread already read whole (readWholeThread), once its
// workflow, and so its limit, is known.
export async function limitThread({ all, threadTs, limit = DEFAULT_THREAD_MESSAGE_LIMIT, workflow = null, post = null, log = console.log }) {
  const read = withinLimit(all, limit);
  if (!read.complete) {
    trace({ thread: threadTs, step: "thread-read", result: "over-limit", total: read.total, limit }, log);
    const said = all.some((message) => message?.bot_id && Number(String(message.text ?? "").match(OVER_LIMIT)?.[1]) === limit);
    if (!said && typeof post === "function") await Promise.resolve(post(overLimitNotice({ total: read.total, limit, workflow, left: read.left }))).catch(() => undefined);
  }
  return { messages: read.messages.map((message) => threadMessage(message, threadTs)), total: read.total, limit, complete: read.complete };
}
