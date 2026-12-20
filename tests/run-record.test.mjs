// W1-5, the run record with a typed outcome: one runs table for step runs
// and design runs, with why each stopped in one closed set, its parent run
// and the request trace id of what started it. step_runs and design_runs are
// still written (dual-write); their rows are copied into runs once.
import assert from "node:assert/strict";
import test from "node:test";
import { ensureSchema, MIGRATIONS } from "../lib/platform-schema.mjs";
import { platformStore } from "../lib/platform-store.mjs";
import { RUN_END_VOCABULARIES, isRunning, stopReasonOf, stopReasonSql, verdictOf } from "../lib/run-outcome.mjs";
import { diagnose, renderStory, storyOf } from "../lib/run-story.mjs";
import { reviseStepRun, restartStepRun, startStepRun } from "../lib/step-runs.mjs";
import { UNKNOWN, valuesOf } from "../lib/vocabulary.mjs";
import { emptyDatabase, platformFixture } from "./platform-harness.mjs";

const MIGRATION = "041-run-record";
const count = async (db, sql, params = []) => Number((await db.query(sql, params)).rows[0].n);
const settings = { task: "trig_0step", token: "start-key", base: "https://karant.example" };
const fixedRandom = (size) => Buffer.alloc(size, 9);
const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({ claude_code_session_url: "https://claude.ai/code/session_1" }) });
const known = (name) => valuesOf(name).filter((value) => value !== UNKNOWN);

// --- the mapping -------------------------------------------------------------------

test("all six end vocabularies are mapped, each word to the closed stop reasons", () => {
  assert.deepEqual(Object.keys(RUN_END_VOCABULARIES).sort(), ["designRun", "gradeRefineLoop", "intelligentUnit", "phaseToolResult", "runCrewMember", "stepRun"]);
  const reasons = valuesOf("stopReason");
  for (const [name, entry] of Object.entries(RUN_END_VOCABULARIES)) {
    for (const word of [...entry.running, ...Object.keys(entry.ends)]) {
      const reason = stopReasonOf(name, word);
      assert.ok(reason === null || reasons.includes(reason), `${name} ${word}`);
      assert.notEqual(reason, UNKNOWN, `${name} ${word} is a known word, so it is mapped`);
    }
  }
});

test("every status a step run or a design run can have is mapped: running, or stopped with a reason", () => {
  for (const [vocabulary, set] of [["stepRun", "stepRunStatus"], ["designRun", "designRunStatus"]]) {
    for (const word of known(set)) {
      const entry = RUN_END_VOCABULARIES[vocabulary];
      assert.ok(entry.running.includes(word) || Object.hasOwn(entry.ends, word), `${vocabulary} does not map ${word}`);
    }
  }
});

test("the words the loops write today are the ones mapped", () => {
  assert.deepEqual(Object.keys(RUN_END_VOCABULARIES.intelligentUnit.ends).sort(), ["accepted", "escalated", "failed"]);
  assert.deepEqual(Object.keys(RUN_END_VOCABULARIES.gradeRefineLoop.ends).sort(), ["below-threshold", "failed", "passed"]);
  assert.deepEqual(Object.keys(RUN_END_VOCABULARIES.runCrewMember.ends).sort(), ["done", "failed"]);
});

test("a word nobody mapped stops as unknown, never as a success, and running has no stop reason", () => {
  for (const name of Object.keys(RUN_END_VOCABULARIES)) assert.equal(stopReasonOf(name, "finished-ish"), UNKNOWN);
  assert.equal(stopReasonOf("stepRun", "started"), null);
  assert.equal(isRunning("stepRun", "inputs-read"), true);
  assert.equal(stopReasonOf("stepRun", "questions"), "needs_answer");
  assert.equal(stopReasonOf("stepRun", "replaced"), "outdated");
  // A run that reported waits for a person's decision: it did not verify itself.
  assert.equal(stopReasonOf("stepRun", "reported"), "needs_decision");
  assert.equal(stopReasonOf("designRun", "reported"), "needs_decision");
  for (const name of ["stepRun", "designRun", "runCrewMember"]) assert.ok(!Object.values(RUN_END_VOCABULARIES[name].ends).includes("verified"), name);
  // A verdict only where a judge other than the run gave one.
  assert.equal(verdictOf("intelligentUnit", "accepted"), "pass");
  assert.equal(verdictOf("stepRun", "reported"), null);
  assert.equal(verdictOf("gradeRefineLoop", "failed"), "cannot_judge");
});

