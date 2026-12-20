// W3-3: one request trace id follows a piece of work from what started it (a
// Slack message or press, a web request, a delegate agent's API call),
// through its runs, to each decision about it and each effect, and one call
// (lib/request-trace.mjs requestTraceChain) returns the whole chain for any
// decision. Records written before migration 046 have no id and still read.
import assert from "node:assert/strict";
import test from "node:test";
import { actedForView, recordActedFor } from "../lib/acted-for.mjs";
import { postAgentDecision } from "../lib/agent-api.mjs";
import { chainEntries, requestTraceChain, decisionRequestTrace, renderChain, channelRequestTrace, slackRequestTrace, startedBy, startedByDecision } from "../lib/request-trace.mjs";
import { recordGateEvent } from "../lib/gate-decision-audit.mjs";
import { ensureSchema, MIGRATIONS, REQUEST_TRACE_COLUMNS } from "../lib/platform-schema.mjs";
import { syncRunSql } from "../lib/run-outcome.mjs";
import { renderStory, storyOf } from "../lib/run-story.mjs";
import { platformStore } from "../lib/platform-store.mjs";
import { startNextStepRun, startStepRun } from "../lib/step-runs.mjs";
import { postDecision } from "../lib/web-api.mjs";
import { PROJECT, REASON, delegate, person, withCard, world } from "./acted-for-harness.mjs";
import { emptyDatabase } from "./platform-harness.mjs";

const quiet = () => undefined;
const settings = { task: "trig_0step", token: "start-key", base: "https://karant.example" };
const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({ claude_code_session_url: "https://claude.ai/code/session_1" }) });
const startRun = (input) => startStepRun({ ...input, fetchImpl, random: (size) => Buffer.alloc(size, 7) });

// --- the id --------------------------------------------------------------------

test("the id is made where the work enters, and read back for what started it", () => {
  assert.equal(slackRequestTrace({ teamId: "T1", channelId: "C1", ts: "1797.0001" }), "slack:T1:C1:1797.0001");
  assert.equal(slackRequestTrace({ teamId: "T1", channelId: "", ts: "1.0" }), null, "an unknown place makes no id");
  assert.match(channelRequestTrace("web"), /^web:[0-9a-f-]{36}$/);
  assert.equal(channelRequestTrace("agent-api", "iad1::abc"), "agent-api:iad1-abc");
  assert.throws(() => channelRequestTrace("email"), /no request channel/);
  assert.deepEqual(startedBy("slack:T1:C1:1.0"), { kind: "slack", teamId: "T1", channelId: "C1", ts: "1.0" });
  assert.deepEqual(startedBy("web:req-1"), { kind: "web", request: "req-1" });
  assert.deepEqual(startedBy("4f1c2a9e-0000-4000-8000-000000000001"), { kind: "decision", actedFor: "4f1c2a9e-0000-4000-8000-000000000001" });
  assert.deepEqual(startedBy("something-else"), { kind: "unknown" }, "an id nobody made this way is unknown");
  assert.deepEqual(startedBy(null), { kind: "unknown" });
  // A decision joins the work its card shows; else what started it.
  assert.equal(decisionRequestTrace({ card: { request_trace_id: "slack:T1:C1:1.0" }, started: "web:r" }), "slack:T1:C1:1.0");
  assert.equal(decisionRequestTrace({ card: { request_trace_id: null }, started: "web:r" }), "web:r");
  assert.equal(decisionRequestTrace({}), null);
  // A revision stays in the decision's work; an approval's next step is new work it started.
  assert.equal(startedByDecision({ id: "d1", requestTraceId: "slack:T1:C1:1.0" }, { revision: true }), "slack:T1:C1:1.0");
  assert.equal(startedByDecision({ id: "d1", requestTraceId: "slack:T1:C1:1.0" }), "d1");
  assert.equal(startedByDecision(null), null);
});

// --- the chain -------------------------------------------------------------------

