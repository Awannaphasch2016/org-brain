// CD-060: the check that keeps copies of database contents out of the repository, and what it allows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { copyKind, findCopies, staleGrandfathered, GRANDFATHERED } from "./check-database-copies.mjs";

const text = (s) => () => s;
const INSERT = "begin;\ninsert into experiments (id) values ('x');\ncommit;\n";

test("a .sql file that writes rows is a copy of the database", () => {
  assert.equal(copyKind("docs/notes/applied.sql", text(INSERT)), "rows");
  assert.equal(copyKind("x/load.sql", text("COPY gate_cards (id) FROM stdin;\n")), "rows");
});

test("an experiment's or evaluation's results file is a copy", () => {
  assert.equal(copyKind("experiments/records/2026-12-x.sql", text(INSERT)), "results");
  assert.equal(copyKind("evals/new/results/2026-12-21.json", text("{}")), "results");
  assert.equal(copyKind("evals/new/results/ledger.jsonl", text("")), "results");
});

test("migrations, schemas, seeds and read-only queries are allowed", () => {
  assert.equal(copyKind("db/migrations/052-x.sql", text(INSERT)), null);
  assert.equal(copyKind("experiments/schema.sql", text(INSERT)), null);
  assert.equal(copyKind("docs/agent-bus/schema.sql", text(INSERT)), null);
  assert.equal(copyKind("db/seeds/roles.sql", text(INSERT)), null);
  assert.equal(copyKind("db/seed-roles.sql", text(INSERT)), null);
  assert.equal(copyKind("evals/stop-policy/export.sql", text("select * from gate_cards;\n")), null);
});

test("test input stays in the repository", () => {
  assert.equal(copyKind("evals/stop-policy/fixtures/2026-12-20.json", text("{}")), null);
  assert.equal(copyKind("tests/fixtures/results/a.json", text("{}")), null);
  assert.equal(copyKind("fixtures/test/x/load.sql", text(INSERT)), null);
});

test("a row write inside a comment is not a write", () => {
  assert.equal(copyKind("docs/example.sql", text("-- insert into t values (1);\n/* insert into t values (2); */\nselect 1;\n")), null);
});

test("grandfathered files pass until they are gone, and then the list must shrink", () => {
  const [path] = GRANDFATHERED;
  assert.equal(copyKind(path, text("{}")), null);
  assert.deepEqual(staleGrandfathered([...GRANDFATHERED]), []);
  assert.deepEqual(staleGrandfathered([...GRANDFATHERED].slice(1)), [path]);
});

test("each finding says how to fix it", () => {
  const [finding] = findCopies(["a/results/r.json"], () => "{}");
  assert.equal(finding.kind, "results");
  assert.match(finding.fix, /ob\.mjs experiments record/);
});
