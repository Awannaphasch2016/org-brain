// W1-5, the run record with a typed outcome: why a run or loop stopped, in
// one closed set (VOCABULARY.stopReason, foundations F5), and the
// non-claimant's verdict where there is one (VOCABULARY.judgment, F1).
//
// Org Brain had six end vocabularies for runs and loops, each its own words.
// Each is mapped here, once; the runs table, its backfill and its writers
// take the mapping from this file (the SQL below is generated from it), so
// there is one source. A word a vocabulary does not list maps to `unknown`,
// never to a success such as `verified`. Ending is not finishing: only a
// judge other than the run itself makes `verified`, so a step run or a
// design run that reported is waiting for a person's decision
// (`needs_decision`), not verified.
import { UNKNOWN, valuesOf } from "./vocabulary.mjs";

// running: the words that mean the run has not stopped (no stop reason yet).
// ends: each word that means it stopped, with why.
// verdicts: the non-claimant's verdict the word carries, where it carries one.
export const RUN_END_VOCABULARIES = Object.freeze({
  stepRun: Object.freeze({
    where: "step_runs.status (lib/step-runs.mjs, the Karant step runner)",
    running: Object.freeze(["started", "inputs-read"]),
    ends: Object.freeze({
      questions: "needs_answer",
      reported: "needs_decision",
      "handed-over": "needs_decision",
      failed: "incomplete",
      "timed-out": "budget_exhausted",
      "not-started": "blocked",
      disconnected: "interrupted",
      replaced: "outdated",
      // W2-3: the spend cap stopped the run before it started.
      "over-budget": "budget_exhausted",
    }),
    verdicts: Object.freeze({}),
  }),
  designRun: Object.freeze({
    where: "design_runs.status (lib/design-runs.mjs, the designer)",
    running: Object.freeze(["started", "inputs-read"]),
    ends: Object.freeze({
      reported: "needs_decision",
      failed: "incomplete",
      "timed-out": "budget_exhausted",
      "not-started": "blocked",
      disconnected: "interrupted",
      "over-budget": "budget_exhausted",
    }),
    verdicts: Object.freeze({}),
  }),
  intelligentUnit: Object.freeze({
    where: "result.status of runIntelligentUnit (lib/intelligent-unit.mjs), also run_events unit.stopped outcome",
    running: Object.freeze([]),
    ends: Object.freeze({ accepted: "verified", escalated: "needs_decision", failed: "incomplete" }),
    verdicts: Object.freeze({ accepted: "pass", escalated: "fail", failed: "cannot_judge" }),
  }),
  gradeRefineLoop: Object.freeze({
    where: "status of runGradeRefineLoop (lib/grade-refine-loop.mjs)",
    running: Object.freeze([]),
    ends: Object.freeze({ passed: "verified", "below-threshold": "incomplete", failed: "cannot_judge" }),
    verdicts: Object.freeze({ passed: "pass", "below-threshold": "fail", failed: "cannot_judge" }),
  }),
  phaseToolResult: Object.freeze({
    where: "status a phase agent's loop tool returns (run_srs_unit, run_architecture_unit, run_web_design_spec_loop, run_uiux_build)",
    running: Object.freeze([]),
    ends: Object.freeze({
      "all-criteria-met": "verified",
      "all-metrics-met": "verified",
      "criteria-below-threshold": "incomplete",
      "metrics-below-threshold": "incomplete",
    }),
    verdicts: Object.freeze({ "all-criteria-met": "pass", "all-metrics-met": "pass", "criteria-below-threshold": "fail", "metrics-below-threshold": "fail" }),
  }),
  // A subagent's own word that it is done is a claim nobody judged.
  runCrewMember: Object.freeze({
    where: "a run crew member's state (TEAM_STATES, lib/run-team.mjs)",
    running: Object.freeze(["running"]),
    ends: Object.freeze({ done: "cannot_judge", failed: "incomplete" }),
    verdicts: Object.freeze({}),
  }),
});

// The kinds of run the runs table holds, and the table each came from.
export const RUN_SOURCES = Object.freeze({
  step_runs: Object.freeze({ kind: "step", vocabulary: "stepRun" }),
  design_runs: Object.freeze({ kind: "design", vocabulary: "designRun" }),
});

const vocabularyOf = (name) => {
  const entry = RUN_END_VOCABULARIES[name];
  if (!entry) throw new Error(`run-outcome: no end vocabulary named ${name}`);
  return entry;
};

/** True while the word means the run has not stopped. */
export function isRunning(vocabulary, word) {
  return vocabularyOf(vocabulary).running.includes(word);
}