test("a Slack message's id follows its run, the card, the approval, its effects and the step it starts, and one call returns it all", async () => {
  const w = await world();
  // The trigger: a Slack message that starts the TOR step (agents/specification/agent/channels/slack.ts startStepRunner).
  const trigger = slackRequestTrace({ teamId: "T0CFZ4ZT20Z", channelId: "C1", ts: "1797000000.000100" });
  const run = await startRun({ store: w.store, settings, projectKey: PROJECT, stage: "tor", threadTs: "1.0", channelId: "C1", workspaceId: "T0CFZ4ZT20Z", requestTraceId: trigger });
  await w.store.recordRunEvent({ name: "step.reported", outcome: "reported", runId: run.id, projectKey: PROJECT, stage: "tor" });
  await w.store.recordModelCall({ agent: "tor", costUsd: 0.25, runId: run.id, at: new Date().toISOString() });
  // The run's work reaches the gate: the card carries the run and its id.
  const { card, decide } = await withCard(w, { stage: "tor", pr: 41 });
  assert.equal(card.run_id, run.id);
  assert.equal(card.request_trace_id, trigger);

  // The decision: an approval on the web, a request with its own id.
  const results = [];
  const { answer } = await postDecision(w.store, person(w.anak), {
    orgId: w.client.id, projectKey: PROJECT, cardId: card.id, requestTraceId: "web:req-approve",
    body: { action: "approve", idempotencyKey: "w33-approve-1" },
    decide: async (input) => {
      const out = await decide(input);
      results.push(out.result);
      return out;
    },
  });
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  const approved = results[0];
  assert.equal(approved.status, "approved");
  assert.equal(approved.actedFor.requestTraceId, trigger, "the decision joins the work its card shows, not the request's id");
  // The Slack card's update, as lib/slack-gate.ts records it after closing the card.
  await recordGateEvent(approved.actedFor, { name: "gate.card.updated", outcome: "confirmed", what: "Slack card closed as approved" }, { store: w.store, log: quiet });
  // The approval starts the next step: new work, started by the approval.
  const next = await startNextStepRun({ store: w.store, settings, projectKey: PROJECT, stage: "srs", post: async () => ({ ts: "2.0" }), startRun, requestTraceId: startedByDecision(approved.actedFor) });
  assert.equal(next.status, "started");

  // One call, from the decision.
  const chain = await requestTraceChain(w.store, { decision: approved.actedFor.id });
  assert.equal(chain.requestTraceId, trigger);
  assert.deepEqual(chain.startedBy, { kind: "slack", teamId: "T0CFZ4ZT20Z", channelId: "C1", ts: "1797000000.000100" });
  assert.deepEqual(chain.runs.map((row) => [row.id, row.stage, row.request_trace_id]), [[run.id, "tor", trigger]]);
  assert.deepEqual(chain.gateCards.map((row) => row.id), [card.id]);
  assert.deepEqual(chain.decisions.map((row) => [row.id, row.action, row.outcome, row.produced_run]), [[approved.actedFor.id, "phase.approve", "allowed", run.id]]);
  assert.deepEqual(chain.effects.map((row) => [row.follows, row.effect_state, row.request_trace_id]), [[approved.actedFor.id, "confirmed", trigger]], "the merge");
  const effectEvents = chain.events.filter((row) => row.kind === "effect").map((row) => [row.name, row.outcome]);
  assert.deepEqual(effectEvents, [["gate.decision.commented", "confirmed"], ["gate.card.updated", "confirmed"]], "the GitHub comment and the Slack card update");
  assert.ok(chain.events.some((row) => row.name === "step.reported" && row.run_id === run.id), "the run's own events");
  assert.deepEqual(chain.modelCalls.map((row) => Number(row.cost_usd)), [0.25]);
  assert.deepEqual(chain.obligations.map((row) => [row.kind, row.state]), [["confirmation", "discharged"]], "the merge's confirmation, discharged by the effect");
  assert.deepEqual(chain.startedNext.map((row) => [row.id, row.stage, row.request_trace_id]), [[next.run.id, "srs", approved.actedFor.id]]);
  // The same chain from the id itself.
  const byId = await requestTraceChain(w.store, { requestTraceId: trigger });
  assert.deepEqual(byId.decisions.map((row) => row.id), chain.decisions.map((row) => row.id));
  assert.deepEqual(byId.effects.map((row) => row.id), chain.effects.map((row) => row.id));
  // And the next step's chain names the approval that started it.
  const after = await requestTraceChain(w.store, { requestTraceId: approved.actedFor.id });
  assert.deepEqual(after.startedBy, { kind: "decision", actedFor: approved.actedFor.id });
  assert.equal(after.startedByDecision.id, approved.actedFor.id);
  assert.deepEqual(after.runs.map((row) => row.id), [next.run.id]);

  // As the run story shows it, oldest first.
  const sources = chainEntries(chain).map((entry) => entry.source);
  assert.equal(sources[0], "start");
  for (const source of ["run", "gate", "decision", "effect", "obligation", "next"]) assert.ok(sources.includes(source), source);
  const text = renderChain(chain);
  assert.match(text, /started by a Slack message or press in C1 at 1797000000\.000100/);
  assert.match(text, /\[decision\] phase\.approve allowed/);
  assert.match(text, /\[effect\] merged pull request #41 confirmed/);
  assert.match(text, /\[effect\] gate\.card\.updated confirmed/);
  // The project's run story shows the decision and its effect with the id, to start from.
  const story = renderStory({ project: PROJECT, entries: storyOf(await w.store.runStoryRows({ projectKey: PROJECT })), findings: [] });
  assert.match(story, new RegExp(`\\[decision/tor\\] phase\\.approve allowed — acted-for=${approved.actedFor.id} request-trace=${trigger}`));
  assert.match(story, /\[effect\/tor\] merged pull request #41 confirmed/);
});

test("a revision stays in the work's chain; a card with no work behind it takes the id of the request that decided it", async () => {
  const w = await world();
  const trigger = slackRequestTrace({ teamId: "T0CFZ4ZT20Z", channelId: "C1", ts: "1797000000.000200" });
  await startRun({ store: w.store, settings, projectKey: PROJECT, stage: "tor", threadTs: "1.0", channelId: "C1", requestTraceId: trigger });
  const { card, decide } = await withCard(w, { stage: "tor", pr: 42 });
  const results = [];
  const capture = async (input) => {
    const out = await decide(input);
    results.push(out.result);
    return out;
  };
  await postDecision(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, cardId: card.id, body: { action: "revise", idempotencyKey: "w33-revise-1", reason: "Shorter, please: the scope is half a page." }, decide: capture });
  assert.equal(results[0].status, "revise");
  assert.equal(results[0].requestTraceId, trigger, "the revised run is handed the work's id (lib/revision-delivery.mjs)");

  // A delegate agent's API call on a card whose work is not known (no run of the step).
  const d = await delegate(w);
  const other = await withCard(w, { stage: "architecture", pr: 43 });
  assert.equal(other.card.request_trace_id, null);
  const agentResults = [];
  const out = await postAgentDecision(w.store, d.agent, {
    projectKey: PROJECT, cardId: other.card.id, key: d.key, requestTraceId: "agent-api:call-7",
    body: { action: "revise", idempotencyKey: "w33-agent-revise", reason: REASON },
    decide: async (input) => {
      const result = await other.decide(input);
      agentResults.push(result.result);
      return result;
    },
  });
  assert.equal(out.answer.status, 200, JSON.stringify(out.answer.body));
  assert.equal(agentResults[0].actedFor.requestTraceId, "agent-api:call-7");
  const chain = await requestTraceChain(w.store, { decision: agentResults[0].actedFor.id });
  assert.deepEqual(chain.startedBy, { kind: "agent-api", request: "call-7" });
  assert.equal(chain.decisions.length, 1);
  assert.equal(chain.decisions[0].agent_id, d.agent.id);
});

test("a record with nothing before it carries its own id, and an effect its decision's", async () => {
  const w = await world();
  const row = await recordActedFor(w.store, {
    action: "run.check", orgId: w.client.id, projectId: w.project.id, projectKey: PROJECT, subject: { project: PROJECT, step: "architecture" },
    actor: { kind: "person", userId: w.anak.id }, channel: "web", forWhom: w.anak.id, authority: { kind: "own_right" }, execution: { by: "karant.ai", effect: "checked" }, outcome: "allowed",
  });
  assert.equal(row.request_trace_id, row.id);
  // Postgres holds every new row to it, whoever writes.
  await assert.rejects(w.db.query(
    `insert into acted_for_records (kind, action, org_id, actor_kind, actor_user_id, channel, for_user_id, authority, outcome)
     values ('decision', 'run.check', $1, 'person', $2, 'web', $2, 'own_right', 'allowed')`,
    [w.client.id, w.anak.id],
  ), /acted_for_records_request_traced/);
});

// --- history -------------------------------------------------------------------

test("records written before migration 046 have no id, stay valid and append-only, and their chain still reads", async () => {
  const db = await emptyDatabase();
  await db.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())", []);
  const at = MIGRATIONS.findIndex((entry) => entry.id === "046-correlation-ids");
  assert.ok(at > 0);
  for (const migration of MIGRATIONS.slice(0, at)) {
    for (const statement of migration.statements) await db.query(statement, []);
    await db.query("insert into schema_migrations (id) values ($1)", [migration.id]);
  }
  const store = platformStore(db);
  const org = await store.createOrganization({ key: "acme", name: "Acme", type: "client" });
  const project = await store.createProject({ orgId: org.id, key: "shop", workflowDefinition: "prototype", repository: "a/shop" });
  const user = await store.createUser({ displayName: "Approver" });
  const insert = async (values) => (await db.query(
    `insert into acted_for_records (kind, follows, action, org_id, project_id, project_key, subject, actor_kind, actor_user_id, channel, for_user_id, authority, execution, outcome, effect_state)
     values ($1, $2, 'phase.request_revision', $3, $4, 'shop', '{"step":"srs"}'::jsonb, 'person', $5, 'slack', $5, 'own_right', $6::jsonb, 'allowed', $7) returning id`,
    [values.kind, values.follows ?? null, org.id, project.id, user.id, JSON.stringify(values.execution ?? {}), values.effectState ?? null],
  )).rows[0].id;
  const decision = await insert({ kind: "decision", execution: { effect: "revise" } });
  const effect = await insert({ kind: "effect", follows: decision, execution: { effect: "decision written" }, effectState: "confirmed" });
  // W1-5 gave the revision's run the decision's record id.
  // Written as the code of that time wrote it: the column was correlation_id.
  const revised = (await db.query("insert into step_runs (project_key, stage, agent, kind, key_hash, project_id) values ('shop', 'srs', 'specification', 'revision', 'k', $1) returning id", [project.id])).rows[0];
  await db.query(syncRunSql("step_runs", { requestTraceColumn: "correlation_id" }), [revised.id, null, decision]);
  await db.query("insert into gate_cards (project_key, stage, pr, head_sha, channel_id, thread_ts, message_ts) values ('shop', 'srs', 9, 'abc', 'C1', '1.0', '9.0')", []);

  assert.deepEqual(await ensureSchema(db), MIGRATIONS.slice(at).map((entry) => entry.id));
  const rows = (await db.query("select id, request_trace_id from acted_for_records order by seq", [])).rows;
  assert.deepEqual(rows.map((row) => row.request_trace_id), [null, null], "history keeps a null id");
  assert.equal((await db.query("select request_trace_id, run_id from gate_cards", [])).rows[0].request_trace_id, null);
  // Still append-only.
  await assert.rejects(db.query("update acted_for_records set request_trace_id = 'x' where id = $1", [decision]), /append-only: UPDATE/);
  // Read as they are.
  const view = actedForView((await db.query("select * from acted_for_records where id = $1", [decision])).rows[0]);
  assert.equal(view.requestTraceId, null);
  const chain = await requestTraceChain(store, { decision });
  assert.equal(chain.requestTraceId, null);
  assert.deepEqual(chain.decisions.map((row) => row.id), [decision]);
  assert.deepEqual(chain.effects.map((row) => row.id), [effect]);
  assert.deepEqual(chain.runs.map((row) => row.id), [revised.id], "the run the decision started, by its record id");
  assert.match(renderChain(chain), /no request trace id \(written before W3-3\)/);
  // A new effect that follows a history decision gets that decision's id: none, so its own.
  const later = await store.addActedFor({ kind: "effect", follows: decision, action: "phase.request_revision", orgId: org.id, subject: {}, actorKind: "person", actorUserId: user.id, channel: "slack", forUserId: user.id, authority: "own_right", execution: {}, outcome: "allowed", effectState: "confirmed" });
  assert.equal(later.request_trace_id, later.id);
  // Running the rename again changes nothing.
  for (const statement of MIGRATIONS.find((entry) => entry.id === "048-request-trace-ids").statements) await db.query(statement, []);
  assert.deepEqual(await ensureSchema(db), []);
});