test("the SQL the database uses gives the same stop reason as the table", async () => {
  const db = await emptyDatabase();
  for (const name of ["stepRun", "designRun"]) {
    const entry = RUN_END_VOCABULARIES[name];
    for (const word of [...entry.running, ...Object.keys(entry.ends), "never-heard-of"]) {
      const { rows } = await db.query(`select ${stopReasonSql(name, "$1::text")} as reason`, [word]);
      assert.equal(rows[0].reason, stopReasonOf(name, word), `${name} ${word}`);
    }
  }
});

// --- the migration ---------------------------------------------------------------

async function beforeRunRecord() {
  const db = await emptyDatabase();
  await db.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())", []);
  const at = MIGRATIONS.findIndex((entry) => entry.id === MIGRATION);
  for (const migration of MIGRATIONS.slice(0, at)) {
    for (const statement of migration.statements) await db.query(statement, []);
    await db.query("insert into schema_migrations (id) values ($1)", [migration.id]);
  }
  return { db, later: MIGRATIONS.slice(at).map((entry) => entry.id) };
}

test("the migration copies every step run and design run into runs once, with no lost rows and no duplicates", async () => {
  const { db, later } = await beforeRunRecord();
  const store = platformStore(db);
  const org = await store.createOrganization({ key: "acme", name: "Acme", type: "client" });
  const project = await store.createProject({ orgId: org.id, key: "shop", workflowDefinition: "prototype", repository: "a/shop" });
  const step = async (status, kind, minute, key = "shop") => (await db.query(
    `insert into step_runs (project_key, stage, agent, kind, key_hash, status, started_at, reported_at, project_id)
     values ($1, 'srs', 'specification', $2, 'h', $3, $4::timestamptz, case when $3 in ('questions', 'reported', 'handed-over') then $4::timestamptz + interval '5 minutes' end,
             (select id from projects where key = $1)) returning id`,
    [key, kind, status, new Date(Date.UTC(2026, 11, 1, 10, minute)).toISOString()],
  )).rows[0].id;
  // over-budget comes with migration 042 (W2-3), after this one.
  const before041 = (status) => status !== "over-budget";
  const statuses = known("stepRunStatus").filter(before041);
  const stepIds = [];
  for (const [index, status] of statuses.entries()) stepIds.push(await step(status, index === 0 ? "first" : "revision", index));
  await step("reported", "first", 30, "gone");
  for (const status of known("designRunStatus").filter(before041)) {
    await db.query("insert into design_runs (project_key, kind, key_hash, status, project_id) values ('shop', 'first', 'h', $1, $2)", [status, project.id]);
  }
  await db.query("insert into run_events (project_key, step_run_id) values ('shop', $1)", [stepIds[2]]);
  await db.query("insert into model_calls (project_key, step_run_id) values ('shop', $1)", [stepIds[3]]);
  await db.query("insert into model_calls (project_key) values ('shop')");

  const before = { step: await count(db, "select count(*) as n from step_runs"), design: await count(db, "select count(*) as n from design_runs") };
  // Up to migration 048, which renamed the column 041 wrote (correlation_id,
  // now request_trace_id): 041's statements are run again below, before it.
  const renamed = later.indexOf("048-request-trace-ids");
  assert.ok(renamed > 0);
  for (const id of later.slice(0, renamed)) {
    for (const statement of MIGRATIONS.find((entry) => entry.id === id).statements) await db.query(statement, []);
    await db.query("insert into schema_migrations (id) values ($1)", [id]);
  }
  const total = before.step + before.design;
  assert.equal(await count(db, "select count(*) as n from runs"), total);
  assert.equal(await count(db, "select count(*) as n from runs where kind = 'step' and legacy_table = 'step_runs'"), before.step);
  assert.equal(await count(db, "select count(*) as n from runs where kind = 'design' and legacy_table = 'design_runs'"), before.design);
  // Every legacy row has its run, with the same id.
  assert.equal(await count(db, "select count(*) as n from step_runs s where not exists (select 1 from runs r where r.id = s.id and r.legacy_id = s.id)"), 0);
  assert.equal(await count(db, "select count(*) as n from design_runs d where not exists (select 1 from runs r where r.id = d.id and r.legacy_id = d.id)"), 0);

  // Running the migration's statements again adds nothing.
  for (const statement of MIGRATIONS.find((entry) => entry.id === MIGRATION).statements) await db.query(statement, []);
  assert.equal(await count(db, "select count(*) as n from runs"), total);
  assert.deepEqual(await ensureSchema(db), later.slice(renamed));
  assert.deepEqual(await ensureSchema(db), []);

  // Each status became its stop reason; running runs have none.
  const runs = (await db.query("select * from runs where kind = 'step' and project_key = 'shop' order by started_at", [])).rows;
  for (const run of runs) {
    assert.equal(run.stop_reason, stopReasonOf("stepRun", run.legacy_status), run.legacy_status);
    assert.equal(run.status, isRunning("stepRun", run.legacy_status) ? "running" : "stopped");
    assert.equal(run.org_id, org.id);
    // No end time is invented: only a report time is one.
    if (!["questions", "reported", "handed-over"].includes(run.legacy_status)) assert.equal(run.ended_at, null);
    assert.equal(run.budget_usd, null);
    assert.equal(run.request_trace_id, null);
  }
  // A revision's parent is the run of the step that started just before it.
  assert.equal(runs[0].parent_run_id, null);
  for (let index = 1; index < runs.length; index += 1) assert.equal(runs[index].parent_run_id, runs[index - 1].id);
  // A run whose project is not known gets no guessed parent.
  assert.equal((await db.query("select parent_run_id, project_id from runs where project_key = 'gone'", [])).rows[0].parent_run_id, null);
  // run_events and model_calls name the run where their step run is known.
  assert.equal(await count(db, "select count(*) as n from run_events where run_id = $1", [stepIds[2]]), 1);
  assert.equal(await count(db, "select count(*) as n from model_calls where run_id = $1", [stepIds[3]]), 1);
  assert.equal(await count(db, "select count(*) as n from model_calls where run_id is null"), 1);
});

