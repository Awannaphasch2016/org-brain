// The company's decisions in the platform's database (CD-071, migration 055).
// Each decision file in knowledge/decisions/ is imported as a version: its
// text verbatim, and the fields that choose which phase agent gets it. A phase
// agent is given the same decisions from here as from the files today:
// approved, for delivery work, tagged for its phase or for all phases
// (scripts/knowledge-entries.mjs packagedEntries; tests/decisions.test.mjs
// proves the two agree).
import { createHash } from "node:crypto";
import { readFrontMatter } from "./front-matter.mjs";
import { UNKNOWN, VOCABULARY } from "./vocabulary.mjs";

export const DECISION_ID = /^CD-\d{3}$/;
export const DECISION_STATUSES = Object.freeze(VOCABULARY.decisionStatus.values.filter((value) => value !== UNKNOWN));
export const DECISION_AUDIENCES = Object.freeze(["delivery", "platform"]);

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

// A decision file's text -> what is imported. Throws an Error that says what
// to fix in the file.
export function decisionFromFile(fileName, text) {
  const path = `decisions/${fileName}`;
  const { data } = readFrontMatter(text, `knowledge/${path}`);
  const where = `knowledge/${path}`;
  if (!DECISION_ID.test(data.id ?? "")) throw new Error(`${where}: id must be CD-nnn`);
  if (fileName !== `${data.id}.md`) throw new Error(`${where}: the file must be named ${data.id}.md, after its id`);
  if (data.class !== "decision") throw new Error(`${where}: class must be decision`);
  if (!data.title) throw new Error(`${where}: has no title`);
  if (!DECISION_STATUSES.includes(data.status)) throw new Error(`${where}: status must be one of ${DECISION_STATUSES.join(", ")}`);
  if (!DECISION_AUDIENCES.includes(data.audience)) throw new Error(`${where}: audience must be one of ${DECISION_AUDIENCES.join(", ")}`);
  if (!Array.isArray(data.phases)) throw new Error(`${where}: phases must be a list, such as [all] or []`);
  return { id: data.id, title: data.title, status: data.status, audience: data.audience, phases: data.phases, path, text, sha256: sha256(text) };
}

// A decision file's text marked superseded by another decision: its status
// line becomes superseded and supersededBy is added after decidedBy (or
// after status), as in the files superseded by hand before CD-071 step 3.
// Nothing else in the text changes.
export function supersededText(text, byId) {
  const lines = String(text).split("\n");
  const end = lines.indexOf("---", 1);
  if (lines[0] !== "---" || end < 0) throw new Error("the decision file has no front matter");
  const statusAt = lines.findIndex((line, i) => i < end && /^status:/.test(line));
  if (statusAt < 0) throw new Error("the decision file has no status line");
  if (lines.slice(1, end).some((line) => /^supersededBy:/.test(line))) throw new Error("the decision file already names supersededBy");
  lines[statusAt] = "status: superseded";
  const decidedAt = lines.findIndex((line, i) => i < end && /^decidedBy:/.test(line));
  lines.splice((decidedAt >= 0 ? decidedAt : statusAt) + 1, 0, `supersededBy: ${byId}`);
  return lines.join("\n");
}

// The statements that import one decision: its row once, and a new version
// only when its text differs from the current one, so importing the same
// files again adds nothing.
export function decisionStatements(decision, actedForId) {
  return [
    { text: "insert into decisions (id) values ($1) on conflict (id) do nothing", params: [decision.id] },
    {
      text: `insert into decision_versions (decision_id, version, title, status, audience, phases, path, source_text, content_sha256, acted_for_id)
             select $1, coalesce((select max(version) from decision_versions where decision_id = $1), 0) + 1, $2, $3, $4, $5, $6, $7, $8, $9
              where not exists (select 1 from decisions_current where decision_id = $1 and content_sha256 = $8)`,
      params: [decision.id, decision.title, decision.status, decision.audience, decision.phases, decision.path, decision.text, decision.sha256, actedForId],
    },
  ];
}

// The current version of every decision.
export async function currentDecisions(db) {
  const { rows } = await db.query("select decision_id, version, title, status, audience, phases, path, source_text, content_sha256, recorded_at from decisions_current order by decision_id", []);
  return rows;
}

// What a phase agent is given: approved decisions for delivery work, tagged
// for its phase or for all phases (phase null: every approved delivery
// decision). Each as { id, version, path, text }, sorted by id.
export async function decisionsForPhase(db, phase = null) {
  const { rows } = await db.query(
    `select decision_id as id, version, path, source_text as text from decisions_current
      where status = 'approved' and audience = 'delivery'
        and ($1::text is null or 'all' = any(phases) or $1::text = any(phases))
      order by decision_id`,
    [phase],
  );
  return rows;
}

// A run's company knowledge with its decisions from the database (CD-071
// step 2): the packaged files without their decisions/ copies, and the
// decisions the database gives the run's phase, at the same paths. Throws
// when the database has no decisions at all, so a run never starts without
// them because the import was never run.
export async function knowledgeWithDecisions(db, packaged, phase) {
  const { rows } = await db.query("select count(*)::int as n from decisions_current", []);
  if (!rows[0] || rows[0].n === 0) throw new Error("the company's decisions are not in the database yet: run `node scripts/ob.mjs decisions import`");
  const decisions = await decisionsForPhase(db, phase);
  const files = [...(packaged ?? []).filter((file) => !file.path.startsWith("decisions/")), ...decisions.map((row) => ({ path: `decisions/${row.id}.md`, content: row.text }))];
  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return { files, decisions: decisions.map((row) => ({ id: row.id, version: row.version })) };
}

// Records which version of each decision a run of the step runner was given.
export async function recordRunDecisions(db, stepRunId, decisions) {
  if (decisions.length === 0) return;
  await db.query(
    `insert into step_run_decisions (step_run_id, decision_id, version)
     select $1, d.id, d.version from unnest($2::text[], $3::int[]) as d(id, version)
     on conflict do nothing`,
    [stepRunId, decisions.map((d) => d.id), decisions.map((d) => d.version)],
  );
}
