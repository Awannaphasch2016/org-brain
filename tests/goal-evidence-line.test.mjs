// The first slice of the database phase (migration 064): a line on a goal's
// run-result evidence, counted from the unit runs that exist; who may judge;
// and what is refused. Rulings agreed by Zoe, Hugo and Ivy, 24 Dec 2026.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { postEvidenceJudgment } from "../lib/web-goals.mjs";
import { platformFixture } from "./platform-harness.mjs";

const refused = async (promise, pattern) => {
  await assert.rejects(promise, (error) => (assert.match(String(error.message), pattern), true));
};

const CASE = "the TOR, the plan, the answers: one fixed input";
const OTHER_CASE = "another input";
const hashOf = (text) => createHash("sha256").update(text).digest("hex");

// One unit run as the product records it: the playground's start with the
// input as payload, a first round started, then stopped.
async function unitRun(db, { key, stage = "srs", project = "agent-playground", outcome = "accepted", rounds = 1, cost = null, at, input = CASE }) {
  const attrs = JSON.stringify({ playgroundRunId: key });
  if (input !== null) await db.query("insert into run_events (at, kind, name, project_key, stage, attrs, payload) values ($1::timestamptz - interval '1 second', 'playground', 'playground.run.started', $2, $3, $4, $5)", [at, project, stage, attrs, input]);
  await db.query("insert into run_events (at, kind, name, round, project_key, stage, attrs) values ($1, 'unit', 'unit.round.started', 1, $2, $3, $4)", [at, project, stage, attrs]);
  if (outcome !== null) await db.query("insert into run_events (at, kind, name, outcome, round, project_key, stage, attrs) values ($1::timestamptz + interval '1 minute', 'unit', 'unit.stopped', $2, $3, $4, $5, $6)", [at, outcome, rounds, project, stage, attrs]);
  if (cost !== null) await db.query("insert into run_events (at, kind, name, cost_usd, project_key, stage, attrs) values ($1::timestamptz + interval '2 minutes', 'playground', 'playground.run', $2, $3, $4, $5)", [at, cost, project, stage, attrs]);
}
const LINE = "insert into goal_evidence (goal_key, position, statement, type, measure, line_passes, line_of, bound_rounds, attempt_stage, checker_kind, checker_ref) values ('goal-3', 90, 'The SRS step passes 8 of 10 runs within 3 rounds at a recorded cost', 'run_result', 'unit_accepted_within_rounds', 8, 10, 3, 'srs', 'tool', 'goal_evidence_readings')";
// Runs in these tests are dated in the future, so they come after a block declared now.
const at = (n) => `2099-01-01T00:${String(n).padStart(2, "0")}:00Z`;
const declare = async (db, who, text = CASE) => (await db.query("insert into goal_evidence_blocks (goal_key, position, case_sha256, declared_by) values ('goal-3', 90, $1, $2) returning id", [hashOf(text), who])).rows[0].id;
const accept = (db, who, text = CASE, act = "accepted") => db.query("insert into goal_test_case_acceptances (case_sha256, act, decided_by) values ($1, $2, $3)", [hashOf(text), act, who]);
const readings = async (store) => (await store.goalEvidenceReadings()).filter((row) => row.position === 90);

