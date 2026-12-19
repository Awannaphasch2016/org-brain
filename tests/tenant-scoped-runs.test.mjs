// W1-2, tenant-scoped subjects: a project key is unique within one
// organisation only, so every run-time row also names its project's row
// (project_id). Old rows are filled in where the key is unambiguous; every
// writer sets it for new rows; reads for an organisation never show another
// organisation's rows with the same key; a key that cannot be told apart is
// refused, never guessed.
import assert from "node:assert/strict";
import test from "node:test";
import { ensureSchema, MIGRATIONS, RUN_RECORD_TABLES } from "../lib/platform-schema.mjs";
import { AmbiguousProjectKeyError, platformStore } from "../lib/platform-store.mjs";
import { recordRun } from "../lib/run-log.mjs";
import { emptyDatabase, platformFixture } from "./platform-harness.mjs";

const MIGRATION = "036-run-records-name-their-project";
const count = async (db, sql, params = []) => Number((await db.query(sql, params)).rows[0].n);

// One row of a run-time table naming a project by key alone, as the tables
// were before the migration.
let serial = 0;
async function legacyRow(db, table, key) {
  serial += 1;
  const n = String(serial);
  const sql = {
    design_runs: ["insert into design_runs (project_key, kind, key_hash) values ($1, 'first', 'h')", [key]],
    gate_cards: ["insert into gate_cards (project_key, stage, pr, head_sha, channel_id, thread_ts, message_ts) values ($1, 'tor', 1, 'sha', 'C1', '1.0', $2)", [key, n]],
    model_test_events: ["insert into model_test_events (experiment, workflow, project_key, kind) values ('e', 'w', $1, 'call')", [key]],
    agent_sessions: ["insert into agent_sessions (project_key, agent, session_id) values ($1, 'tor', $2)", [key, `s-${n}`]],
    run_messages: ["insert into run_messages (project_key, kind) values ($1, 'event')", [key]],
    model_calls: ["insert into model_calls (project_key) values ($1)", [key]],
    step_runs: ["insert into step_runs (project_key, stage, agent, kind, key_hash) values ($1, 'tor', 'tor', 'first', 'h')", [key]],
    step_questions: ["insert into step_questions (run_id, project_key, stage, position, question) select id, $1, 'tor', $2::integer, 'q' from step_runs order by started_at limit 1", [key, n]],
    run_events: ["insert into run_events (project_key) values ($1)", [key]],
  }[table];
  await db.query(...sql);
}

test("the migration fills in each run-time row's project where its key names exactly one project, and leaves the rest empty", async () => {
  const db = await emptyDatabase();
  // The schema as it was before W1-2.
  await db.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())", []);
  // Later migrations build on this one (W1-5's runs reads project_id), so
  // they run after it, as they did in production.
  const at = MIGRATIONS.findIndex((entry) => entry.id === MIGRATION);
  const later = MIGRATIONS.slice(at).map((entry) => entry.id);
  for (const migration of MIGRATIONS.slice(0, at)) {
    for (const statement of migration.statements) await db.query(statement, []);
    await db.query("insert into schema_migrations (id) values ($1)", [migration.id]);
  }
  const store = platformStore(db);
  const first = await store.createOrganization({ key: "first-org", name: "First", type: "client" });
  const second = await store.createOrganization({ key: "second-org", name: "Second", type: "client" });
  const solo = await store.createProject({ orgId: first.id, key: "solo", workflowDefinition: "prototype", repository: "a/solo" });
  await store.createProject({ orgId: first.id, key: "twin", workflowDefinition: "prototype", repository: "a/twin" });
  await store.createProject({ orgId: second.id, key: "twin", workflowDefinition: "prototype", repository: "b/twin" });
  for (const table of RUN_RECORD_TABLES) for (const key of ["solo", "twin", "gone"]) await legacyRow(db, table, key);

  assert.deepEqual(await ensureSchema(db), later);
  assert.deepEqual(await ensureSchema(db), []);
  for (const table of RUN_RECORD_TABLES) {
    const rows = (await db.query(`select project_key, project_id from ${table} order by project_key`, [])).rows;
    assert.deepEqual(rows.map((row) => [row.project_key, row.project_id]), [["gone", null], ["solo", solo.id], ["twin", null]], table);
  }
  // Running its statements again changes nothing.
  for (const statement of MIGRATIONS.find((entry) => entry.id === MIGRATION).statements) await db.query(statement, []);
  assert.equal(await count(db, "select count(*) as n from run_messages where project_id is not null"), 1);
});

