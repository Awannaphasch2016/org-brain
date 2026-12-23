// A migration is applied once, by its id: ensureSchema (lib/platform-schema.mjs)
// skips any id that schema_migrations already holds. So two migrations with
// one id would leave the second unapplied in production without a word, and
// an id below one already applied would run after it though written to run
// before. Two branches that each add a migration usually collide in git, at
// the end of the list; this refuses the cases git lets through.
import assert from "node:assert/strict";
import test from "node:test";
import { MIGRATIONS } from "../lib/platform-schema.mjs";

// What is wrong with a list of migration ids, in order: [] when nothing is.
export function migrationIdProblems(ids) {
  const problems = [];
  const seen = new Set();
  let last = null;
  for (const id of ids) {
    const match = /^(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*$/.exec(String(id));
    if (!match) {
      problems.push(`${id}: an id is three digits, a dash and words in lower case, such as 063-journal-entries`);
      continue;
    }
    if (seen.has(id)) problems.push(`${id}: the id is in the list twice; the second would never be applied`);
    seen.add(id);
    const number = Number(match[1]);
    if (last !== null && number === last.number && id !== last.id) problems.push(`${id}: its number is also ${last.id}'s; give the later one the next number`);
    if (last !== null && number < last.number) problems.push(`${id}: it comes after ${last.id}, which has a higher number; a migration is added at the end with the next number`);
    last = { id, number };
  }
  return problems;
}

test("the platform's migrations each have their own id and number, in rising order", () => {
  const ids = MIGRATIONS.map((migration) => migration.id);
  // Something was read: the list is the real one.
  assert.ok(ids.length >= 62, `${ids.length} migrations read`);
  assert.equal(ids[0], "001-organisations-and-access");
  assert.deepEqual(migrationIdProblems(ids), []);
});

test("a repeated id, a shared number, an id out of order and a malformed id are each refused", () => {
  const good = ["001-a", "002-b", "003-c"];
  assert.deepEqual(migrationIdProblems(good), []);
  assert.match(migrationIdProblems([...good, "003-c"]).join("\n"), /003-c: the id is in the list twice/);
  assert.match(migrationIdProblems([...good, "003-other"]).join("\n"), /003-other: its number is also 003-c's/);
  assert.match(migrationIdProblems(["001-a", "003-c", "002-b"]).join("\n"), /002-b: it comes after 003-c/);
  for (const bad of ["63-short", "063_Journal", "063-", "journal"]) assert.equal(migrationIdProblems([bad]).length, 1, bad);
  // Each fault gives exactly the problems named, so one fault does not hide behind another.
  assert.equal(migrationIdProblems([...good, "003-c"]).length, 1);
  assert.equal(migrationIdProblems([...good, "003-other"]).length, 1);
  assert.equal(migrationIdProblems(["001-a", "003-c", "002-b"]).length, 1);
});
