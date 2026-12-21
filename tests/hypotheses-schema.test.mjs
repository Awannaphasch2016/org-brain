// Owner, 21 Dec 2026 (CD-070): the experiments database's "theses" table becomes
// "hypotheses", keeping its rows, and the schema can be applied again safely.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const SCHEMA = readFileSync(new URL("../experiments/schema.sql", import.meta.url), "utf8");

test("an experiments database with the older thesis tables is renamed in place, rows kept", async () => {
  const pg = new PGlite();
  // The schema as it was: run it, then put the older tables back in place of the new ones.
  await pg.exec(SCHEMA);
  await pg.exec(`
    drop view if exists hypothesis_status; drop view if exists hypothesis_trace;
    alter table experiments drop column hypothesis_id;
    drop table hypothesis_scope_events; drop table hypothesis_evidence; drop table hypotheses;
    create table theses (id text primary key, statement text not null, status text not null default 'proposed' check (status in ('proposed','supported','contested','refuted','retired')), notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
    create table thesis_evidence (thesis_id text not null references theses (id) on delete cascade, finding_id bigint not null references experiment_findings (id) on delete cascade, stance text not null check (stance in ('supports','contradicts','qualifies')), note text, primary key (thesis_id, finding_id));
    insert into theses (id, statement) values ('cheap-model-uiux', 'A cheaper model designs as well.');
    insert into experiments (id, name, purpose, methodology) values ('e1', 'E', 'P', 'M');
    insert into experiment_findings (experiment_id, kind, statement) values ('e1', 'conclusion', 'It did.');
    insert into thesis_evidence (thesis_id, finding_id, stance) select 'cheap-model-uiux', id, 'supports' from experiment_findings;
  `);
  await pg.exec(SCHEMA);
  await pg.exec(SCHEMA);
  const tables = (await pg.query("select to_regclass('theses') as theses, to_regclass('thesis_evidence') as evidence")).rows[0];
  assert.deepEqual(tables, { theses: null, evidence: null });
  const row = (await pg.query("select hypothesis_id, statement, status, supports from hypothesis_status")).rows[0];
  assert.deepEqual({ ...row, supports: Number(row.supports) }, { hypothesis_id: "cheap-model-uiux", statement: "A cheaper model designs as well.", status: "supported", supports: 1 });
  await pg.query("insert into hypothesis_evidence (hypothesis_id, finding_id, stance) select 'cheap-model-uiux', id, 'refutes' from experiment_findings on conflict do nothing");
  await assert.rejects(pg.query("insert into hypothesis_evidence (hypothesis_id, finding_id, stance) values ('cheap-model-uiux', 1, 'proves')"));
  await pg.close();
});