test("every writer of a run-time table names the project's row", async () => {
  const { db, store, client } = await platformFixture();
  const key = "task-tracker-lite-3";
  const project = await store.projectByKey(client.id, key);
  await store.recordAgentSession({ projectKey: key, agent: "tor", sessionId: "session-1" });
  await store.addRunMessage({ projectKey: key, kind: "event", body: "started", orgId: client.id });
  await store.addWebMessage({ projectKey: key, ts: "1.000001", threadTs: "1.000001", kind: "reply", body: "hello" });
  await store.recordGateCard({ projectKey: key, stage: "tor", pr: 1, headSha: "abc", channelId: "C0CG6SG8PNW", threadTs: "1.0", messageTs: "1.1" });
  await store.createDesignRun({ projectKey: key, kind: "first", keyHash: "h", channelId: "C0CG6SG8PNW", workspaceId: "T0CFZ4ZT20Z" });
  const run = await store.createStepRun({ projectKey: key, stage: "tor", agent: "tor", kind: "first", keyHash: "h" });
  await store.recordStepSignal(run.id, { kind: "alive" });
  await store.moveStepRun(run.id, { from: ["started"], to: "inputs-read" });
  await store.addStepQuestions(run.id, { projectKey: key, stage: "tor", questions: [{ question: "Which?" }] });
  await store.recordModelTestEvent({ experiment: "e", workflow: "w", projectKey: key, kind: "call" });
  await store.recordModelCall({ agent: "tor", projectKey: key, organization: "" });
  // A subagent's call takes its parent's project, and its row with it.
  await store.recordModelCall({ agent: "writer", parentAgent: "tor" });
  await store.recordRunEvent({ name: "explicit", projectKey: key });
  // A run event without a project takes its session's.
  await store.recordRunEvent({ name: "from-session", sessionId: "session-1" });
  await store.renameWebThread({ from: "setup-key", to: key, orgId: client.id });

  for (const table of RUN_RECORD_TABLES) {
    const rows = (await db.query(`select project_id from ${table}`, [])).rows;
    assert.ok(rows.length > 0, `${table}: nothing was written`);
    assert.deepEqual([...new Set(rows.map((row) => row.project_id))], [project.id], table);
  }
});

test("two organisations with the same project key never see each other's cards or run messages", async () => {
  const { db, store, internal, client } = await platformFixture();
  const key = "task-tracker-lite";
  const ours = await store.createProject({ orgId: internal.id, key, workflowDefinition: "prototype", repository: "internal/task-tracker-lite" });
  const theirs = await store.projectByKey(client.id, key);
  await store.addRunMessage({ projectKey: key, kind: "question", body: "internal question", orgId: internal.id });
  await store.addRunMessage({ projectKey: key, kind: "question", body: "client question", orgId: client.id });
  await store.recordGateCard({ projectKey: key, stage: "tor", pr: 1, headSha: "a", channelId: "web:x", threadTs: "1.0", messageTs: "1.1", orgId: internal.id });
  // The client's card is told apart by the Slack channel it was posted in.
  await store.recordGateCard({ projectKey: key, stage: "tor", pr: 2, headSha: "b", channelId: "C0CG6SG8PNW", threadTs: "2.0", messageTs: "2.1" });
  await store.recordAgentSession({ projectKey: key, agent: "tor", sessionId: "internal-session", orgId: internal.id });

  const cardsOf = async (orgId) => (await store.openCardsOf([key], { orgId })).map((card) => Number(card.pr));
  assert.deepEqual(await cardsOf(internal.id), [1]);
  assert.deepEqual(await cardsOf(client.id), [2]);
  assert.deepEqual((await store.gateCardsOf(key, { orgId: client.id })).map((card) => Number(card.pr)), [2]);
  const bodiesOf = async (orgId) => (await store.runMessages(key, { orgId })).map((row) => row.body);
  assert.deepEqual(await bodiesOf(internal.id), ["internal question"]);
  assert.deepEqual(await bodiesOf(client.id), ["client question"]);
  assert.deepEqual((await store.recentRunMessages([key], { orgId: client.id })).map((row) => row.body), ["client question"]);
  assert.equal((await store.latestRunMessageOfKind(key, "question", { orgId: internal.id })).body, "internal question");
  assert.equal((await store.lastActivityOf([key], { orgId: client.id })).length, 1);
  assert.equal(await store.latestAgentSession(key, { orgId: client.id }), null);
  assert.equal((await store.latestAgentSession(key, { orgId: internal.id })).session_id, "internal-session");
  // A card that names its project belongs to that project's organisation alone.
  const [internalCard] = await store.openCardsOf([key], { orgId: internal.id });
  assert.deepEqual((await store.gateCardOrganizations(internalCard.id)).map(String), [String(ours.org_id)]);
  // A row from before W1-2 (no project_id) of a shared key is shown to neither.
  await db.query("insert into run_messages (project_key, kind, body) values ($1, 'event', 'legacy')", [key]);
  assert.ok(!(await bodiesOf(internal.id)).includes("legacy"));
  assert.ok(!(await bodiesOf(client.id)).includes("legacy"));
  // Without an organisation the reads are as before.
  assert.equal((await store.runMessages(key)).length, 3);
  assert.notEqual(ours.id, theirs.id);
});