test("a run's identity is written once: runs refuses a delete and a changed request trace id", async () => {
  const { store, db } = await platformFixture();
  const run = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k", requestTraceId: "acted-for:1" });
  await assert.rejects(db.query("delete from runs where id = $1", [run.id]), /runs keeps every run/);
  await assert.rejects(db.query("update runs set request_trace_id = 'other' where id = $1", [run.id]), /identity is written once/);
  await assert.rejects(db.query("update runs set status = 'stopped', stop_reason = null where id = $1", [run.id]));
  await assert.rejects(db.query("update runs set budget_usd = -1 where id = $1", [run.id]));
});

// --- the writers (dual-write) ----------------------------------------------------

test("every write to step_runs also writes its run in runs, status and stop reason following it", async () => {
  const { store, db } = await platformFixture();
  const runOf = async (id) => (await db.query("select * from runs where id = $1", [id])).rows[0];
  const run = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k" });
  let row = await runOf(run.id);
  assert.equal(row.kind, "step");
  assert.equal(row.status, "running");
  assert.equal(row.stop_reason, null);
  assert.equal(row.legacy_table, "step_runs");
  assert.equal(row.ended_at, null);

  await store.moveStepRun(run.id, { from: ["started"], to: "inputs-read" });
  await store.moveStepRun(run.id, { from: ["inputs-read"], to: "disconnected" });
  row = await runOf(run.id);
  assert.deepEqual([row.status, row.stop_reason], ["stopped", "interrupted"]);
  assert.ok(row.ended_at);
  // A disconnected run that comes back is running again.
  await store.moveStepRun(run.id, { from: ["disconnected"], to: "inputs-read" });
  row = await runOf(run.id);
  assert.deepEqual([row.status, row.stop_reason, row.ended_at], ["running", null, null]);
  await store.moveStepRun(run.id, { from: ["inputs-read"], to: "questions" });
  row = await runOf(run.id);
  assert.deepEqual([row.status, row.stop_reason, row.legacy_status], ["stopped", "needs_answer", "questions"]);

  // A refused move changes nothing.
  await store.moveStepRun(run.id, { from: ["started"], to: "failed" });
  assert.equal((await runOf(run.id)).stop_reason, "needs_answer");

  // A newer run replaces the open one: outdated.
  const open = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k2" });
  const newer = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k3" });
  await store.replaceStepRuns({ projectKey: "p1", stage: "srs", keep: newer.id });
  assert.equal((await runOf(open.id)).stop_reason, "outdated");
  assert.equal(await count(db, "select count(*) as n from runs"), await count(db, "select (select count(*) from step_runs) + (select count(*) from design_runs) as n"));
});

