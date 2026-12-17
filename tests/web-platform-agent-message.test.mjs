// POST /web/platform-agents/:name/messages (first release, Step 3; owner, 17 Dec 2026:
// a message from the web counts as the owner's own words).
import assert from "node:assert/strict";
import test from "node:test";
import { postPlatformAgentMessage } from "../lib/web-platform-agents.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const NOW = new Date("2026-12-17T03:00:00Z");
const person = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });

function busFake(delivered = 1) {
  const calls = [];
  return { calls, query: async (text, params) => (calls.push({ text, params }), [{ event_id: 91500, work_items_created: delivered }]) };
}

test("a platform owner's message reaches the agent's queue as the owner's words", async () => {
  const { store, anak } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const sql = busFake();
  const answer = await postPlatformAgentMessage(store, person("user_anak"), { sql, agent: "Farah", body: { text: "  Ship the Agents page next.  " }, now: NOW, deliveryId: "web-owner:t1" });
  assert.equal(answer.status, 201);
  assert.deepEqual(answer.body, { message: { id: "91500", agent: "farah", text: "Ship the Agents page next.", sentAt: NOW.toISOString() } });
  const [{ text, params }] = sql.calls;
  assert.match(text, /send_message\(/);
  const [from, to, deliveryId, tags, title, summary, payload, body] = params;
  assert.deepEqual([from, to, deliveryId, tags, body], ["owner", "farah", "web-owner:t1", ["owner-message"], "Ship the Agents page next."]);
  assert.match(title, /the owner, on the web/);
  assert.match(summary, /counts as the owner's own words/);
  assert.match(summary, /not a gate decision/);
  assert.equal(JSON.parse(payload).counts_as, "owner_words");
});

test("only a platform owner may message platform agents, and only a real agent", async () => {
  const { store, anak, client } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const member = await store.createUser({ displayName: "Mali" });
  await store.linkIdentity({ userId: member.id, provider: "clerk", tenant: ISSUER, externalId: "user_mali" });
  await store.addMember({ orgId: client.id, userId: member.id });
  const sql = busFake();

  assert.equal((await postPlatformAgentMessage(store, person("user_mali"), { sql, agent: "farah", body: { text: "hi" } })).status, 403);
  assert.equal((await postPlatformAgentMessage(store, person("user_stranger"), { sql, agent: "farah", body: { text: "hi" } })).status, 403);
  assert.equal(sql.calls.length, 0, "nothing reaches the bus");

  const bad = async (agent, body) => (await postPlatformAgentMessage(store, person("user_anak"), { sql, agent, body })).status;
  assert.equal(await bad("farah", { text: "   " }), 400);
  assert.equal(await bad("farah", { text: "x".repeat(4001) }), 400);
  assert.equal(await bad("owner", { text: "hi" }), 400, "the owner's own sender name is not an agent");
  assert.equal(await bad("far ah; drop", { text: "hi" }), 400);
  assert.equal((await postPlatformAgentMessage(store, person("user_anak"), { sql: null, agent: "farah", body: { text: "hi" } })).status, 503);
  assert.equal((await postPlatformAgentMessage(store, person("user_anak"), { sql: busFake(0), agent: "nobody", body: { text: "hi" } })).status, 404);
});