test("a key two organisations use is refused, not guessed, when the writer cannot say which", async () => {
  const { db, store, internal } = await platformFixture();
  const key = "task-tracker-lite";
  await store.createProject({ orgId: internal.id, key, workflowDefinition: "prototype", repository: "internal/task-tracker-lite" });
  const before = await count(db, "select count(*) as n from run_messages");
  await assert.rejects(store.addRunMessage({ projectKey: key, kind: "event", body: "whose?" }), AmbiguousProjectKeyError);
  await assert.rejects(store.recordGateCard({ projectKey: key, stage: "tor", pr: 1, headSha: "a", channelId: "C0NOBODY", threadTs: "1.0", messageTs: "1.1" }), AmbiguousProjectKeyError);
  await assert.rejects(store.createStepRun({ projectKey: key, stage: "tor", agent: "tor", kind: "first", keyHash: "h" }), AmbiguousProjectKeyError);
  await assert.rejects(store.recordRunEvent({ name: "whose", projectKey: key }), AmbiguousProjectKeyError);
  // The run log reports it as not recorded.
  assert.equal(await recordRun({ kind: "event", projectKey: key, body: "whose?" }, { store }), false);
  assert.equal(await count(db, "select count(*) as n from run_messages"), before);
  assert.equal(await count(db, "select count(*) as n from gate_cards"), 0);
  // A key no project has yet (a setup's thread) is kept without a project.
  await store.addRunMessage({ projectKey: "not-made-yet", kind: "event", body: "setup" });
  assert.equal((await db.query("select project_id from run_messages where project_key = 'not-made-yet'", [])).rows[0].project_id, null);
  // An organisation that has no project with the key never gets another's.
  const elsewhere = await store.createOrganization({ key: "third-org", name: "Third", type: "client" });
  assert.equal(await store.projectIdFor({ key: "task-tracker-lite-3", orgId: elsewhere.id }), null);
});

test("starting a step again replaces only the runs of the same organisation's project", async () => {
  const { store, internal, client } = await platformFixture();
  const key = "task-tracker-lite";
  await store.createProject({ orgId: internal.id, key, workflowDefinition: "prototype", repository: "internal/task-tracker-lite" });
  const theirs = await store.createStepRun({ projectKey: key, stage: "tor", agent: "tor", kind: "first", keyHash: "h", orgId: client.id });
  const older = await store.createStepRun({ projectKey: key, stage: "tor", agent: "tor", kind: "first", keyHash: "h", orgId: internal.id });
  const newer = await store.createStepRun({ projectKey: key, stage: "tor", agent: "tor", kind: "first", keyHash: "h", orgId: internal.id });
  assert.deepEqual((await store.replaceStepRuns({ projectKey: key, stage: "tor", keep: newer.id })).map((run) => run.id), [older.id]);
  assert.equal((await store.stepRun(theirs.id)).status, "started");
});
