// A web thread's calls (lib/web-thread.mjs) with a small store in memory:
// timestamps, editing what is not there, and who a private message reaches.
import assert from "node:assert/strict";
import test from "node:test";
import { projectOfWebChannel, slackShaped, webChannelOf, webThreadApi, WEB_BOT_ID } from "../lib/web-thread.mjs";

const channel = webChannelOf("acme");
function setup({ now } = {}) {
  const rows = [];
  const asked = [];
  const store = {
    addWebMessage: async ({ ts, threadTs, authorRef, ...rest }) => {
      const row = { ts, thread_ts: threadTs, author_ref: authorRef ?? "", ...rest };
      rows.push(row);
      return row;
    },
    editWebMessage: async ({ ts, body }) => {
      const row = rows.find((entry) => entry.ts === ts);
      return row ? Object.assign(row, { body }) : null;
    },
    webThread: async (query) => (asked.push(query), rows.filter((row) => row.thread_ts === query.threadTs)),
    webRoots: async (projectKey, query) => (asked.push({ projectKey, ...query }), rows.filter((row) => row.ts === row.thread_ts)),
  };
  return { rows, asked, request: webThreadApi(store, { now }) };
}

test("messages sent in the same millisecond, or after the clock went back, still get rising timestamps", async () => {
  const times = [1_000_000_000_000, 1_000_000_000_000, 999_999_999_000];
  const { request } = setup({ now: () => times.shift() });
  const sent = [];
  for (const text of ["a", "b", "c"]) sent.push((await request("chat.postMessage", { channel, text })).ts);
  assert.deepEqual(sent, ["1000000000.000000", "1000000000.000001", "1000000000.000002"]);
});

test("editing a message that is not there says so", async () => {
  const { request, rows } = setup();
  assert.deepEqual(await request("chat.update", { channel, ts: "1.000000", text: "x" }), { ok: false, error: "message_not_found" });
  assert.equal(rows.length, 0);
});

test("a private message outside a thread is not in the channel's history either", async () => {
  const { request, rows } = setup();
  await request("chat.postMessage", { channel, text: "for everyone" });
  await request("chat.postEphemeral", { channel, user: "web:o:u", text: "only for you" });
  assert.deepEqual(rows[1].metadata, { event_type: "private", for: "web:o:u" }, "it is kept, for that person");
  const { messages } = await request("conversations.history", { channel });
  assert.deepEqual(messages.map((message) => message.text), ["for everyone"]);
});

test("a read passes Slack's bounds on, and a limit that is no number becomes the default", async () => {
  const { request, asked } = setup();
  await request("conversations.replies", { channel, ts: "5.000000", oldest: "1", latest: "9", limit: "20" });
  await request("conversations.replies", { channel, ts: "5.000000", limit: "many" });
  await request("conversations.history", { channel });
  assert.deepEqual(asked, [
    { projectKey: "acme", threadTs: "5.000000", latest: "9", oldest: "1", limit: 20 },
    { projectKey: "acme", threadTs: "5.000000", latest: null, oldest: null, limit: 1000 },
    { projectKey: "acme", limit: 100 },
  ]);
});

test("a person's message carries the person, any other the app, and an unnamed person is never taken for the app", () => {
  const row = { ts: "5.000000", body: "hi" };
  assert.deepEqual(slackShaped({ ...row, kind: "person", author_ref: "web:o:u" }), { type: "message", ts: "5.000000", thread_ts: "5.000000", text: "hi", blocks: [], user: "web:o:u" });
  assert.equal(slackShaped({ ...row, kind: "person", author_ref: "" }).user, "unknown");
  const app = slackShaped({ ...row, kind: "reply", author_ref: "web:o:u" });
  assert.deepEqual([app.bot_id, app.user], [WEB_BOT_ID, undefined]);
});

test("a Slack channel or no channel belongs to no web project", () => {
  assert.equal(projectOfWebChannel(channel), "acme");
  for (const other of ["C123", "", null, undefined]) assert.equal(projectOfWebChannel(other), null);
});