test("every write to design_runs also writes its run in runs", async () => {
  const { store, db } = await platformFixture();
  const run = await store.createDesignRun({ projectKey: "p1", kind: "first", keyHash: "k", requestTraceId: "web:req-1" });
  await store.moveDesignRun(run.id, { from: ["started"], to: "reported" });
  const row = (await db.query("select * from runs where id = $1", [run.id])).rows[0];
  assert.deepEqual([row.kind, row.stage, row.started_as, row.status, row.stop_reason, row.request_trace_id], ["design", "uiux", "first", "stopped", "needs_decision", "web:req-1"]);
  assert.ok(row.ended_at);
});

test("a revision is a new run whose parent is the run it revises, and it carries the gate decision's request trace id", async () => {
  const { store, db } = await platformFixture();
  const startRun = (input) => startStepRun({ ...input, fetchImpl, random: fixedRandom });
  const first = await startRun({ store, settings, projectKey: "p1", stage: "srs", requestTraceId: "slack:T1:C1:1.0" });
  await store.moveStepRun(first.id, { from: ["started"], to: "reported" });
  const posted = [];
  const revised = await reviseStepRun({ store, settings, decision: { projectId: "p1", stage: "srs", action: "revise", reason: "shorter" }, post: async (payload) => (posted.push(payload), { ts: "9.0" }), startRun, requestTraceId: "acted-for-record-7" });
  assert.equal(revised.status, "sent");
  assert.notEqual(revised.run.id, first.id);
  const row = (await db.query("select * from runs where id = $1", [revised.run.id])).rows[0];
  assert.deepEqual([row.started_as, row.parent_run_id, row.request_trace_id], ["revision", first.id, "acted-for-record-7"]);
  // The revised run is not changed: it keeps its own stop.
  assert.equal((await db.query("select stop_reason from runs where id = $1", [first.id])).rows[0].stop_reason, "needs_decision");

  // A restart is a new run too, and with no trigger of its own it carries its parent's request trace id.
  await store.moveStepRun(revised.run.id, { from: ["started"], to: "timed-out" });
  const again = await restartStepRun({ store, settings, runId: revised.run.id, fetchImpl, random: fixedRandom });
  const restarted = (await db.query("select * from runs where id = $1", [again.id])).rows[0];
  assert.deepEqual([restarted.parent_run_id, restarted.request_trace_id], [revised.run.id, "acted-for-record-7"]);
  // A first run with no trigger known has no request trace id: none is invented.
  const lone = await startRun({ store, settings, projectKey: "p2", stage: "srs" });
  assert.equal((await db.query("select request_trace_id, parent_run_id from runs where id = $1", [lone.id])).rows[0].request_trace_id, null);
});