// --- the names (owner, 20 Dec 2026, CD-056) ---------------------------------------

test("migration 048 renames the correlation id to the request trace id and Eve's trace to the Eve trace id, keeping every value", async () => {
  const migration = MIGRATIONS.find((entry) => entry.id === "048-request-trace-ids");
  assert.ok(migration, "migration 048 exists");
  const sql = migration.statements.join("\n");
  for (const table of REQUEST_TRACE_COLUMNS) {
    assert.match(sql, new RegExp(`alter table ${table} rename column correlation_id to request_trace_id`));
    assert.match(sql, new RegExp(`alter index if exists ${table}_by_correlation rename to ${table}_by_request_trace`));
  }
  assert.match(sql, /alter table run_events rename column trace_id to eve_trace_id/);
  assert.match(sql, /alter table run_events rename column span_id to eve_span_id/);
  assert.match(sql, /rename constraint acted_for_records_correlated to acted_for_records_request_traced/);
  assert.match(sql, /create or replace function runs_identity_kept\(\)[\s\S]*old\.request_trace_id/);

  // On a database with rows written under the old names.
  const db = await emptyDatabase();
  await db.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())", []);
  const at = MIGRATIONS.indexOf(migration);
  for (const earlier of MIGRATIONS.slice(0, at)) {
    for (const statement of earlier.statements) await db.query(statement, []);
    await db.query("insert into schema_migrations (id) values ($1)", [earlier.id]);
  }
  const run = (await db.query("insert into runs (kind, status, correlation_id) values ('step', 'running', 'slack:T1:C1:1.0') returning id", [])).rows[0];
  await db.query("insert into run_events (name, run_id, correlation_id, trace_id, span_id) values ('step.started', $1, 'slack:T1:C1:1.0', 'eve-trace-1', 'eve-span-1')", [run.id]);

  assert.deepEqual(await ensureSchema(db), MIGRATIONS.slice(at).map((entry) => entry.id), "048 and every later migration");
  const columns = async (table) => (await db.query("select column_name from information_schema.columns where table_schema = current_schema() and table_name = $1", [table])).rows.map((row) => row.column_name);
  for (const table of REQUEST_TRACE_COLUMNS) {
    const names = await columns(table);
    assert.ok(names.includes("request_trace_id"), `${table} has request_trace_id`);
    assert.ok(!names.includes("correlation_id"), `${table} has no correlation_id`);
  }
  const events = await columns("run_events");
  assert.ok(events.includes("eve_trace_id") && events.includes("eve_span_id"));
  assert.ok(!events.includes("trace_id") && !events.includes("span_id"));
  const indexes = (await db.query("select indexname from pg_indexes where schemaname = current_schema()", [])).rows.map((row) => row.indexname);
  for (const table of REQUEST_TRACE_COLUMNS) assert.ok(indexes.includes(`${table}_by_request_trace`), `${table}_by_request_trace`);
  assert.deepEqual(indexes.filter((name) => name.includes("correlation")), []);
  const constraint = (await db.query("select conname, convalidated from pg_constraint where conname like 'acted_for_records_%trace%' or conname like '%correlat%'", [])).rows;
  assert.deepEqual(constraint, [{ conname: "acted_for_records_request_traced", convalidated: false }], "renamed, still NOT VALID");
  const bodies = (await db.query("select proname from pg_proc where prosrc like '%correlation%'", [])).rows;
  assert.deepEqual(bodies, [], "no function names the old column");

  // Every value is kept, under its new name.
  assert.equal((await db.query("select request_trace_id from runs where id = $1", [run.id])).rows[0].request_trace_id, "slack:T1:C1:1.0");
  assert.deepEqual((await db.query("select request_trace_id, eve_trace_id, eve_span_id from run_events", [])).rows[0], { request_trace_id: "slack:T1:C1:1.0", eve_trace_id: "eve-trace-1", eve_span_id: "eve-span-1" });
  // A run's request trace id is still written once.
  await assert.rejects(db.query("update runs set request_trace_id = 'web:other' where id = $1", [run.id]), /identity is written once/);
  // The live writers use the new names: a run event with Eve's trace.
  const store = platformStore(db);
  await store.recordRunEvent({ name: "session.started", sessionId: "s1", eveTraceId: "eve-trace-2", eveSpanId: "eve-span-2", runId: run.id });
  assert.deepEqual((await db.query("select request_trace_id, eve_trace_id, eve_span_id from run_events where name = 'session.started'", [])).rows[0], { request_trace_id: "slack:T1:C1:1.0", eve_trace_id: "eve-trace-2", eve_span_id: "eve-span-2" });
  // Running it again changes nothing.
  for (const statement of migration.statements) await db.query(statement, []);
  assert.ok((await columns("runs")).includes("request_trace_id"));
});

