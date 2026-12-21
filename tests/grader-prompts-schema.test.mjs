// CD-078 (owner, 21 Dec 2026; docs/grader-prompt-versions.md): the experiments
// database gains grader_prompts and experiment_runs.grader_prompt. Applying
// the schema again to a database that already has runs keeps them, and the
// runs view shows the new column.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const SCHEMA = readFileSync(new URL("../experiments/schema.sql", import.meta.url), "utf8");

test("a database from before grader prompts keeps its runs when the schema is applied again", async () => {
  const pg = new PGlite();
  await pg.exec(SCHEMA);
  // The schema as it was: no grader_prompts table, no grader_prompt column.
  await pg.exec(`
    drop view usable_experiment_runs;
    alter table experiment_runs drop column grader_prompt;
    drop table grader_prompts;
    create view usable_experiment_runs as
    select r.*, a.label as arm_label, a.role as arm_role
      from experiment_runs r
      join experiment_arms a on a.experiment_id = r.experiment_id and a.key = r.arm_key
      join experiment_arm_validity v on v.experiment_id = r.experiment_id and v.arm = r.arm_key
     where v.validity = 'valid';
    insert into experiments (id, name, purpose, methodology) values ('e1', 'E', 'P', 'M');
    insert into experiment_arms (experiment_id, key, label) values ('e1', 'a', 'A');
    insert into experiment_runs (experiment_id, arm_key, task_key, repeat, model, outcome, score, grader) values ('e1', 'a', 't1', 1, 'm', 'completed', 0.5, 'script: x');
  `);
  await pg.exec(SCHEMA);
  await pg.exec(SCHEMA);
  const rows = (await pg.query("select task_key, grader, grader_prompt, arm_label from usable_experiment_runs")).rows;
  assert.deepEqual(rows, [{ task_key: "t1", grader: "script: x", grader_prompt: null, arm_label: "A" }]);
  // The hash must be the text's own sha256.
  const text = "Grade it.";
  await pg.query("insert into grader_prompts (hash, name, text) values (encode(sha256(convert_to($1, 'UTF8')), 'hex'), 'g', $1)", [text]);
  await assert.rejects(pg.query("insert into grader_prompts (hash, name, text) values ($1, 'g', 'other')", ["a".repeat(64)]));
  // A run can only name a stored prompt.
  await assert.rejects(pg.query("insert into experiment_runs (experiment_id, arm_key, task_key, repeat, model, outcome, score, grader, grader_prompt) values ('e1', 'a', 't2', 1, 'm', 'completed', 1, 'model', $1)", ["b".repeat(64)]));
  await pg.close();
});

test("the limited writer login may read and add grader prompts and read the runs view, after every apply", async () => {
  const pg = new PGlite();
  await pg.exec("create role experiments_writer_login nologin");
  await pg.exec(SCHEMA);
  await pg.exec(SCHEMA);
  const can = async (object, privilege) => (await pg.query("select has_table_privilege('experiments_writer_login', $1, $2) as ok", [object, privilege])).rows[0].ok;
  assert.equal(await can("grader_prompts", "INSERT"), true);
  assert.equal(await can("grader_prompts", "SELECT"), true);
  assert.equal(await can("grader_prompts", "UPDATE"), false);
  assert.equal(await can("usable_experiment_runs", "SELECT"), true);
  await pg.close();
});
