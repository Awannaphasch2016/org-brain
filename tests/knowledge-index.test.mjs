// Knowledge step 3: the knowledge index (lib/knowledge-index.mjs, migration
// 052). Built from knowledge/ by a sync step that only appends; readers
// cannot edit it; search, get, related, catalogue, match and propose; every
// read logged to knowledge_retrievals.
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { forgetIndexSync, recordAction } from "../lib/knowledge-index-tool.mjs";
import { knowledgeIndex, relationsOf, scopeFor, sectionsOf, snapshotOf, snapshotRecord, syncIndex } from "../lib/knowledge-index.mjs";
import { ensureSchema, KNOWLEDGE_INDEX_TABLES } from "../lib/platform-schema.mjs";
import { platformStore } from "../lib/platform-store.mjs";
import { runKb } from "../scripts/kb.mjs";
import { knowledgeSnapshot } from "../scripts/knowledge-snapshot.mjs";
import { emptyDatabase } from "./platform-harness.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const snapshot = await knowledgeSnapshot({ repoRoot: ROOT });

// A record with sections, as a record with headings in its body would be.
const WITH_SECTIONS = snapshotRecord({
  data: { id: "CD-998", title: "A record with sections", class: "decision", status: "approved", audience: "delivery", phases: ["all"], sources: ["CD-052"], date: "2026-12-20", decidedBy: "U0CFRUV378D" },
  body: "What it decides.\n\n## Reason\nWhy it was decided.\n\n## Scope\nWhere it applies.\n",
  path: "decisions/CD-998.md",
  text: "test record",
});

async function indexed(records = snapshot.records) {
  const db = await emptyDatabase();
  await ensureSchema(db);
  const first = await syncIndex(db, snapshotOf(records), { builtBy: "test", gitRevision: "abc" });
  return { db, first };
}