test("the request trace id flows from the run to its run events and model calls", async () => {
  const { store, db } = await platformFixture();
  const run = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k", requestTraceId: "acted-for-record-9" });
  await store.recordStepSignal(run.id, { kind: "check-in" });
  await store.moveStepRun(run.id, { from: ["started"], to: "inputs-read" });
  await store.recordRunEvent({ name: "unit.stopped", outcome: "accepted", projectKey: "p1", stepRunId: run.id });
  await store.recordModelCall({ agent: "specification", projectKey: "p1", stepRunId: run.id, costUsd: 0.1 });
  const events = (await db.query("select name, run_id, request_trace_id from run_events order by id", [])).rows;
  assert.deepEqual(events.map((row) => [row.name, row.run_id, row.request_trace_id]), [
    ["step.signal", run.id, "acted-for-record-9"],
    ["step.moved", run.id, "acted-for-record-9"],
    ["unit.stopped", run.id, "acted-for-record-9"],
  ]);
  const calls = (await db.query("select run_id, request_trace_id from model_calls", [])).rows;
  assert.deepEqual(calls, [{ run_id: run.id, request_trace_id: "acted-for-record-9" }]);
  // A step run id that is not a run is not linked.
  await store.recordModelCall({ agent: "specification", projectKey: "p1", stepRunId: "00000000-0000-0000-0000-000000000001" });
  assert.equal(await count(db, "select count(*) as n from model_calls where run_id is null and request_trace_id is null"), 1);
});

// --- the run story ---------------------------------------------------------------

test("the run story reads runs, and joins events and model calls by run and by request trace id", async () => {
  const { store } = await platformFixture();
  const at = (minute) => new Date(Date.now() - 60 * 60_000 + minute * 60_000).toISOString();
  const run = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k", requestTraceId: "acted-for-record-3" });
  await store.moveStepRun(run.id, { from: ["started"], to: "questions" });
  const design = await store.createDesignRun({ projectKey: "p1", kind: "first", keyHash: "d" });
  // Stored with no project, found by the request trace id alone.
  await store.recordRunEvent({ name: "turn.settled", outcome: "completed", requestTraceId: "acted-for-record-3", at: at(5) });
  await store.recordModelCall({ agent: "srs-writer", costUsd: 0.5, at: at(6), requestTraceId: "acted-for-record-3" });
  // Another run's, with nothing in common: left out.
  await store.recordRunEvent({ name: "turn.settled", outcome: "completed", requestTraceId: "acted-for-record-other", at: at(7) });
  await store.recordModelCall({ agent: "srs-writer", costUsd: 9, at: at(8), requestTraceId: "acted-for-record-other" });

  const rows = await store.runStoryRows({ projectKey: "p1" });
  assert.deepEqual(rows.runs.map((row) => [row.kind, row.stop_reason]).sort(), [["design", null], ["step", "needs_answer"]]);
  assert.deepEqual(rows.stepRuns.map((row) => [row.id, row.status]), [[run.id, "questions"]]);
  assert.ok(rows.events.some((row) => row.name === "turn.settled" && row.request_trace_id === "acted-for-record-3"));
  assert.ok(!rows.events.some((row) => row.request_trace_id === "acted-for-record-other"));
  assert.deepEqual(rows.modelCalls.map((row) => [row.agent, Number(row.cost_usd), row.attributed_by]), [["srs-writer", 0.5, "run"]]);

  const text = renderStory({ project: "p1", entries: storyOf(rows), findings: diagnose(rows) });
  assert.match(text, /step run first started — id=[^ ]+ request-trace=acted-for-record-3/);
  assert.match(text, /step run stopped: needs_answer/);
  assert.match(text, new RegExp(`design run first started — id=${design.id}`));
  assert.match(text, /turn\.settled completed/);
});
