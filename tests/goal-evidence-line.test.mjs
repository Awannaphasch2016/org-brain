// The first slice of the database phase (migration 064): a line on a goal's
// run-result evidence, counted from the unit runs that exist; who may judge;
// and what is refused. Rulings agreed by Zoe, Hugo and Ivy, 24 Dec 2026.
import assert from "node:assert/strict";
import test from "node:test";
import { platformFixture } from "./platform-harness.mjs";

const refused = async (promise, pattern) => {
  await assert.rejects(promise, (error) => (assert.match(String(error.message), pattern), true));
};

// One unit run as the product records it: a first round started, then stopped.
async function unitRun(db, { key, stage = "srs", project = "agent-playground", outcome = "accepted", rounds = 1, cost = null, at }) {
  const attrs = JSON.stringify({ playgroundRunId: key });
  await db.query("insert into run_events (at, kind, name, round, project_key, stage, attrs) values ($1, 'unit', 'unit.round.started', 1, $2, $3, $4)", [at, project, stage, attrs]);
  if (outcome !== null) await db.query("insert into run_events (at, kind, name, outcome, round, project_key, stage, attrs) values ($1::timestamptz + interval '1 minute', 'unit', 'unit.stopped', $2, $3, $4, $5, $6)", [at, outcome, rounds, project, stage, attrs]);
  if (cost !== null) await db.query("insert into run_events (at, kind, name, cost_usd, project_key, stage, attrs) values ($1::timestamptz + interval '2 minutes', 'playground', 'playground.run', $2, $3, $4, $5)", [at, cost, project, stage, attrs]);
}
const LINE = "insert into goal_evidence (goal_key, position, statement, type, measure, line_passes, line_of, bound_rounds, attempt_stage, checker_kind, checker_ref) values ('goal-3', 90, 'The SRS step passes 8 of 10 runs within 3 rounds at a recorded cost', 'run_result', 'unit_accepted_within_rounds', 8, 10, 3, 'srs', 'tool', 'goal_evidence_readings')";

test("a line on run-result evidence is counted from the newest attempts, and a stopped run is an attempt", async () => {
  const { db, store } = await platformFixture();
  await db.query(LINE, []);
  const reading = async () => (await store.goalEvidenceReadings()).find((row) => row.position === 90);
  assert.deepEqual([(await reading()).attempts, (await reading()).met], [0, false], "no attempt yet is not a reading");

  const day = (n) => `2026-12-24T00:${String(n).padStart(2, "0")}:00Z`;
  for (let n = 1; n <= 7; n += 1) await unitRun(db, { key: `ok-${n}`, at: day(n), rounds: 2, cost: 0.02 });
  await unitRun(db, { key: "late", at: day(8), outcome: "accepted", rounds: 4, cost: 0.05 });   // accepted, but past the bound
  await unitRun(db, { key: "escalated", at: day(9), outcome: "escalated", rounds: 3, cost: 0.03 });
  let now = await reading();
  assert.deepEqual([now.attempts, now.passes, now.met], [9, 7, false], "nine attempts are fewer than the ten the line asks for");

  await unitRun(db, { key: "died", at: day(10), outcome: null });   // started and never stopped: still an attempt
  now = await reading();
  assert.deepEqual([now.attempts, now.passes, now.attempts_without_cost, now.met], [10, 7, 1, false], "a run that never stopped counts against the line, with no cost recorded");
  assert.equal(Number(now.cost_usd).toFixed(2), "0.22");

  await unitRun(db, { key: "ok-8", at: day(11), rounds: 3, cost: 0.02 });   // the newest ten now leave out ok-1
  now = await reading();
  assert.deepEqual([now.attempts, now.passes, now.met], [10, 7, false], "the window moved: ok-1 fell out and ok-8 came in");
  await unitRun(db, { key: "ok-9", at: day(12), rounds: 1, cost: 0.02 });
  now = await reading();
  assert.deepEqual([now.attempts, now.passes, now.met], [10, 7, false]);
  await unitRun(db, { key: "ok-10", at: day(13), rounds: 1, cost: 0.02 });
  await unitRun(db, { key: "ok-11", at: day(14), rounds: 1, cost: 0.02 });
  now = await reading();
  assert.equal(now.passes, 7, "late, escalated and died are still inside the newest ten");
  await unitRun(db, { key: "other-stage", stage: "architecture", at: day(15) });
  assert.equal((await reading()).attempts, 10, "a run of another stage is not an attempt at this line");
});