/** Why the run stopped: null while it runs, `unknown` for a word nobody mapped. */
export function stopReasonOf(vocabulary, word) {
  const entry = vocabularyOf(vocabulary);
  if (entry.running.includes(word)) return null;
  return Object.hasOwn(entry.ends, word) ? entry.ends[word] : UNKNOWN;
}

/** The verdict the word carries, or null when it carries none. */
export function verdictOf(vocabulary, word) {
  const entry = vocabularyOf(vocabulary);
  return Object.hasOwn(entry.verdicts, word) ? entry.verdicts[word] : null;
}

/** "running" or "stopped": the runs table's status for the word. */
export function runStatusOf(vocabulary, word) {
  return isRunning(vocabulary, word) ? "running" : "stopped";
}

// Every mapping names words of the closed sets only (checked at load).
for (const [name, entry] of Object.entries(RUN_END_VOCABULARIES)) {
  for (const reason of Object.values(entry.ends)) if (!valuesOf("stopReason").includes(reason)) throw new Error(`run-outcome: ${name} maps to ${reason}, not a stop reason`);
  for (const verdict of Object.values(entry.verdicts)) if (!valuesOf("judgment").includes(verdict)) throw new Error(`run-outcome: ${name} gives ${verdict}, not a judgment`);
}

// --- SQL, generated from the tables above ----------------------------------
const literal = (value) => `'${String(value).replace(/'/g, "''")}'`;

/** A SQL expression: the stop reason of the status in `column` (null while running). */
export function stopReasonSql(vocabulary, column) {
  const entry = vocabularyOf(vocabulary);
  const running = entry.running.length ? `when ${column} in (${entry.running.map(literal).join(", ")}) then null ` : "";
  const ends = Object.entries(entry.ends).map(([word, reason]) => `when ${column} = ${literal(word)} then ${literal(reason)}`).join(" ");
  return `(case ${running}${ends} else ${literal(UNKNOWN)} end)`;
}

/** A SQL expression: 'running' or 'stopped' for the status in `column`. */
export function runStatusSql(vocabulary, column) {
  const entry = vocabularyOf(vocabulary);
  if (!entry.running.length) return "'stopped'";
  return `(case when ${column} in (${entry.running.map(literal).join(", ")}) then 'running' else 'stopped' end)`;
}

/**
 * One statement that writes a legacy run row into runs, or brings its runs
 * row up to date: status, stop reason and end time follow the legacy row.
 * $1: the legacy row's id. ended: the SQL for the end time of a row that
 * stopped (the backfill knows only reported_at; a writer knows now()).
 * $2/$3 (live only): parent run id and request trace id, kept once set.
 * The run's identity (id, kind, start, parent, request trace id) is never changed.
 * requestTraceColumn: the runs column that holds the request trace id. It was
 * correlation_id until migration 048 renamed it (CD-056); migration 041 still
 * passes the old name so that it writes what it always wrote.
 */
export function syncRunSql(table, { ended = "now()", live = true, requestTraceColumn = "request_trace_id" } = {}) {
  const source = RUN_SOURCES[table];
  if (!source) throw new Error(`run-outcome: no run source ${table}`);
  const status = runStatusSql(source.vocabulary, "s.status");
  const reason = stopReasonSql(source.vocabulary, "s.status");
  const parent = live ? "(select r.id from runs r where r.id = $2::uuid)" : "null::uuid";
  if (!/^[a-z_]+$/.test(requestTraceColumn)) throw new Error(`run-outcome: no column ${requestTraceColumn}`);
  const requestTrace = live ? `coalesce(nullif($3::text, ''), (select r.${requestTraceColumn} from runs r where r.id = $2::uuid))` : "null::text";
  return `insert into runs (id, kind, org_id, project_id, project_key, stage, started_as, status, stop_reason, parent_run_id, ${requestTraceColumn}, legacy_table, legacy_id, legacy_status, started_at, ended_at)
    select s.id, ${literal(source.kind)}, p.org_id, s.project_id, s.project_key, ${table === "step_runs" ? "s.stage" : "'uiux'"}, s.kind,
           ${status}, ${reason}, ${parent}, ${requestTrace}, ${literal(table)}, s.id, s.status, s.started_at,
           case when ${status} = 'stopped' then ${ended} end
      from ${table} s left join projects p on p.id = s.project_id
     where ${live ? "s.id = $1::uuid" : "true"}
    on conflict ${live ? `(id) do update set
       status = excluded.status, stop_reason = excluded.stop_reason, legacy_status = excluded.legacy_status,
       ended_at = case when excluded.status = 'running' then null else coalesce(runs.ended_at, excluded.ended_at) end,
       project_id = coalesce(runs.project_id, excluded.project_id), org_id = coalesce(runs.org_id, excluded.org_id)
     where runs.legacy_status is distinct from excluded.legacy_status or runs.project_id is null` : "do nothing"}`;
}