test("migration 041 still writes the old column name, and the live run writer the new one", () => {
  assert.match(syncRunSql("step_runs", { live: false, requestTraceColumn: "correlation_id" }), /parent_run_id, correlation_id, legacy_table/);
  assert.match(syncRunSql("step_runs"), /parent_run_id, request_trace_id, legacy_table/);
  assert.match(syncRunSql("step_runs"), /select r\.request_trace_id from runs/);
  assert.throws(() => syncRunSql("step_runs", { requestTraceColumn: "x; drop table runs" }), /no column/);
  const backfill = MIGRATIONS.find((entry) => entry.id === "041-run-record").statements.filter((statement) => statement.startsWith("insert into runs"));
  assert.equal(backfill.length, 2);
  for (const statement of backfill) assert.match(statement, /parent_run_id, correlation_id, legacy_table/);
});

test("an acted-for record's view gives requestTraceId, and correlationId as its deprecated alias", () => {
  const view = actedForView({ id: "r1", seq: "3", kind: "decision", action: "phase.approve", actor_kind: "person", actor_user_id: "u1", channel: "web", for_user_id: "u1", authority: "own_right", outcome: "allowed", subject: "{}", execution: "{}", request_trace_id: "web:req-1", created_at: "2026-12-20T00:00:00Z" });
  assert.equal(view.requestTraceId, "web:req-1");
  assert.equal(view.correlationId, "web:req-1");
  const old = actedForView({ id: "r0", seq: "1", kind: "decision", action: "phase.approve", actor_kind: "person", actor_user_id: "u1", channel: "web", for_user_id: "u1", authority: "own_right", outcome: "allowed", subject: {}, execution: {}, request_trace_id: null });
  assert.equal(old.requestTraceId, null);
  assert.equal(old.correlationId, null);
});