test("a record's body is split at its headings, not inside code fences, and its relations are what it names", () => {
  const sections = sectionsOf("Title", "Intro line.\n\n## Why\nBecause.\n```\n# not a heading\n```\n## Why\nAgain.\n");
  assert.deepEqual(sections.map((s) => [s.slug, s.heading]), [["intro", "Title"], ["why", "Why"], ["why-2", "Why"]]);
  assert.match(sections[1].body, /# not a heading/);
  const relations = relationsOf({ id: "CD-900", supersedes: "CD-100", sources: ["CD-101", "#12", "lib/x.mjs"] }, "Changes ENG-001 and CD-101. See CD-900.");
  assert.deepEqual(relations, [{ kind: "supersedes", target: "CD-100" }, { kind: "source", target: "CD-101" }, { kind: "mentions", target: "ENG-001" }]);
});

test("the sync appends only what is new, and the database refuses every edit of the index", async () => {
  const { db, first } = await indexed();
  assert.equal(first.built, true);
  assert.equal(first.records, snapshot.records.length);
  const again = await syncIndex(db, snapshot, { builtBy: "test" });
  assert.deepEqual([again.built, again.buildId], [false, first.buildId], "the same snapshot adds no build");
  // A changed record: a new version and a new build; the old version stays.
  const changed = snapshot.records.map((r) => (r.recordId === "CD-052" ? snapshotRecord({ data: { ...r.frontMatter, title: "Changed title" }, body: r.body, path: r.path, text: `${r.body}changed` }) : r));
  const second = await syncIndex(db, snapshotOf(changed), { builtBy: "test" });
  assert.equal(second.built, true);
  assert.deepEqual((await db.query("select title from knowledge_records where record_id = 'CD-052' order by seq", [])).rows.map((row) => row.title).length, 2);
  assert.equal((await knowledgeIndex(db).get({ id: "CD-052" })).title, "Changed title", "the newest build is the index");
  await knowledgeIndex(db).propose({ kind: "new", title: "t", body: "b", reason: "r", proposedBy: "test" });
  for (const table of KNOWLEDGE_INDEX_TABLES) {
    await assert.rejects(db.query(`update ${table} set id = id`, []), /append-only/, `${table} refuses UPDATE`);
    await assert.rejects(db.query(`delete from ${table}`, []), /append-only/, `${table} refuses DELETE`);
    await assert.rejects(db.query(`truncate ${table} cascade`, []), /append-only/, `${table} refuses TRUNCATE`);
  }
  // A record read with no build is refused by the retrieval log's check.
  await assert.rejects(db.query("insert into knowledge_retrievals (kind, action, document_id) values ('record', 'get', 'CD-052')", []), /knowledge_retrievals_kind/);
});

test("search ranks the current record first, get reads a record or a section, related follows two hops", async () => {
  const { db } = await indexed([...snapshot.records, WITH_SECTIONS]);
  const kb = knowledgeIndex(db);
  const found = await kb.search({ query: "may a platform agent merge its own pull request" });
  assert.equal(found.hits[0].id, "CD-054");
  // Any word may match: a question that no record holds whole still finds records.
  assert.ok((await kb.search({ query: "zebra spend cap month" })).hits.some((hit) => hit.id === "CD-052"));
  const engineering = await kb.get({ id: "ENG-001" });
  assert.equal(engineering.status, "approved");
  assert.ok(engineering.citedBy.includes("CD-054"), "a record lists the newer records that name it");
  const superseded = await kb.get({ id: "CD-007" });
  assert.deepEqual([superseded.status, superseded.supersededBy], ["superseded", "CD-022"]);
  const one = await kb.get({ id: "CD-998", section: "scope" });
  assert.deepEqual([one.heading, one.text], ["Scope", "Where it applies."]);
  assert.deepEqual((await kb.get({ id: "CD-998" })).sections.map((s) => s.section), ["intro", "reason", "scope"]);
  assert.equal((await kb.search({ query: "CD-998 where it applies", limit: 20 })).hits.find((hit) => hit.id === "CD-998").section, "scope");
  assert.equal((await kb.get({ id: "CD-998", section: "no such section" })).found, false);
  const related = await kb.related({ id: "CD-049" });
  assert.ok(related.records.some((r) => r.id === "CD-050" && r.hop === 1 && r.direction === "names"), "CD-050 names CD-049");
  assert.ok(related.records.some((r) => r.hop === 2));
  assert.equal((await kb.get({ id: "CD-999" })).found, false);
});

test("a role sees its scope: platform records for platform agents, a phase's approved delivery records for a phase agent", async () => {
  const { db } = await indexed();
  const kb = knowledgeIndex(db);
  const platform = await kb.catalogue({ scope: scopeFor("platform") });
  assert.ok(platform.records.some((r) => r.id === "ENG-001"));
  assert.ok(!platform.records.some((r) => r.id.startsWith("STD-")));
  const uat = await kb.catalogue({ scope: scopeFor("acceptance") });
  assert.ok(uat.records.length > 0);
  assert.ok(!uat.records.some((r) => r.id.startsWith("ENG-")), "no platform record reaches a phase agent");
  assert.ok(!uat.records.some((r) => r.id === "CD-007"), "no superseded record reaches a phase agent");
  assert.equal((await kb.get({ id: "CD-052", scope: scopeFor("uat") })).found, false);
  assert.equal((await kb.get({ id: "CD-007", scope: scopeFor("release") })).found, false);
  assert.throws(() => scopeFor("nobody"), /unknown role/);
});

test("match brings the records a question names or strongly hits, and a superseded record's successor", async () => {
  const { db } = await indexed();
  const kb = knowledgeIndex(db);
  const named = await kb.match({ text: "What did CD-007 decide?" });
  assert.deepEqual(named.records.slice(0, 2).map((r) => r.id), ["CD-007", "CD-022"]);
  const hit = await kb.match({ text: "What is the most karant.ai's paid model calls may cost in one calendar month, in US dollars?" });
  assert.equal(hit.records[0].id, "CD-052");
  assert.ok(hit.records[0].text.length <= 1201);
});

test("a proposal is a row and nothing else, and every read is logged with who read what", async () => {
  const { db } = await indexed();
  const kb = knowledgeIndex(db, { log: { role: "platform", sessionId: "session-1" } });
  const before = (await db.query("select count(*)::int as n from knowledge_records", [])).rows[0].n;
  const proposal = await kb.propose({ kind: "change", recordId: "ENG-001", title: "Say CD-054 in the title", body: "Retitle it.", reason: "The title still says never merge.", proposedBy: "zoe" });
  assert.equal(proposal.proposed, true);
  assert.equal((await db.query("select count(*)::int as n from knowledge_records", [])).rows[0].n, before);
  await assert.rejects(kb.propose({ kind: "change", title: "x", body: "y", reason: "z", proposedBy: "zoe" }), /names the record/);
  await assert.rejects(kb.propose({ kind: "change", recordId: "CD-999", title: "x", body: "y", reason: "z", proposedBy: "zoe" }), /no record CD-999/);
  await kb.search({ query: "merge" });
  await kb.get({ id: "CD-054" });
  const rows = (await db.query("select action, record_id, query, role, session_id, cardinality(results) as n from knowledge_retrievals where kind = 'record' order by at", [])).rows;
  assert.deepEqual(rows.map((row) => [row.action, row.role, row.session_id]), [["search", "platform", "session-1"], ["get", "platform", "session-1"]]);
  assert.equal(rows[0].query, "merge");
  assert.ok(rows[0].n > 0);
  assert.equal(rows[1].record_id, "CD-054");
});

test("the phase agents' record_ actions sync the index once and read only approved delivery records", async () => {
  forgetIndexSync();
  const db = await emptyDatabase();
  await ensureSchema(db);
  const store = platformStore(db);
  let loads = 0;
  const loadSnapshot = async () => { loads += 1; return snapshot; };
  const search = await recordAction(store, { action: "record_search", query: "merge pull request" }, { sessionId: "s", loadSnapshot });
  assert.ok(search.hits.length > 0);
  assert.ok(search.hits.every((hit) => !hit.id.startsWith("ENG-") && hit.id !== "CD-054"), "platform records stay out");
  const catalogue = await recordAction(store, { action: "record_catalogue", phase: "srs" }, { loadSnapshot });
  assert.match(catalogue.catalogue, /STD-GOV-001/);
  assert.equal((await recordAction(store, { action: "record_get", recordId: "ENG-001" }, { loadSnapshot })).found, false);
  const proposed = await recordAction(store, { action: "record_propose", proposalKind: "new", title: "A new default", body: "Text.", reason: "Asked twice." }, { loadSnapshot, proposedBy: "phase agent for p" });
  assert.equal(proposed.proposed, true);
  assert.equal(loads, 1, "the snapshot is synced once per instance");
  assert.equal((await db.query("select count(*)::int as n from knowledge_index_builds", [])).rows[0].n, 1);
  forgetIndexSync();
});

test("scripts/kb.mjs runs the same subcommands over a store", async () => {
  const { db } = await indexed();
  const store = platformStore(db);
  const out = [];
  await runKb(["search", "spend", "cap", "--role", "platform", "--limit", "2"], { store, out: (text) => out.push(text) });
  assert.equal(JSON.parse(out.pop()).hits[0].id, "CD-052");
  await runKb(["catalogue", "--role", "platform"], { store, out: (text) => out.push(text) });
  assert.match(out.pop(), /^standard:\n- ENG-001 /);
  await runKb(["get", "CD-054"], { store, out: (text) => out.push(text) });
  assert.equal(JSON.parse(out.pop()).id, "CD-054");
  await assert.rejects(runKb(["nonsense"], { store }), /usage/);
});
