// The acted-for record (lib/acted-for.mjs) with an injected store: what is
// kept of each kind of actor, who a channel's user is, and what happens when
// a value or the write is missing. The database's own rules are in
// tests/acted-for.test.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { ACTED_FOR_REASON_LIMIT, ActedForNotWritten, actedForView, personAt, recordActedFor, recordActedForEffect, recordPersonAct } from "../lib/acted-for.mjs";

function fakeStore(overrides = {}) {
  const rows = [];
  return {
    rows,
    addActedFor: async (row) => (rows.push(row), { id: `row-${rows.length}` }),
    userByIdentity: async () => null,
    organizationForPlace: async () => null,
    projectByKey: async (orgId, key) => ({ id: `${orgId}/${key}`, key }),
    ...overrides,
  };
}
const byPerson = (change = {}) => ({ action: "phase.approve", orgId: "o1", subject: { card: "c1", step: "tor" }, actor: { kind: "person", userId: "u1" }, channel: "web", forWhom: "u1", authority: { kind: "own_right" }, execution: { effect: "merge" }, outcome: "allowed", ...change });
const byDelegate = (change = {}) => byPerson({ actor: { kind: "delegate_agent", agentId: "a1", agentKeyId: "k1" }, channel: "agent-api", authority: { kind: "grant", grantId: "g1" }, reason: "The checks pass.", ...change });

test("a person's typed reason and a stray grant id are never kept", async () => {
  const store = fakeStore();
  await recordActedFor(store, byPerson({ reason: "private words", authority: { kind: "own_right", grantId: "g9" }, refusalCode: "x" }));
  const [row] = store.rows;
  assert.deepEqual([row.actorUserId, row.agentId, row.agentKeyId, row.reason, row.grantId, row.refusalCode], ["u1", null, null, null, null, null]);
  assert.equal(row.producedStep, "tor");
});

test("a delegate agent's reason is trimmed and cut at the limit; a blank one is refused", async () => {
  const store = fakeStore();
  await recordActedFor(store, byDelegate({ reason: `  ${"r".repeat(ACTED_FOR_REASON_LIMIT + 1)}  ` }));
  assert.equal(store.rows[0].reason, "r".repeat(ACTED_FOR_REASON_LIMIT));
  assert.deepEqual([store.rows[0].actorUserId, store.rows[0].agentId, store.rows[0].agentKeyId, store.rows[0].grantId], [null, "a1", "k1", "g1"]);
  await assert.rejects(recordActedFor(store, byDelegate({ reason: "   " })), (error) => error instanceof ActedForNotWritten && /missing reason\)$/.test(error.message));
  assert.equal(store.rows.length, 1);
});

test("a refusal keeps its code; no input at all is refused, not a crash", async () => {
  const store = fakeStore();
  await recordActedFor(store, byDelegate({ authority: { kind: "none" }, outcome: "refused", refusalCode: "c".repeat(90) }));
  assert.deepEqual([store.rows[0].outcome, store.rows[0].refusalCode, store.rows[0].grantId], ["refused", "c".repeat(80), null]);
  await assert.rejects(recordActedFor(store, undefined), ActedForNotWritten);
});

test("a failed write names the kind of error, not its text, and keeps the cause", async () => {
  const cause = new TypeError("password=hunter2");
  const store = fakeStore({ addActedFor: async () => { throw cause; } });
  const check = (error) => {
    assert.ok(error instanceof ActedForNotWritten);
    assert.match(error.message, /\(TypeError\)$/);
    assert.equal(error.cause, cause);
    return true;
  };
  await assert.rejects(recordActedFor(store, byPerson()), check);
  await assert.rejects(recordActedForEffect(store, { ...byPerson(), id: "row-1" }, { what: "merge", state: "confirmed" }), check);
});

test("an effect repeats who acted from its decision, without the reason, and cuts a long detail", async () => {
  const store = fakeStore();
  await recordActedForEffect(store, { ...byDelegate(), id: "row-1", requestTraceId: "t1" }, { what: "merge", state: "failed", detail: "d".repeat(400) });
  const [row] = store.rows;
  assert.deepEqual([row.kind, row.follows, row.agentId, row.agentKeyId, row.actorUserId, row.forUserId, row.grantId, row.reason, row.effectState, row.requestTraceId], ["effect", "row-1", "a1", "k1", null, "u1", "g1", null, "failed", "t1"]);
  assert.deepEqual(row.execution, { by: "karant.ai", effect: "merge", detail: "d".repeat(300) });
});

test("a web id names its organisation and user itself; a Slack id is looked up in its workspace", async () => {
  const asked = [];
  const store = fakeStore({
    userByIdentity: async (identity) => (asked.push(identity), { id: "u2" }),
    organizationForPlace: async (place) => (asked.push(place), { id: "o2" }),
  });
  assert.deepEqual(await personAt(store, { teamId: "T1", channelId: "C1", userRef: "web:o1:clerk:u1", projectKey: "p" }), { orgId: "o1", userId: "clerk:u1", project: { id: "o1/p", key: "p" } });
  assert.deepEqual(asked, []);
  assert.deepEqual(await personAt(store, { teamId: "T1", channelId: "C1", userRef: "U1" }), { orgId: "o2", userId: "u2", project: null });
  assert.deepEqual(asked, [{ provider: "slack", tenant: "T1", externalId: "U1" }, { kind: "slack", workspaceId: "T1", channelId: "C1" }]);
});

test("a press by someone the platform does not know writes nothing", async () => {
  const store = fakeStore();
  await assert.rejects(recordPersonAct(store, { action: "phase.approve", channel: "slack", teamId: "T1", channelId: "C1", userRef: "U9", subject: { card: "c1", step: "tor" } }), (error) => error instanceof ActedForNotWritten && /missing org, actor, forWhom\)$/.test(error.message));
  assert.deepEqual(store.rows, []);
});

test("the read shows each kind of actor by its own fields", () => {
  const row = { id: "r", seq: "7", subject: '{"card":"c1"}', execution: null, created_at: new Date("2026-12-20T00:00:00Z"), actor_user_id: "u1", platform_agent: "tor", agent_id: "a1", agent_key_id: "k1" };
  assert.deepEqual(actedForView({ ...row, actor_kind: "person" }).actor, { kind: "person", userId: "u1" });
  assert.deepEqual(actedForView({ ...row, actor_kind: "platform_agent" }).actor, { kind: "platform_agent", name: "tor" });
  const view = actedForView({ ...row, actor_kind: "delegate_agent" });
  assert.deepEqual(view.actor, { kind: "delegate_agent", agentId: "a1", agentKeyId: "k1" });
  assert.deepEqual([view.seq, view.subject, view.execution, view.createdAt], [7, { card: "c1" }, {}, "2026-12-20T00:00:00.000Z"]);
});
