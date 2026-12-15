#!/usr/bin/env node
// Behaviour tests for the agent bus, run against the real database with
// throwaway agents. They pin what every agent relies on (claim, finish, lease,
// delivery) so a change to those routines can be shown to keep it.
//
// Run by hand, not in CI: it needs AGENT_BUS_DATABASE_URL.
//   node scripts/agent-bus.live-test.mjs
// Everything it creates is named lt-<run id>-… and removed at the end.

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const url = process.env.AGENT_BUS_DATABASE_URL;
if (!url) {
  console.error("AGENT_BUS_DATABASE_URL is not set.");
  process.exit(2);
}
const { neon } = await import("@neondatabase/serverless");
const sql = neon(url);
const q = (text, params = []) => sql.query(text, params);

const run = `lt-${Date.now().toString(36)}`;
const results = [];
const agents = [];

async function agent(suffix, { role = `${run}-role`, profile = "dev" } = {}) {
  const name = `${run}-${suffix}`;
  const [row] = await q("INSERT INTO agents (name, role, profile, self_marker) VALUES ($1, $2, $3, $4) RETURNING id, name", [name, role, profile, `<!-- agent:${name} -->`]);
  agents.push(row);
  return row;
}
async function session(name, force = false) {
  const [row] = await q("SELECT * FROM start_session($1, $2, 'live-test', stale_after($1), $3)", [name, `${name}-${randomUUID().slice(0, 8)}`, force]);
  return row;
}
async function item(agentId, title) {
  const [row] = await q("INSERT INTO work_items (agent_id, title) VALUES ($1, $2) RETURNING id", [agentId, title]);
  return Number(row.id);
}
const claim = async (s) => (await q("SELECT * FROM claim_work($1)", [s.id]))[0] ?? null;
const refused = async (fn) => {
  try {
    await fn();
    return null;
  } catch (error) {
    return String(error?.message ?? error);
  }
};

async function test(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`pass  ${name}`);
  } catch (error) {
    results.push({ name, ok: false });
    console.log(`FAIL  ${name}\n      ${String(error?.message ?? error).split("\n")[0]}`);
  }
}

