// W0-4, unknown stays unknown: a column that records what was observed must
// not default to a success-like value, or a writer that did not know the
// outcome stores a success. Migrations are history, so an old statement may
// still carry such a default; a later migration must then take it away
// (set default 'unknown', or drop default). Checked twice: on the schema's
// text, and on the columns a fresh database ends with.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { prepareDatabase } from "../lib/platform-db.mjs";
import { MIGRATIONS } from "../lib/platform-schema.mjs";
import { emptyDatabase, seedData } from "./platform-harness.mjs";

const SUCCESS = "ok|measured|success|succeeded|passed|pass|completed|done";
// Columns observed from a model call: a count nobody reported is null, not 0.
const OBSERVED_COUNTS = { model_calls: ["input_tokens", "output_tokens", "cached_tokens"] };

// [table, column, default] for every column a statement gives a default.
function columnDefaults(statement) {
  const found = [];
  const create = statement.match(/^\s*create table if not exists (\w+)\s*\(([\s\S]*)\)\s*$/i);
  if (create) {
    for (const line of create[2].split(/,\s*\n/)) {
      const column = line.trim().match(/^(\w+)\s[^]*?\bdefault\s+('[^']*'|[\w.]+)/i);
      if (column) found.push([create[1], column[1], column[2]]);
    }
  }
  const added = statement.match(/^\s*alter table (\w+) add column if not exists (\w+)\s[^]*?\bdefault\s+('[^']*'|[\w.]+)/i);
  if (added) found.push([added[1], added[2], added[3]]);
  const set = statement.match(/^\s*alter table (\w+) alter column (\w+) set default\s+('[^']*'|[\w.]+)/i);
  if (set) found.push([set[1], set[2], set[3]]);
  const dropped = statement.match(/^\s*alter table (\w+) alter column (\w+) drop default/i);
  if (dropped) found.push([dropped[1], dropped[2], null]);
  return found;
}

// The default each column ends with once every migration has run, by text.
function finalDefaults() {
  const last = new Map();
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) {
      for (const [table, column, value] of columnDefaults(statement)) last.set(`${table}.${column}`, { value, migration: migration.id });
    }
  }
  return last;
}

test("the schema lint reads defaults from create, add column, set default and drop default", () => {
  assert.deepEqual(columnDefaults("create table if not exists t (\n id uuid,\n status text not null default 'ok',\n n integer not null default 0)"), [["t", "status", "'ok'"], ["t", "n", "0"]]);
  assert.deepEqual(columnDefaults("alter table t add column if not exists basis text not null default 'measured'"), [["t", "basis", "'measured'"]]);
  assert.deepEqual(columnDefaults("alter table t alter column status set default 'unknown'"), [["t", "status", "'unknown'"]]);
  assert.deepEqual(columnDefaults("alter table t alter column n drop default"), [["t", "n", null]]);
});

test("no column ends with a success-like default (schema lint)", async () => {
  const text = await readFile(new URL("../lib/platform-schema.mjs", import.meta.url), "utf8");
  const success = new RegExp(`default '(${SUCCESS})'`, "gi");
  const written = [...text.matchAll(success)].map((match) => match[0]);
  assert.ok(written.length > 0, "the lint still sees the historical defaults, so it reads the file it should");
  const left = [...finalDefaults()].filter(([, { value }]) => value && new RegExp(`^'(${SUCCESS})'$`, "i").test(value));
  assert.deepEqual(left.map(([column, { value, migration }]) => `${column} default ${value} (${migration})`), [], "a later migration must set these to 'unknown' or drop the default");
  for (const [table, columns] of Object.entries(OBSERVED_COUNTS)) {
    for (const column of columns) {
      const value = finalDefaults().get(`${table}.${column}`)?.value ?? null;
      assert.equal(value, null, `${table}.${column} must have no default: a count nobody reported is null, not ${value}`);
    }
  }
});

test("on a fresh database, model_calls defaults to unknown and its token counts may be null", async () => {
  const db = await emptyDatabase();
  await prepareDatabase(db, { seed: await seedData() });
  const { rows } = await db.query(
    "select column_name, column_default, is_nullable from information_schema.columns where table_name = 'model_calls' and column_name in ('status', 'basis', 'input_tokens', 'output_tokens', 'cached_tokens') order by column_name",
  );
  assert.deepEqual(Object.fromEntries(rows.map((row) => [row.column_name, [row.column_default, row.is_nullable]])), {
    basis: ["'unknown'::text", "NO"],
    cached_tokens: [null, "YES"],
    input_tokens: [null, "YES"],
    output_tokens: [null, "YES"],
    status: ["'unknown'::text", "NO"],
  });
  const all = (await db.query("select table_name, column_name, column_default from information_schema.columns where table_schema = 'public' and column_default is not null")).rows;
  const success = new RegExp(`^'(${SUCCESS})'::`, "i");
  assert.deepEqual(all.filter((row) => success.test(row.column_default)).map((row) => `${row.table_name}.${row.column_name}`), []);
  // A row whose writer gave nothing says so.
  await db.query("insert into model_calls (agent) values ('lint')");
  const row = (await db.query("select status, basis, input_tokens, output_tokens, cached_tokens from model_calls where agent = 'lint'")).rows[0];
  assert.deepEqual(row, { status: "unknown", basis: "unknown", input_tokens: null, output_tokens: null, cached_tokens: null });
});

test("migration 035 is safe to run twice", async () => {
  const db = await emptyDatabase();
  await prepareDatabase(db, { seed: await seedData() });
  const migration = MIGRATIONS.find((entry) => entry.id === "035-model-calls-unknown-stays-unknown");
  assert.ok(migration);
  for (const statement of migration.statements) await db.query(statement);
  for (const statement of migration.statements) assert.doesNotMatch(statement, /^\s*update\b/i, "existing rows are not rewritten");
});