test("a line is read over a declared block: its first runs on its test case, and running more cannot move a failure out", async () => {
  const { db, store, anak } = await platformFixture();
  await db.query(LINE, []);
  let [now] = await readings(store);
  assert.deepEqual([now.block_id, now.attempts, now.met, now.rehearsal], [null, 0, false, false], "a line with no declared block has no reading");

  await unitRun(db, { key: "before", at: "2020-01-01T00:00:00Z" });   // a run from before the block is not in it
  await declare(db, anak.id);
  await accept(db, anak.id);
  for (let n = 1; n <= 7; n += 1) await unitRun(db, { key: `ok-${n}`, at: at(n), rounds: 2, cost: 0.02 });
  await unitRun(db, { key: "late", at: at(8), rounds: 4, cost: 0.05 });   // accepted, but past the bound
  await unitRun(db, { key: "escalated", at: at(9), outcome: "escalated", rounds: 3, cost: 0.03 });
  [now] = await readings(store);
  assert.deepEqual([now.attempts, now.passes, now.met], [9, 7, false], "nine attempts are fewer than the ten the line asks for");

  await unitRun(db, { key: "died", at: at(10), outcome: null });   // started and never stopped: still an attempt
  [now] = await readings(store);
  assert.deepEqual([now.attempts, now.passes, now.attempts_without_cost, now.met], [10, 7, 1, false], "a run that never stopped counts against the line, with no cost recorded");
  assert.equal(Number(now.cost_usd).toFixed(2), "0.22");

  for (let n = 11; n <= 20; n += 1) await unitRun(db, { key: `more-${n}`, at: at(n), rounds: 1, cost: 0.02 });   // ten more, all passes
  [now] = await readings(store);
  assert.deepEqual([now.attempts, now.passes, now.met, now.runs_since_declared], [10, 7, false, 20], "the block is its first ten runs: ten later passes change nothing, and the reading shows 20 were run");

  await unitRun(db, { key: "other-stage", stage: "architecture", at: at(21) });
  await unitRun(db, { key: "other-case", at: at(22), input: OTHER_CASE });
  await unitRun(db, { key: "no-input", at: at(23), input: null });
  [now] = await readings(store);
  assert.equal(now.runs_since_declared, 20, "a run of another stage, on another input, or with no recorded input is not a run of this block");

  await declare(db, anak.id);   // the first block has its ten, so a second block on the same test case may begin
  const both = await readings(store);
  assert.deepEqual(both.map((row) => row.blocks_declared), [2, 2], "each block is read apart, and every reading says two were declared, so a second try at a line is seen");
  await refused(declare(db, anak.id, OTHER_CASE).then(() => declare(db, anak.id, OTHER_CASE)), /still short of its runs/);
});

test("met needs a test case the owner accepted: until then a full block that reaches the line is a rehearsal", async () => {
  const { db, store, anak } = await platformFixture();
  const other = (await db.query("insert into users (display_name) values ('A person with no say') returning id", [])).rows[0];
  await db.query(LINE, []);
  await declare(db, anak.id);
  for (let n = 1; n <= 10; n += 1) await unitRun(db, { key: `r-${n}`, at: at(n), outcome: n <= 8 ? "accepted" : "failed", rounds: 2, cost: 0.01 });
  let [now] = await readings(store);
  assert.deepEqual([now.attempts, now.passes, now.case_accepted, now.met, now.rehearsal], [10, 8, false, false, true]);
  await refused(accept(db, other.id), /only a platform owner accepts a test case/);
  await accept(db, anak.id);
  [now] = await readings(store);
  assert.deepEqual([now.case_accepted, now.met, now.rehearsal], [true, true, false]);
  await accept(db, anak.id, CASE, "withdrawn");
  [now] = await readings(store);
  assert.deepEqual([now.case_accepted, now.met, now.rehearsal], [false, false, true], "the owner took the test case back");
  await refused(db.query("delete from goal_test_case_acceptances", []), /./);
  await refused(db.query("update goal_evidence_blocks set case_sha256 = $1", [hashOf(OTHER_CASE)]), /./);
});

test("a run leaves the count only by a recorded reason from a person with the say, and the reading shows it", async () => {
  const { db, store, anak } = await platformFixture();
  const other = (await db.query("insert into users (display_name) values ('A person with no say') returning id", [])).rows[0];
  await db.query(LINE, []);
  await declare(db, anak.id);
  await accept(db, anak.id);
  for (let n = 1; n <= 10; n += 1) await unitRun(db, { key: `r-${n}`, at: at(n), outcome: n <= 8 ? "accepted" : "failed", rounds: 2, cost: 0.01 });
  await unitRun(db, { key: "going", at: at(11), outcome: null });
  const exclude = (key, reason, who) => db.query("insert into goal_attempt_exclusions (run_key, reason, excluded_by) values ($1, $2, $3)", [key, reason, who]);
  assert.equal((await readings(store))[0].met, true);
  await refused(exclude("r-9", "  ", anak.id), /check/i);
  await refused(exclude("r-9", "it failed", other.id), /no say over a goal that counts this run/);
  await refused(exclude("no-such-run", "a reason", anak.id), /no recorded run has the key/);
  await exclude("r-9", "the case file was cut short: its last section is missing", anak.id);
  await exclude("going", "the case file was cut short: its last section is missing", anak.id);
  const [now] = await readings(store);
  assert.deepEqual([now.attempts, now.passes, now.runs_since_declared, now.excluded, now.excluded_after_outcome], [9, 8, 11, 2, 1], "r-9 was left out after it had stopped and is counted as such; the run still going was left out before any result");
  assert.equal(now.met, false, "nine counted attempts are not a reading");
  await refused(db.query("delete from goal_attempt_exclusions", []), /./);
});