try {
  await test("claim takes items in arrival order, then returns nothing", async () => {
    const a = await agent("order");
    const s = await session(a.name);
    const ids = [await item(a.id, "first"), await item(a.id, "second"), await item(a.id, "third")];
    const got = [];
    for (let i = 0; i < 3; i++) got.push(Number((await claim(s)).id));
    assert.deepEqual(got, ids);
    assert.equal(await claim(s), null);
  });

  await test("eight racing claimers take each of twenty items exactly once", async () => {
    const a = await agent("race");
    const s = await session(a.name);
    for (let i = 0; i < 20; i++) await item(a.id, `race ${i}`);
    const taken = [];
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (;;) {
        const row = await claim(s);
        if (!row) return;
        taken.push(Number(row.id));
      }
    }));
    assert.equal(taken.length, 20);
    assert.equal(new Set(taken).size, 20);
  });

  await test("a claim carries a lease of about fifteen minutes and counts the attempt", async () => {
    const a = await agent("lease");
    const s = await session(a.name);
    const id = await item(a.id, "leased");
    const row = await claim(s);
    assert.equal(Number(row.id), id);
    assert.equal(row.status, "claimed");
    assert.equal(Number(row.attempts), 1);
    const minutes = (new Date(row.lease_until) - Date.now()) / 60000;
    assert.ok(minutes > 13 && minutes < 17, `lease is ${minutes.toFixed(1)} minutes`);
  });

  await test("done, fail and release end a claim as they do today", async () => {
    const a = await agent("finish");
    const s = await session(a.name);
    const [d, f, r] = [await item(a.id, "to finish"), await item(a.id, "to fail"), await item(a.id, "to release")];
    await claim(s); await claim(s); await claim(s);
    await q("SELECT record_progress($1, $2, 'half way')", [s.id, d]);
    assert.equal((await q("SELECT status FROM finish_work($1, $2, 'done', 'finished')", [s.id, d]))[0].status, "done");
    assert.equal((await q("SELECT status FROM finish_work($1, $2, 'failed', 'could not')", [s.id, f]))[0].status, "failed");
    const [rel] = await q("SELECT status, claimed_session_id FROM finish_work($1, $2, 'pending', 'not mine')", [s.id, r]);
    assert.equal(rel.status, "pending");
    assert.equal(rel.claimed_session_id, null);
    const again = await claim(s);
    assert.equal(Number(again.id), r);
    assert.equal(Number(again.attempts), 2);
    const [kept] = await q("SELECT progress, result FROM work_items WHERE id = $1", [d]);
    assert.equal(kept.progress[0].note, "half way");
    assert.equal(kept.result, "finished");
    assert.match(await refused(() => q("SELECT finish_work($1, $2, 'done', 'twice')", [s.id, d])), /not claimed by session/);
  });

  await test("a lost session's claimed item returns to the queue with its notes", async () => {
    const a = await agent("lost");
    const s = await session(a.name);
    const id = await item(a.id, "two-step");
    await claim(s);
    await q("SELECT record_progress($1, $2, 'step 1 done')", [s.id, id]);
    await q("UPDATE agent_sessions SET last_heartbeat_at = now() - interval '10 minutes' WHERE id = $1", [s.id]);
    await q("SELECT sweep($1)", [`live-test:${run}`]);
    const [ended] = await q("SELECT end_reason FROM agent_sessions WHERE id = $1", [s.id]);
    assert.equal(ended.end_reason, "lost");
    const [w] = await q("SELECT status, claimed_session_id, attempts, progress FROM work_items WHERE id = $1", [id]);
    assert.equal(w.status, "pending");
    assert.equal(w.claimed_session_id, null);
    assert.equal(Number(w.attempts), 1);
    assert.equal(w.progress[0].note, "step 1 done");
    assert.match(w.progress[1].note, /released by the bus/);
    assert.match(await refused(() => q("SELECT * FROM heartbeat($1)", [s.id])), /is not live/);
  });

  await test("a replaced session is refused; the new session holds its claimed work", async () => {
    const a = await agent("replaced");
    const s1 = await session(a.name);
    const id = await item(a.id, "carried over");
    await claim(s1);
    const s2 = await session(a.name, true);
    assert.notEqual(s2.id, s1.id);
    for (const call of [
      () => q("SELECT * FROM claim_work($1)", [s1.id]),
      () => q("SELECT record_progress($1, $2, 'x')", [s1.id, id]),
      () => q("SELECT finish_work($1, $2, 'done', 'x')", [s1.id, id]),
      () => q("SELECT * FROM send_message_as($1, $2, NULL, $3, '{}', 't', 's', NULL, '{}')", [s1.id, a.name, `${run}:replaced`]),
    ]) assert.match(await refused(call), /is not live/);
    const [w] = await q("SELECT claimed_session_id FROM work_items WHERE id = $1", [id]);
    assert.equal(w.claimed_session_id, s2.id);
  });

  await test("an outside event reaches each matching subscriber once, skips the author, and is stored once", async () => {
    const [a, b, c] = [await agent("sub-a"), await agent("sub-b"), await agent("sub-c")];
    const repo = `${run}/repo`;
    for (const who of [a, b]) await q("INSERT INTO subscriptions (agent_id, source, repo, label) VALUES ($1, 'github', $2, $3)", [who.id, repo, `${run}-tag`]);
    const send = (delivery, body) => q(
      "SELECT * FROM ingest_event('github', $1, $2, 'issue_comment', 'created', 1, $3::text[], 'someone', 'title', 'summary', NULL, $4, '{}'::jsonb, now())",
      [delivery, repo, [`${run}-tag`], body],
    );
    const [first] = await send(`${run}:e1`, "plain");
    assert.equal(Number(first.work_items_created), 2);
    const [again] = await send(`${run}:e1`, "plain");
    assert.equal(again.event_id, null);
    assert.equal(Number(again.work_items_created), 0);
    const [own] = await send(`${run}:e2`, `my own comment <!-- agent:${a.name} -->`);
    assert.equal(Number(own.work_items_created), 1);
    const counts = await q("SELECT a.name, count(w.id)::int AS n FROM agents a LEFT JOIN work_items w ON w.agent_id = a.id WHERE a.id = ANY($1::uuid[]) GROUP BY a.name", [[a.id, b.id, c.id]]);
    const by = Object.fromEntries(counts.map((row) => [row.name, row.n]));
    assert.deepEqual([by[a.name], by[b.name], by[c.name]], [1, 2, 0]);
  });

  await test("an agent with two matching subscriptions gets one copy", async () => {
    const a = await agent("twice");
    const repo = `${run}/twice`;
    for (const tag of [`${run}-one`, `${run}-two`]) await q("INSERT INTO subscriptions (agent_id, source, repo, label) VALUES ($1, 'github', $2, $3)", [a.id, repo, tag]);
    const [sent] = await q(
      "SELECT * FROM ingest_event('github', $1, $2, 'issues', 'labeled', 1, $3::text[], 'someone', 'title', 'summary', NULL, 'body', '{}'::jsonb, now())",
      [`${run}:twice`, repo, [`${run}-one`, `${run}-two`]],
    );
    assert.equal(Number(sent.work_items_created), 1);
    assert.equal(Number((await q("SELECT count(*)::int AS n FROM work_items WHERE agent_id = $1", [a.id]))[0].n), 1);
  });

  await test("a long message arrives whole", async () => {
    const [from, to] = [await agent("long-from"), await agent("long-to")];
    const s = await session(from.name);
    const text = `${"A long message with many words. ".repeat(120)}THE END`;
    const [sent] = await q("SELECT * FROM send_message_as($1, $2, NULL, $3, '{}', 'Message', $4, NULL, '{}', $5)", [s.id, to.name, `${run}:long`, text.slice(0, 200), text]);
    assert.equal(Number(sent.work_items_created), 1);
    const [got] = await q("SELECT w.summary, e.body FROM work_items w JOIN events e ON e.id = w.event_id WHERE w.agent_id = $1", [to.id]);
    assert.equal(got.body, text);
    assert.ok(got.body.endsWith("THE END"));
    assert.equal(got.summary.length, 200);
    // A caller that sends no body (an older agentctl) still works: the summary is kept as the body.
    const [old] = await q("SELECT * FROM send_message_as($1, $2, NULL, $3, '{}', 'Message', 'short text', NULL, '{}')", [s.id, to.name, `${run}:old`]);
    assert.equal((await q("SELECT body FROM events WHERE id = $1", [old.event_id]))[0].body, "short text");
  });

  await test("a message goes to the named agent, or to everyone with the role except the sender", async () => {
    const role = `${run}-crew`;
    const [from, x, y] = [await agent("msg-from", { role }), await agent("msg-x", { role }), await agent("msg-y", { role })];
    const other = await agent("msg-other");
    const s = await session(from.name);
    const [direct] = await q("SELECT * FROM send_message_as($1, $2, NULL, $3, '{}', 'Message', 'hello', NULL, '{}')", [s.id, other.name, `${run}:m1`]);
    assert.equal(Number(direct.work_items_created), 1);
    const [broadcast] = await q("SELECT * FROM send_message_as($1, NULL, $2, $3, '{}', 'Message', 'hello all', NULL, '{}')", [s.id, role, `${run}:m2`]);
    assert.equal(Number(broadcast.work_items_created), 2);
    const rows = await q("SELECT a.name, w.kind, w.status FROM work_items w JOIN agents a ON a.id = w.agent_id WHERE w.agent_id = ANY($1::uuid[]) ORDER BY a.name", [[from.id, x.id, y.id, other.id]]);
    assert.deepEqual(rows.map((row) => row.name), [other.name, x.name, y.name].sort());
    assert.ok(rows.every((row) => row.kind === "task" && row.status === "pending"));
  });

  // ---- requests: one primitive, five coordination patterns ----
  const ask = (s, { to = null, role = null, rule, n = null, within = null, ack = false, key }) => q(
    "SELECT * FROM request_as($1, $2::text[], $3, $4, $5, $6::interval, $7, $8, '{}', $9, 'summary', 'the whole text', NULL)",
    [s.id, to, role, rule, n, within, ack, `${run}:${key}`, `Request ${key}`],
  ).then((rows) => rows[0]);
  const reports = async (agentId) => q("SELECT kind, title, summary FROM work_items WHERE agent_id = $1 AND title LIKE 'Request %ed: %' ORDER BY id", [agentId]);
  const ackText = "I understood the announcement and will follow the new rule from now on.";

  await test("announcement: the sender is told only when every recipient has acknowledged in its own words", async () => {
    const [from, x, y, z] = [await agent("ann-from"), await agent("ann-x"), await agent("ann-y"), await agent("ann-z")];
    const [sf, sx, sy, sz] = [await session(from.name), await session(x.name), await session(y.name), await session(z.name)];
    const sent = await ask(sf, { to: [x.name, y.name, z.name], rule: "all", ack: true, key: "announce" });
    assert.equal(Number(sent.recipients), 3);
    const first = await claim(sx);
    assert.equal(first.kind, "ack");
    assert.match(await refused(() => q("SELECT finish_work($1, $2, 'done', 'ok')", [sx.id, first.id])), /needs an acknowledgement/);
    await q("SELECT finish_work($1, $2, 'done', $3)", [sx.id, first.id, ackText]);
    await q("SELECT finish_work($1, $2, 'done', $3)", [sy.id, (await claim(sy)).id, ackText]);
    assert.equal((await reports(from.id)).length, 0);
    await q("SELECT finish_work($1, $2, 'done', $3)", [sz.id, (await claim(sz)).id, ackText]);
    const got = await reports(from.id);
    assert.equal(got.length, 1);
    assert.match(got[0].title, /^Request satisfied: Request announce/);
    assert.equal(got[0].kind, "task", "the report wakes its sender");
    assert.match(got[0].summary, /3 of 3 responded\./);
  });

  await test("all, with one agent gone: it expires at the deadline and the report names who did not answer", async () => {
    const [from, x, gone] = [await agent("all-from"), await agent("all-x"), await agent("all-gone")];
    const [sf, sx] = [await session(from.name), await session(x.name)];
    const sent = await ask(sf, { to: [x.name, gone.name], rule: "all", within: "-1 minute", key: "overdue" });
    await q("SELECT finish_work($1, $2, 'done', 'done by x')", [sx.id, (await claim(sx)).id]);
    assert.equal((await q("SELECT state FROM requests WHERE event_id = $1", [sent.event_id]))[0].state, "open");
    await q("SELECT sweep($1)", [`live-test:${run}`]);
    assert.equal((await q("SELECT state FROM requests WHERE event_id = $1", [sent.event_id]))[0].state, "expired");
    const got = await reports(from.id);
    assert.equal(got.length, 1);
    assert.match(got[0].summary, /^Expired: every recipient was needed\. 1 of 2 responded\. No response from: /);
    assert.ok(got[0].summary.includes(`${gone.name} (no session; its copy is pending)`), got[0].summary);
  });

  await test("quorum: satisfied at the second of three responses, and the third copy is withdrawn", async () => {
    const role = `${run}-quorum`;
    const [from, x, y, z] = [await agent("q-from"), await agent("q-x", { role }), await agent("q-y", { role }), await agent("q-z", { role })];
    const [sf, sx, sy, sz] = [await session(from.name), await session(x.name), await session(y.name), await session(z.name)];
    const sent = await ask(sf, { role, rule: "quorum", n: 2, key: "quorum" });
    assert.equal(Number(sent.recipients), 3);
    await q("SELECT finish_work($1, $2, 'done', 'yes')", [sx.id, (await claim(sx)).id]);
    assert.equal((await reports(from.id)).length, 0);
    await q("SELECT finish_work($1, $2, 'done', 'yes')", [sy.id, (await claim(sy)).id]);
    assert.equal((await q("SELECT state FROM requests WHERE event_id = $1", [sent.event_id]))[0].state, "satisfied");
    assert.equal(await claim(sz), null);
    assert.equal((await q("SELECT status FROM work_items WHERE agent_id = $1", [z.id]))[0].status, "withdrawn");
    assert.match((await reports(from.id))[0].summary, /^Satisfied: 2 were needed\. 2 of 3 responded\./);
    assert.match(await refused(() => ask(sf, { role, rule: "quorum", n: 4, key: "too-many" })), /quorum needs a number between 1 and 3/);
  });

  await test("any: three agents race for one request and exactly one takes it", async () => {
    const role = `${run}-pool`;
    const from = await agent("any-from");
    const pool = [await agent("any-x", { role }), await agent("any-y", { role }), await agent("any-z", { role })];
    const sf = await session(from.name);
    const sessions = [];
    for (const member of pool) sessions.push(await session(member.name));
    const sent = await ask(sf, { role, rule: "any", key: "any" });
    const took = (await Promise.all([...sessions, ...sessions, ...sessions].map((s) => claim(s).catch(() => "error")))).filter(Boolean);
    assert.deepEqual(took.filter((row) => row === "error"), []);
    assert.equal(took.length, 1);
    const rows = await q("SELECT status FROM work_items WHERE event_id = $1 ORDER BY status", [sent.event_id]);
    assert.deepEqual(rows.map((row) => row.status), ["claimed", "withdrawn", "withdrawn"]);
    const got = await reports(from.id);
    assert.equal(got.length, 1);
    assert.match(got[0].summary, /^Satisfied: one agent was needed\. 1 of 3 responded\./);
  });

  await test("a request needs a live sender, a known recipient, and someone other than the sender", async () => {
    const [from, x] = [await agent("rq-from"), await agent("rq-x")];
    const s1 = await session(from.name);
    assert.match(await refused(() => ask(s1, { to: [`${run}-nobody`], rule: "all", key: "unknown" })), /no active agent named/);
    assert.match(await refused(() => ask(s1, { to: [from.name], rule: "all", key: "self" })), /at least one recipient other than yourself/);
    await session(from.name, true);
    assert.match(await refused(() => ask(s1, { to: [x.name], rule: "all", key: "stale" })), /is not live/);
  });

  await test("the heartbeat counts work and news apart, and a parked item is neither", async () => {
    const a = await agent("doorbell");
    const s = await session(a.name);
    const beat = async () => (await q("SELECT * FROM heartbeat($1)", [s.id]))[0];
    const zero = await beat();
    assert.deepEqual([Number(zero.pending), Number(zero.claimed), Number(zero.updates)], [0, 0, 0]);
    const task = await item(a.id, "a task");
    await q("INSERT INTO work_items (agent_id, title, kind) VALUES ($1, 'news', 'update')", [a.id]);
    const one = await beat();
    assert.deepEqual([Number(one.pending), Number(one.updates)], [1, 1]);
    assert.match(await refused(() => q("SELECT park_work($1, $2, '')", [s.id, task])), /say why/);
    assert.equal((await q("SELECT status FROM park_work($1, $2, 'waiting for the owner')", [s.id, task]))[0].status, "parked");
    const parked = await beat();
    assert.deepEqual([Number(parked.pending), Number(parked.updates)], [0, 1]);
    assert.equal(Number((await claim(s)).id) === task, false, "a parked item is not offered");
    const [note] = await q("SELECT progress -> -1 ->> 'note' AS why FROM work_items WHERE id = $1", [task]);
    assert.equal(note.why, "parked: waiting for the owner");
    assert.equal((await q("SELECT status FROM unpark_work($1, $2)", [s.id, task]))[0].status, "pending");
    assert.equal(Number((await beat()).pending), 1);
    assert.match(await refused(() => q("SELECT unpark_work($1, $2)", [s.id, task])), /is not parked/);
  });

  await test("an agent records its own work, and can mark an item as waiting for the owner", async () => {
    const a = await agent("own");
    const s = await session(a.name);
    assert.match(await refused(() => q("SELECT start_own_work($1, '  ', NULL)", [s.id])), /say what you are working on/);
    const [own] = await q("SELECT id, status, title, claimed_session_id FROM start_own_work($1, 'asked directly by the owner', NULL)", [s.id]);
    assert.deepEqual([own.status, own.title, own.claimed_session_id], ["claimed", "asked directly by the owner", s.id]);
    assert.equal(Number((await q("SELECT * FROM heartbeat($1)", [s.id]))[0].claimed), 1);
    assert.match(await refused(() => q("SELECT park_work($1, $2, 'waits', 'somebody')", [s.id, own.id])), /the owner or for nobody/);
    await q("SELECT park_work($1, $2, 'only a person can answer', 'owner')", [s.id, own.id]);
    const [parked] = await q("SELECT status, progress -> -1 ->> 'waits_for' AS waits_for, progress -> -1 ->> 'note' AS note FROM work_items WHERE id = $1", [own.id]);
    assert.deepEqual([parked.status, parked.waits_for, parked.note], ["parked", "owner", "parked: only a person can answer"]);
    const plain = await item(a.id, "plain");
    await q("SELECT park_work($1, $2, 'later')", [s.id, plain]);
    assert.equal((await q("SELECT progress -> -1 ->> 'waits_for' AS waits_for FROM work_items WHERE id = $1", [plain]))[0].waits_for, null);
  });

  await test("each step of a run reaches its subscriber once, as an update", async () => {
    const watcher = await agent("run-watcher");
    const workflow = `${run}-flow`;
    await q("INSERT INTO subscriptions (agent_id, source, repo, label) VALUES ($1, 'workflow', $2, $3)", [watcher.id, `${run}-subject`, `${workflow}-progress`]);
    const steps = JSON.stringify([{ name: "one", check: "agent" }, { name: "two", check: "agent" }]);
    const [started] = await q("SELECT * FROM start_run($1, 1, $2, $3::jsonb, 'live-test', NULL)", [workflow, `${run}-subject`, steps]);
    await q("SELECT advance_run($1, 'one', 'passed', 'agent', 'live-test', NULL)", [started.id]);
    const [done] = await q("SELECT * FROM advance_run($1, 'two', 'passed', 'agent', 'live-test', NULL)", [started.id]);
    assert.equal(done.status, "completed");
    const rows = await q("SELECT kind, title FROM work_items WHERE agent_id = $1 ORDER BY id", [watcher.id]);
    assert.equal(rows.length, 2);
    assert.ok(rows.every((row) => row.kind === "update"));
    assert.match(rows[0].title, /1\/2 step: one/);
    assert.match(rows[1].title, /2\/2 step: two/);
  });
} finally {
  // Remove everything this run created.
  const ids = agents.map((row) => row.id);
  const like = `${run}%`;
  await q("DELETE FROM work_items WHERE agent_id = ANY($1::uuid[])", [ids]);
  await q("DELETE FROM subscriptions WHERE agent_id = ANY($1::uuid[])", [ids]);
  await q("DELETE FROM requests WHERE requester_agent_id = ANY($1::uuid[])", [ids]);
  await q("DELETE FROM workflow_steps WHERE run_id IN (SELECT id FROM workflow_runs WHERE workflow LIKE $1)", [like]);
  await q("DELETE FROM workflow_runs WHERE workflow LIKE $1", [like]);
  await q("DELETE FROM events WHERE repo LIKE $1 OR actor LIKE $1 OR delivery_id LIKE $1", [like]);
  await q("DELETE FROM agent_sessions WHERE agent_id = ANY($1::uuid[])", [ids]);
  await q("DELETE FROM agents WHERE id = ANY($1::uuid[])", [ids]);
}

const failed = results.filter((result) => !result.ok).length;
console.log(`\n${results.length - failed} of ${results.length} passed${failed ? `, ${failed} FAILED` : ""}`);
process.exit(failed ? 1 : 0);
