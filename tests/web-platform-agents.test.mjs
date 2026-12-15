// Owner, 2026-12-15: the read behind Org Brain UI's Platform agents page.
import assert from "node:assert/strict";
import test from "node:test";
import { AGENTS_SQL, getPlatformAgents, NEEDS_OWNER_SQL, platformAgentsView, stateOf, UNCLAIMED_SQL } from "../lib/web-platform-agents.mjs";
import { platformFixture } from "./platform-harness.mjs";

const NOW = new Date("2026-12-15T10:00:00.000Z");
const at = (minutesAgo) => new Date(NOW.getTime() - minutesAgo * 60_000);
const ROWS = {
  agents: [
    { name: "pia", role: "tester", status: "busy", started_at: at(300), last_heartbeat_at: at(0), pending: 0, parked: 10, task_id: 501, task_title: "Platform agents page", task_url: "https://github.com/o/r/issues/1", task_since: at(12), note: "drawing the screens", note_at: at(2), last_title: "Doorbell rules", last_at: at(40) },
    { name: "zane", role: "builder", status: "available", started_at: at(200), last_heartbeat_at: at(0), pending: 0, parked: 1, task_id: null, last_title: "Reviewed a card", last_at: at(35) },
    { name: "sara", role: "designer", status: "silent", started_at: at(500), last_heartbeat_at: at(9), pending: 1, parked: 0, task_id: 502, task_title: "Slack redesign", task_since: at(100), note: "chapters next", note_at: at(60) },
    { name: "emil", role: "engineer", status: "lost", started_at: null, last_heartbeat_at: null, last_session_ended_at: at(2880), pending: 3, parked: 0, task_id: null },
  ],
  needsOwner: [{ id: 77, title: "Walkthrough 8: pnpm or npm", url: "https://x/512", agent: "pia", since: at(2000), reason: "parked: only a person can answer" }],
  unclaimed: { count: 2, oldest_at: at(20) },
};
const fakeSql = () => {
  const calls = [];
  return { calls, query: async (text, params) => (calls.push({ text, params }), text === AGENTS_SQL ? ROWS.agents : text === NEEDS_OWNER_SQL ? ROWS.needsOwner : text === UNCLAIMED_SQL ? [ROWS.unclaimed] : []) };
};
const person = (externalId) => ({ identity: { provider: "clerk", tenant: "https://clerk.example.test", externalId } });

test("the bus's statuses become the page's four states", () => {
  assert.equal(stateOf({ status: "busy", task_id: 1 }), "working");
  assert.equal(stateOf({ status: "unresponsive", task_id: 1 }), "working");
  assert.equal(stateOf({ status: "available", task_id: null }), "idle");
  assert.equal(stateOf({ status: "silent", task_id: 1 }), "silent");
  assert.equal(stateOf({ status: "no session", task_id: null }), "no_session");
  assert.equal(stateOf({ status: "lost", task_id: null }), "no_session");
});

test("the view says who works on what, since when, and what waits for the owner", () => {
  const view = platformAgentsView(ROWS, NOW);
  assert.equal(view.updatedAt, NOW.toISOString());
  const [pia, zane, sara, emil] = view.agents;
  assert.deepEqual(pia.task, { id: "501", title: "Platform agents page", url: "https://github.com/o/r/issues/1", since: at(12).toISOString() });
  assert.deepEqual(pia.note, { text: "drawing the screens", at: at(2).toISOString() });
  assert.equal(pia.since, null);
  assert.deepEqual([pia.waiting, pia.onHold], [0, 10]);
  assert.equal(zane.state, "idle");
  assert.equal(zane.task, null);
  assert.equal(zane.since, at(35).toISOString(), "idle since its last finished task");
  assert.deepEqual(zane.lastFinished, { title: "Reviewed a card", at: at(35).toISOString() });
  assert.equal(sara.state, "silent");
  assert.equal(sara.task, null, "a claim says nothing while its agent does not answer");
  assert.equal(sara.since, at(9).toISOString());
  assert.equal(emil.state, "no_session");
  assert.equal(emil.since, at(2880).toISOString());
  assert.deepEqual(view.needsYou, [{ id: "77", title: "Walkthrough 8: pnpm or npm", url: "https://x/512", agent: "pia", since: at(2000).toISOString(), reason: "only a person can answer" }]);
  assert.deepEqual(view.unclaimed, { count: 2, oldestAt: at(20).toISOString() });
});

test("a quiet bus gives an empty, well-formed answer", () => {
  assert.deepEqual(platformAgentsView({}, NOW), { updatedAt: NOW.toISOString(), agents: [], needsYou: [], unclaimed: { count: 0, oldestAt: null } });
});

test("any invited person may read it; a stranger and a missing bus are refused", async () => {
  const { store, anak } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: "https://clerk.example.test", externalId: "user_anak" });
  const sql = fakeSql();
  const stranger = await getPlatformAgents(store, person("user_stranger"), { sql, now: NOW });
  assert.equal(stranger.status, 403);
  assert.equal(stranger.body.error.reason, "not_invited");
  assert.equal(sql.calls.length, 0, "nothing is read for a stranger");
  const off = await getPlatformAgents(store, person("user_anak"), { sql: null, now: NOW });
  assert.equal(off.status, 503);
  const answer = await getPlatformAgents(store, person("user_anak"), { sql, now: NOW });
  assert.equal(answer.status, 200);
  assert.equal(answer.body.agents.length, 4);
  assert.equal(sql.calls.length, 3);
  assert.ok(sql.calls.every((call) => call.params[0] === "lt-%" && !/\b(insert\s+into|update\s+\w+\s+set|delete\s+from)\b/i.test(call.text)), "read-only, and the bus's test agents are left out");
});
