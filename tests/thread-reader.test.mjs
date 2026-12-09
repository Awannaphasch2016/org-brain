// Owner, 2026-12-09: karant.ai reads a project's whole Slack thread, page by
// page, works from at most its workflow's limit (200 by default), and says
// once in the thread when it is longer. Messages keep their own text.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { limitThread, overLimitNotice, readThread, readWholeThread, threadMessage, withinLimit } from "../lib/thread-reader.mjs";
import { DEFAULT_THREAD_MESSAGE_LIMIT, WORKFLOW_DEFINITIONS, definitionOf, threadMessageLimitOf } from "../lib/workflows.mjs";

// A Slack that answers conversations.replies in pages of `page`, oldest first.
function slackWith(count, { page = 200, extra = [] } = {}) {
  const all = [{ ts: "1000.000000", text: "root", user: "U1" }];
  for (let i = 1; i < count; i += 1) all.push({ ts: `${1000 + i}.000000`, text: `message ${i}`, user: "U1" });
  all.push(...extra);
  const calls = [];
  const request = async (method, body) => {
    calls.push({ method, body });
    assert.equal(method, "conversations.replies");
    assert.equal(body.include_all_metadata, true, "metadata is always asked for");
    const start = body.cursor ? Number(body.cursor) : 0;
    const messages = all.slice(start, start + page);
    const next = start + page < all.length ? String(start + page) : "";
    return { ok: true, messages, response_metadata: { next_cursor: next } };
  };
  return { all, calls, request };
}

test("every page of a thread is read, so its newest messages are never missed", async () => {
  const { calls, request } = slackWith(450);
  const messages = await readWholeThread({ request, channelId: "C1", threadTs: "1000.000000" });
  assert.equal(messages.length, 450);
  assert.equal(calls.length, 3, "450 messages in pages of 200");
  assert.equal(messages.at(-1).text, "message 449");
  await assert.rejects(readWholeThread({ request: async () => ({ ok: false, error: "ratelimited" }), channelId: "C1", threadTs: "1" }), /conversations\.replies failed: ratelimited/, "a refused page is never taken for the whole thread");
});

test("a message keeps its own text, blocks and metadata, never text rebuilt from its blocks", () => {
  const card = { ts: "5.0", bot_id: "B1", text: "Closure: ready for your decision (pull request #6)", blocks: [{ type: "header", text: { type: "plain_text", text: "Closure: ready for your decision" } }], metadata: { event_type: "karant_gate_card", event_payload: { pr: 6 } } };
  const shown = threadMessage(card, "1.0");
  assert.equal(shown.text, "Closure: ready for your decision (pull request #6)");
  assert.deepEqual([shown.botId, shown.threadTs, shown.metadata.event_type, shown.blocks.length], ["B1", "1.0", "karant_gate_card", 1]);
});

test("a workflow works from at most its limit, 200 unless it sets its own", () => {
  assert.equal(DEFAULT_THREAD_MESSAGE_LIMIT, 200);
  for (const key of Object.keys(WORKFLOW_DEFINITIONS)) assert.equal(threadMessageLimitOf(key), 200, key);
  assert.equal(threadMessageLimitOf({ threadMessageLimit: 50 }), 50);
  assert.equal(threadMessageLimitOf({ threadMessageLimit: 0 }), 200, "nonsense falls back to the default");
  assert.equal(definitionOf({ workflowDefinition: "uiux" }).threadMessageLimit, 200);
  const kept = withinLimit(Array.from({ length: 250 }, (_, i) => i), 200);
  assert.deepEqual([kept.total, kept.complete, kept.left, kept.messages.length, kept.messages[0], kept.messages[1], kept.messages.at(-1)], [250, false, 50, 200, 0, 51, 249], "the first message and the newest 199");
  assert.equal(withinLimit([1, 2, 3], 200).complete, true);
});

test("a thread longer than its workflow reads is said once in the thread, never worked from silently", async () => {
  const { request } = slackWith(260);
  const posted = [];
  const lines = [];
  const read = await readThread({ request, channelId: "C1", threadTs: "1000.000000", limit: 200, workflow: "UI/UX", post: (payload) => posted.push(payload), log: (line) => lines.push(line) });
  assert.deepEqual([read.total, read.limit, read.complete, read.messages.length], [260, 200, false, 200]);
  assert.equal(posted.length, 1);
  assert.match(posted[0].text, /^:warning: This thread has 260 messages\. The UI\/UX workflow works from at most 200: the first message and the newest 199\. 60 older messages were not read, so karant\.ai may miss something said there\. Please tell the platform team; they can raise this workflow's limit\. \(thread-over-limit 200\)$/);
  assert.match(lines[0], /step=thread-read result=over-limit total=260 limit=200/);
  // The notice is in the thread now: it is not said again.
  const again = slackWith(260, { extra: [{ ts: "9999.000000", bot_id: "B1", text: posted[0].text }] });
  const more = [];
  await readThread({ request: again.request, channelId: "C1", threadTs: "1000.000000", limit: 200, post: (payload) => more.push(payload), log: () => {} });
  assert.equal(more.length, 0);
  // A thread within its limit says nothing.
  const quiet = [];
  const short = await limitThread({ all: slackWith(10).all, threadTs: "1000.000000", post: (payload) => quiet.push(payload) });
  assert.deepEqual([short.complete, quiet.length], [true, 0]);
  assert.match(overLimitNotice({ total: 201, limit: 200, left: 1 }).text, /karant\.ai works from at most 200[\s\S]*1 older message was not read/);
});

test("karant.ai's thread readers use this reader, not the Slack framework's first 50 messages", async () => {
  for (const file of ["../agents/specification/agent/channels/slack.ts", "../lib/slack-gate.ts"]) {
    const source = await readFile(new URL(file, import.meta.url), "utf8");
    assert.doesNotMatch(source, /thread\.refresh\(\)|recentMessages\b(?!\?: readonly)/, file);
  }
  for (const file of ["../lib/thread-work.mjs", "../lib/thread-messages.mjs"]) {
    const source = await readFile(new URL(file, import.meta.url), "utf8");
    assert.match(source, /readWholeThread\(/, file);
    assert.doesNotMatch(source, /conversations\.replies", \{ channel: channelId, ts: threadTs, limit: 200 \}/, file);
  }
  const channel = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(channel, /threadMessages = \(await limitThread\(\{ all: wholeThread, threadTs, limit: definition\?\.threadMessageLimit, workflow: definition\?\.title \?\? null, post: postInThread \}\)\)\.messages;/);
});