test("an attempt leaves the count only by a recorded reason, and the record cannot be changed", async () => {
  const { db, store, anak } = await platformFixture();
  await db.query(LINE, []);
  for (let n = 1; n <= 10; n += 1) await unitRun(db, { key: `r-${n}`, at: `2026-12-24T01:${String(n).padStart(2, "0")}:00Z`, outcome: n <= 8 ? "accepted" : "failed", rounds: 2, cost: 0.01 });
  const reading = async () => (await store.goalEvidenceReadings()).find((row) => row.position === 90);
  assert.deepEqual([(await reading()).passes, (await reading()).met], [8, true]);
  await refused(db.query("insert into goal_attempt_exclusions (run_key, reason, excluded_by) values ('r-9', '  ', $1)", [anak.id]), /check/i);
  await db.query("insert into goal_attempt_exclusions (run_key, reason, excluded_by) values ('r-1', 'the fixture was the wrong file', $1)", [anak.id]);
  const after = await reading();
  assert.deepEqual([after.attempts, after.passes, after.met], [9, 7, false], "an excluded pass leaves the count, and nine attempts are not a reading");
  await refused(db.query("delete from goal_attempt_exclusions", []), /./);
});

test("only a person with the say judges a goal's evidence: a platform owner, or one an owner granted it to", async () => {
  const { db, store, anak } = await platformFixture();
  const other = (await db.query("insert into users (display_name) values ('A person with no say') returning id", [])).rows[0];
  const judge = (who) => store.addEvidenceJudgment({ goalKey: "goal-3", position: 1, verdict: "verified", note: "", judgedBy: who });
  assert.equal((await judge(anak.id)).verdict, "verified");
  await refused(judge(other.id), /no say over goal-3/);
  await refused(db.query("insert into goal_judgment_grants (goal_key, user_id, granted_by) values ('goal-3', $1, $1)", [other.id]), /only a platform owner grants/);
  await db.query("insert into goal_judgment_grants (goal_key, user_id, granted_by) values ('goal-3', $1, $2)", [other.id, anak.id]);
  assert.equal((await judge(other.id)).verdict, "verified", "granted for goal-3");
  await refused(store.addEvidenceJudgment({ goalKey: "goal-2", position: 1, verdict: "verified", note: "", judgedBy: other.id }), /no say over goal-2/);
  await refused(db.query("delete from goal_judgment_grants", []), /./);
});

test("the shape of a line, and of who checks, is refused when it is wrong; older rows stay as they are", async () => {
  const { db } = await platformFixture();
  const add = (columns, values) => db.query(`insert into goal_evidence (goal_key, position, statement, type, ${columns}) values ('goal-3', 91, 'x', ${values})`, []);
  await refused(add("measure", "'run_result', 'unit_accepted_within_rounds'"), /names who or what checks|goal_evidence_line_shape/);
  await refused(add("checker_kind, checker_ref", "'run_result', 'model', 'a judge'"), /goal_evidence_checker_shape/);
  await refused(add("checker_kind, checker_ref, measure, line_passes, line_of, bound_rounds, attempt_stage", "'run_result', 'tool', 'v', 'unit_accepted_within_rounds', 11, 10, 3, 'srs'"), /goal_evidence_line_shape/);
  await refused(add("checker_kind, checker_ref, measure, line_passes, line_of, bound_rounds, attempt_stage", "'artifact', 'tool', 'v', 'unit_accepted_within_rounds', 8, 10, 3, 'srs'"), /goal_evidence_line_shape/);
  await refused(db.query("insert into goal_evidence (goal_key, position, statement, type) values ('goal-3', 92, 'no checker named', 'artifact')", []), /names who or what checks/);
  await add("checker_kind, checker_ref", "'artifact', 'party', 'the platform owner'");
  const old = (await db.query("select count(*)::int as n from goal_evidence where checker_kind is null", [])).rows[0].n;
  assert.ok(old > 0, "the rows that were there keep their free-text checked_by and gain nothing");
});
