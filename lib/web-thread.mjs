import { sentBlocks } from "./b2-card.mjs";
// Owner, 2026-12-10 (org-brain #449, step 2): a project used only from the
// web has no Slack thread. Its thread is kept in the run record instead,
// behind the same calls the run code makes to Slack (request(method, body)),
// so the agents' turns, approval cards, run status, the thread's records and
// the phase watch work for it unchanged. The web reads that record.
//
// The channel of a web thread is "web:<projectKey>". Messages get a
// Slack-like ts (seconds.micro) so the code that reads a ts as a time works.
// Supported: chat.postMessage, chat.update, chat.postEphemeral (kept as a
// private event for that person), conversations.replies, conversations.history,
// pins.add and pins.remove (nothing to pin). Anything else answers
// { ok: false, error: "not_supported_on_web" }: files (the PDF of a document)
// and Slack's own user and channel calls.
export const WEB_CHANNEL_PREFIX = "web:";
export const webChannelOf = (projectKey) => `${WEB_CHANNEL_PREFIX}${projectKey}`;
export const isWebChannel = (channelId) => typeof channelId === "string" && channelId.startsWith(WEB_CHANNEL_PREFIX);
export const projectOfWebChannel = (channelId) => (isWebChannel(channelId) ? channelId.slice(WEB_CHANNEL_PREFIX.length) : null);
// The id the app's own messages carry, as Slack's bot_id does.
export const WEB_BOT_ID = "B0ORGBRAINWEB";

// Everything a message was sent with: its own blocks, then the blocks in its
// colour bar (lib/b2-card.mjs slackLayout). A coloured card keeps only its
// title line outside the bar, so storing body.blocks alone lost a question's
// choices and buttons on the web (review of #588). null when it has neither.
const wholeBlocks = (body) => (Array.isArray(body?.blocks) || Array.isArray(body?.attachments) ? sentBlocks(body) : null);

const kindOf = (body) => {
  const blocks = wholeBlocks(body) ?? [];
  if (body?.metadata?.event_type === "karant_gate_card" || blocks.some((block) => String(block?.block_id ?? "").startsWith("gate:"))) return "card";
  if (blocks.some((block) => String(block?.block_id ?? "").startsWith("phase:"))) return "question";
  return "reply";
};

// A message only one person may see (chat.postEphemeral). As in Slack, neither
// a thread's messages nor a channel's history include it.
const PRIVATE_EVENT = "private";
const isPrivate = (row) => row.metadata?.event_type === PRIVATE_EVENT;

// A run record row as Slack returns a message.
export function slackShaped(row) {
  return {
    type: "message",
    ts: row.ts,
    ...(row.thread_ts && row.thread_ts !== row.ts ? { thread_ts: row.thread_ts } : { thread_ts: row.ts }),
    text: row.body ?? "",
    blocks: row.blocks ?? [],
    ...(row.metadata ? { metadata: row.metadata } : {}),
    ...(row.kind === "person" ? { user: row.author_ref || "unknown" } : { bot_id: WEB_BOT_ID }),
    ...(row.updated_at ? { edited: { ts: String(new Date(row.updated_at).getTime() / 1000) } } : {}),
  };
}

// now(): ms. Each message's ts is unique within the process and time-ordered.
export function webThreadApi(store, { now = Date.now } = {}) {
  let last = 0;
  const nextTs = () => {
    const micros = Math.max(now() * 1000, last + 1);
    last = micros;
    return `${Math.floor(micros / 1_000_000)}.${String(micros % 1_000_000).padStart(6, "0")}`;
  };
  return async function request(method, body = {}) {
    const projectKey = projectOfWebChannel(body.channel);
    if (!projectKey) return { ok: false, error: "channel_not_found" };
    switch (method) {
      case "chat.postMessage": {
        const ts = nextTs();
        const row = await store.addWebMessage({ projectKey, ts, threadTs: body.thread_ts ?? ts, kind: kindOf(body), body: String(body.text ?? ""), blocks: wholeBlocks(body), metadata: body.metadata ?? null });
        return { ok: true, channel: body.channel, ts: row.ts, message: slackShaped(row) };
      }
      case "chat.update": {
        const row = await store.editWebMessage({ projectKey, ts: body.ts, body: String(body.text ?? ""), blocks: wholeBlocks(body) });
        return row ? { ok: true, channel: body.channel, ts: row.ts, text: row.body } : { ok: false, error: "message_not_found" };
      }
      case "chat.postEphemeral": {
        const ts = nextTs();
        await store.addWebMessage({ projectKey, ts, threadTs: body.thread_ts ?? ts, kind: "event", body: String(body.text ?? ""), blocks: wholeBlocks(body), metadata: { event_type: PRIVATE_EVENT, for: String(body.user ?? "") } });
        return { ok: true, message_ts: ts };
      }
      case "conversations.replies": {
        const rows = await store.webThread({ projectKey, threadTs: body.ts, latest: body.latest ?? null, oldest: body.oldest ?? null, limit: Number(body.limit) || 1000 });
        return { ok: true, messages: rows.filter((row) => !isPrivate(row)).map(slackShaped), has_more: false };
      }
      case "conversations.history": {
        const rows = await store.webRoots(projectKey, { limit: Number(body.limit) || 100 });
        return { ok: true, messages: rows.filter((row) => !isPrivate(row)).map((row) => ({ ...slackShaped(row), reply_count: Number(row.reply_count ?? 0), ...(row.latest_reply ? { latest_reply: String(row.latest_reply) } : {}) })), has_more: false };
      }
      // Not a Slack call: a person's own message in a web thread (a reply
      // given on the web), seen by the run code as a person's message.
      case "orgbrain.personMessage": {
        const ts = nextTs();
        const row = await store.addWebMessage({ projectKey, ts, threadTs: body.thread_ts ?? ts, kind: "person", body: String(body.text ?? ""), authorRef: String(body.user ?? "") });
        return { ok: true, channel: body.channel, ts: row.ts };
      }
      case "pins.add":
      case "pins.remove":
        return { ok: true };
      default:
        return { ok: false, error: "not_supported_on_web" };
    }
  };
}
