// Owner, 2026-12-10 (org-brain #449, step 2): a project with no Slack thread
// keeps its thread in the run record, behind the calls the run code makes to
// Slack. The thread code is run here unchanged against it.
import assert from "node:assert/strict";
import test from "node:test";
import { cardRegistry, CARD_EVENT } from "../lib/gate-cards.mjs";
import { phaseSessionFromThread, renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { recordRun, recordRunStatus } from "../lib/run-log.mjs";
import { readWholeThread } from "../lib/thread-reader.mjs";
import { postRecord, reviseRecord, statusHandle } from "../lib/thread-messages.mjs";
import { isWebChannel, webChannelOf, webThreadApi, WEB_BOT_ID } from "../lib/web-thread.mjs";
import { getMessages } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const channel = webChannelOf("acme");
async function setup() {
  const fixture = await platformFixture();
  let clock = Date.UTC(2026, 11, 10, 19, 0, 0);
  const request = webThreadApi(fixture.store, { now: () => (clock += 1000) });
  return { ...fixture, request };
}

test("the thread code posts, edits and reads a web thread as it does a Slack thread", async () => {
  const { request } = await setup();
  assert.equal(isWebChannel(channel), true);
  const root = await postRecord(request, { channelId: channel }, { text: "Project acme · TOR" });
  assert.match(root.ts, /^\d{10}\.\d{6}$/, "a Slack-like ts, read as a time by the run code");
  const binding = renderThreadProjectBinding({ projectId: "acme", threadTs: root.ts, agent: "tor", sessionId: "sess-1" });
  await postRecord(request, { channelId: channel, threadTs: root.ts }, { text: binding });
  const note = await postRecord(request, { channelId: channel, threadTs: root.ts }, { text: "working" });
  await reviseRecord(request, { channelId: channel }, note.ts, { text: "done", blocks: [] });
  await request("chat.postEphemeral", { channel, thread_ts: root.ts, user: "web:x", text: "only for you" });

  const messages = await readWholeThread({ request, channelId: channel, threadTs: root.ts });
  assert.deepEqual(messages.map((entry) => entry.text), ["Project acme · TOR", binding, "done"], "read back in order, the root first");
  assert.ok(messages.every((entry) => entry.text !== "only for you"), "a private message is not part of the thread");
  assert.ok(messages.some((entry) => entry.text === "done"), "an edit replaces the text in place");
  assert.equal(phaseSessionFromThread(messages.map((entry) => ({ text: entry.text, botId: entry.botId ?? WEB_BOT_ID })))?.sessionId, "sess-1", "the thread's records are found as on Slack");
});

test("a run's status is kept as its state, and a turn's entry is kept once", async () => {
  const { store, request } = await setup();
  const root = await postRecord(request, { channelId: channel }, { text: "Project acme" });
  const status = statusHandle({ slack: request, channelId: channel, ts: (await postRecord(request, { channelId: channel, threadTs: root.ts }, { text: "starting" })).ts, threadTs: root.ts, record: (entry) => recordRunStatus(entry, { store }) });
  await status.update({ text: "working", line: { agent: "tor", state: "running" } });
  assert.equal((await store.latestRunEvent("acme", "run_status")).structured.state, "running", "found from the web channel, no Slack thread needed");

  await recordRun({ kind: "reply", projectKey: "acme", agent: "tor", body: "Here is the draft TOR." }, { store });
  await postRecord(request, { channelId: channel, threadTs: root.ts }, { text: "Here is the draft TOR." });
  const rows = (await store.runMessages("acme", { limit: 100 })).filter((row) => row.body === "Here is the draft TOR.");
  assert.equal(rows.length, 1, "the turn's entry became the posted message");
  assert.ok(rows[0].ts);
});

test("an approval card posted in a web thread is registered like a Slack one", async () => {
  const { store, request } = await setup();
  const root = await postRecord(request, { channelId: channel }, { text: "Project acme" });
  const metadata = { event_type: CARD_EVENT, event_payload: { projectId: "acme", stage: "tor", pr: 3, headSha: "a".repeat(40), repo: "org/acme" } };
  const posted = await request("chat.postMessage", { channel, thread_ts: root.ts, text: "TOR ready", blocks: [{ type: "section", block_id: "gate:summary", text: { type: "mrkdwn", text: "TOR ready" } }], metadata });
  const registry = cardRegistry({ store });
  await registry.record({ target: { projectId: "acme", stage: "tor", pr: 3, headSha: "a".repeat(40), repo: "org/acme" }, channelId: channel, threadTs: root.ts, messageTs: posted.ts, metadataKept: true });
  const card = await store.openGateCard({ channelId: channel, threadTs: root.ts });
  assert.equal(card.message_ts, posted.ts);
  assert.equal((await store.runMessages("acme", { limit: 100 })).find((row) => row.ts === posted.ts).kind, "card");
});

test("anything Slack-only is refused plainly, never faked", async () => {
  const { request } = await setup();
  assert.deepEqual(await request("files.getUploadURLExternal", { channel, filename: "x.pdf" }), { ok: false, error: "not_supported_on_web" });
  assert.deepEqual(await request("chat.postMessage", { channel: "C123", text: "x" }), { ok: false, error: "channel_not_found" });
});

test("a private message reaches only the person it was for", async () => {
  const { store, request, anak, internal } = await setup();
  const ISSUER = "https://clerk.example.test";
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  const root = await postRecord(request, { channelId: channel }, { text: "Project acme" });
  await request("chat.postEphemeral", { channel, thread_ts: root.ts, user: `web:${internal.id}:${anak.id}`, text: "for Anak" });
  await request("chat.postEphemeral", { channel, thread_ts: root.ts, user: `web:${internal.id}:someone-else`, text: "for someone else" });
  const seen = (await getMessages(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } }, { orgId: internal.id, projectKey: "acme" })).body.messages.map((message) => message.body);
  assert.ok(seen.includes("for Anak"));
  assert.ok(!seen.includes("for someone else"));
});

test("a reply given on the web is the person's own message in a web thread", async () => {
  const { store, request } = await setup();
  const root = await postRecord(request, { channelId: channel }, { text: "Project acme" });
  await request("orgbrain.personMessage", { channel, thread_ts: root.ts, user: "web:o:u", text: "Please add the export screen." });
  const messages = await readWholeThread({ request, channelId: channel, threadTs: root.ts });
  const mine = messages.find((entry) => entry.text === "Please add the export screen.");
  assert.ok(mine && !mine.botId, "read as a person's message, not the app's");
  assert.equal((await store.runMessages("acme", { limit: 10 })).find((row) => row.body === "Please add the export screen.").kind, "person");
});