test("only a person with the say judges a goal's evidence or declares a block, and the say can be taken back", async () => {
  const { db, store, anak } = await platformFixture();
  await db.query(LINE, []);
  const other = (await db.query("insert into users (display_name) values ('A person with no say') returning id", [])).rows[0];
  const judge = (who, goalKey = "goal-3") => store.addEvidenceJudgment({ goalKey, position: 1, verdict: "verified", note: "", judgedBy: who });
  const grant = (act, by) => db.query("insert into goal_judgment_grants (goal_key, user_id, act, decided_by) values ('goal-3', $1, $2, $3)", [other.id, act, by]);
  assert.equal((await judge(anak.id)).verdict, "verified");
  await refused(judge(other.id), /no say over goal-3/);
  await refused(declare(db, other.id), /no say over goal-3/);
  await refused(grant("granted", other.id), /only a platform owner grants or withdraws/);
  await grant("granted", anak.id);
  assert.equal((await judge(other.id)).verdict, "verified", "granted for goal-3");
  assert.ok(await declare(db, other.id));
  await refused(judge(other.id, "goal-2"), /no say over goal-2/);
  await grant("withdrawn", anak.id);
  await refused(judge(other.id), /no say over goal-3/);
  await refused(declare(db, other.id), /no say over goal-3/);
  await grant("granted", anak.id);
  assert.equal((await judge(other.id)).verdict, "verified", "granted again: the newest row decides");
  await refused(db.query("delete from goal_judgment_grants", []), /./);
  await refused(db.query("insert into goal_evidence_blocks (goal_key, position, case_sha256, declared_by) values ('goal-3', 1, $1, $2)", [hashOf(CASE), anak.id]), /carries no line/);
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

test("the judgment route answers not allowed, and not a server error, when the database refuses the judge", async () => {
  const { db, store, anak } = await platformFixture();
  const ISSUER = "https://clerk.example.test";
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const other = (await db.query("insert into users (display_name) values ('A person with no say') returning id", [])).rows[0];
  // The route's own permission check lets the owner through; here the row reaches the database under a person without the say.
  const asOther = { ...store, addEvidenceJudgment: (args) => store.addEvidenceJudgment({ ...args, judgedBy: other.id }) };
  const answer = await postEvidenceJudgment(asOther, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } }, { goalKey: "goal-3", position: "1", body: { verdict: "verified" } });
  assert.equal(answer.status, 403);
  assert.equal((await db.query("select count(*)::int as n from evidence_judgments", [])).rows[0].n, 0);
});

test("an attempt is tied to what the run recorded it was given: the hash of its input, and the commit its inputs were read from", async () => {
  const { db, store, anak } = await platformFixture();
  await db.query(LINE, []);
  await declare(db, anak.id);
  // A run of the real step: no playground payload; its first round carries the hash and the base commit (migration 065).
  const attrs = JSON.stringify({ playgroundRunId: "real-1", inputSha256: hashOf(CASE), inputChars: CASE.length, given: { project: "p1", base: { branch: "main", commit: "0123456789abcdef0123456789abcdef01234567" } } });
  await db.query("insert into run_events (at, kind, name, round, project_key, stage, attrs) values ($1, 'unit', 'unit.round.started', 1, 'agent-playground', 'srs', $2)", [at(1), attrs]);
  // A run made before this: only the playground's stored input says what it was given.
  await unitRun(db, { key: "old-1", at: at(2) });
  const attempts = (await db.query("select run_key, case_sha256, base_commit from goal_attempts order by started_at", [])).rows;
  assert.deepEqual(attempts, [
    { run_key: "real-1", case_sha256: hashOf(CASE), base_commit: "0123456789abcdef0123456789abcdef01234567" },
    { run_key: "old-1", case_sha256: hashOf(CASE), base_commit: null },
  ]);
  assert.equal((await readings(store))[0].attempts, 2, "both count in the block declared for that test case");
});
