// Plan W2-5: `ob experiments record --file <record.json>` writes one
// experiment to the experiments database (experiments/schema.sql,
// experiments/README.md) in one transaction: the experiment, its arms and
// metrics, and any evidence, results and findings. It only adds: an
// experiment that is already recorded is refused, and nothing is changed or
// deleted. --dry-run checks the record and prints the SQL without connecting
// anywhere; the SQL is not committed, the database is the record (L-113).
//
// The record (JSON):
//   experiment  { id, name, purpose, methodology, hypothesis_id?, hypothesis?, research_question?,
//                 configuration? (with judge when hypothesis_id is set), status?, conclusion?, owner?, links?, tags?,
//                 started_at?, ended_at? }
//   arms        [{ key, label, role?, configuration?, status?, status_reason? }]
//   metrics     [{ key, name, direction, unit?, description?, primary_metric? }]
//   evidence    [{ title, kind, arm?, url?, detail? }]       titles unique
//   results     [{ arm, metric, value? | value_text?, evidence? (a title), note? }]
//   findings    [{ kind, statement, arm?, evidence? ([titles]) }]
import { HASH } from "./prompts.mjs";
import { CommandError } from "./db.mjs";

const ID = /^[a-z0-9][a-z0-9-]*$/;
const METRIC_KEY = /^[a-z0-9][a-z0-9_]*$/;
const EXPERIMENT_STATUS = ["planned", "running", "concluded", "abandoned"];
const ARM_ROLE = ["candidate", "baseline", "control"];
const ARM_STATUS = ["planned", "running", "completed", "failed", "dropped"];
const DIRECTION = ["higher_is_better", "lower_is_better", "informational"];
const EVIDENCE_KIND = ["figma", "pull_request", "issue_comment", "slack_thread", "query", "log", "document", "screenshot", "other"];
const FINDING_KIND = ["observation", "conclusion", "limitation", "follow_up"];

const JUDGE_KIND = ["code", "jev", "model", "person"];
// The version of experiments/PROTOCOL.md that experiments are run under now
// (its "Versions" section). An experiment that tests a hypothesis records
// the version it followed as configuration.protocol_version; one with none
// was run under version 1. Raise it only when a change to the protocol would
// change how a result is judged or trusted.
export const PROTOCOL_VERSION = 2;
const bad = (message) => new CommandError("invalid_input", `experiment record: ${message}`);
// configuration.judge: { kind, what }, required for an experiment that tests
// a hypothesis (experiments/PROTOCOL.md, "The judge").
function judgeOf(configuration) {
  const judge = configuration?.judge;
  const how = `experiment.configuration.judge must say who judges each case: { "kind": one of ${JUDGE_KIND.join(", ")}, "what": "..." } (experiments/PROTOCOL.md, "The judge")`;
  if (!judge || typeof judge !== "object" || !JUDGE_KIND.includes(judge.kind) || typeof judge.what !== "string" || !judge.what.trim()) throw bad(how);
  return judge;
}
const need = (value, what) => {
  if (typeof value !== "string" || value.trim() === "") throw bad(`${what} is required`);
  return value.trim();
};
const maybe = (value) => (value === undefined || value === null || String(value).trim() === "" ? null : String(value));
const oneOf = (value, list, what, fallback) => {
  const out = value ?? fallback;
  if (!list.includes(out)) throw bad(`${what} must be one of ${list.join(", ")}`);
  return out;
};
const time = (value, what) => {
  if (value === undefined || value === null) return null;
  const at = new Date(value);
  if (Number.isNaN(at.getTime())) throw bad(`${what} is not a time`);
  return at.toISOString();
};
// A number from the file, or null when it is left out. Anything that is not a
// number or a written number (a blank, true, a list) is NaN, which every
// caller refuses: Number() alone would record a blank score or cost as 0.
const numberOf = (value) => {
  if (value === undefined || value === null) return null;
  if (typeof value === "number") return value;
  return typeof value === "string" && value.trim() !== "" ? Number(value) : Number.NaN;
};
const list = (value, what) => {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw bad(`${what} must be a list`);
  return value;
};

// The record, checked: every reference names something the record declares.
export function checkRecord(input) {
  if (!input || typeof input !== "object") throw bad("not a JSON object");
  const e = input.experiment ?? {};
  const id = need(e.id, "experiment.id");
  if (!ID.test(id)) throw bad("experiment.id must be lowercase letters, digits and dashes");
  const experiment = {
    id,
    name: need(e.name, "experiment.name"),
    purpose: need(e.purpose, "experiment.purpose"),
    // The hypothesis it tests (experiments/PROTOCOL.md): recorded first with
    // ob hypotheses new. hypothesis is the older free text.
    hypothesis_id: maybe(e.hypothesis_id),
    hypothesis: maybe(e.hypothesis),
    research_question: maybe(e.research_question),
    methodology: need(e.methodology, "experiment.methodology"),
    configuration: e.configuration ?? {},
    status: oneOf(e.status, EXPERIMENT_STATUS, "experiment.status", "planned"),
    conclusion: maybe(e.conclusion),
    owner: maybe(e.owner),
    links: list(e.links, "experiment.links"),
    tags: list(e.tags, "experiment.tags").map(String),
    started_at: time(e.started_at, "experiment.started_at"),
    ended_at: time(e.ended_at, "experiment.ended_at"),
  };
  if (experiment.hypothesis_id !== null && !ID.test(experiment.hypothesis_id)) throw bad("experiment.hypothesis_id is a hypothesis's id, lowercase letters, digits and dashes (ob hypotheses list)");
  // Owner, 21 Dec 2026 (CD-070; experiments/PROTOCOL.md, "The judge"): an experiment
  // that tests a hypothesis names who judges each case's outcome.
  if (experiment.hypothesis_id !== null) judgeOf(experiment.configuration);
  // ...and the version of the protocol it followed, the current one, so a
  // later reader knows which rules its result was held to.
  if (experiment.hypothesis_id !== null && experiment.configuration?.protocol_version !== PROTOCOL_VERSION) {
    throw bad(`experiment.configuration.protocol_version must be ${PROTOCOL_VERSION}, the version of experiments/PROTOCOL.md experiments are run under now (got ${JSON.stringify(experiment.configuration?.protocol_version ?? null)})`);
  }
  const arms = list(input.arms, "arms").map((arm, i) => {
    const key = need(arm?.key, `arms[${i}].key`);
    if (!ID.test(key)) throw bad(`arms[${i}].key must be lowercase letters, digits and dashes`);
    return { key, label: need(arm.label, `arms[${i}].label`), role: oneOf(arm.role, ARM_ROLE, `arms[${i}].role`, "candidate"), configuration: arm.configuration ?? {}, status: oneOf(arm.status, ARM_STATUS, `arms[${i}].status`, "planned"), status_reason: maybe(arm.status_reason) };
  });
  const metrics = list(input.metrics, "metrics").map((metric, i) => {
    const key = need(metric?.key, `metrics[${i}].key`);
    if (!METRIC_KEY.test(key)) throw bad(`metrics[${i}].key must be lowercase letters, digits and underscores`);
    return { key, name: need(metric.name, `metrics[${i}].name`), unit: maybe(metric.unit), direction: oneOf(metric.direction, DIRECTION, `metrics[${i}].direction`), description: maybe(metric.description), primary_metric: metric.primary_metric === true };
  });
  const armKeys = new Set(arms.map((arm) => arm.key));
  const metricKeys = new Set(metrics.map((metric) => metric.key));
  if (armKeys.size !== arms.length) throw bad("two arms have the same key");
  if (metricKeys.size !== metrics.length) throw bad("two metrics have the same key");
  const armOf = (key, what) => {
    if (key === undefined || key === null) return null;
    if (!armKeys.has(key)) throw bad(`${what} names arm "${key}", which the record does not declare`);
    return key;
  };
  const evidence = list(input.evidence, "evidence").map((item, i) => ({ title: need(item?.title, `evidence[${i}].title`), kind: oneOf(item.kind, EVIDENCE_KIND, `evidence[${i}].kind`), arm: armOf(item.arm, `evidence[${i}]`), url: maybe(item.url), detail: maybe(item.detail) }));
  const titles = new Set(evidence.map((item) => item.title));
  if (titles.size !== evidence.length) throw bad("two pieces of evidence have the same title");
  const evidenceOf = (title, what) => {
    if (title === undefined || title === null) return null;
    if (!titles.has(title)) throw bad(`${what} names evidence "${title}", which the record does not declare`);
    return title;
  };
  const seen = new Set();
  const results = list(input.results, "results").map((result, i) => {
    const arm = armOf(need(result?.arm, `results[${i}].arm`), `results[${i}]`);
    const metric = need(result.metric, `results[${i}].metric`);
    if (!metricKeys.has(metric)) throw bad(`results[${i}] names metric "${metric}", which the record does not declare`);
    if (seen.has(`${arm} ${metric}`)) throw bad(`two results for arm ${arm} and metric ${metric}`);
    seen.add(`${arm} ${metric}`);
    const value = numberOf(result.value);
    if (value !== null && !Number.isFinite(value)) throw bad(`results[${i}].value is not a number`);
    const valueText = maybe(result.value_text);
    if (value === null && valueText === null) throw bad(`results[${i}] needs a value or a value_text`);
    return { arm, metric, value, value_text: valueText, evidence: evidenceOf(result.evidence, `results[${i}]`), note: maybe(result.note) };
  });
  const findings = list(input.findings, "findings").map((finding, i) => ({ kind: oneOf(finding?.kind, FINDING_KIND, `findings[${i}].kind`), statement: need(finding.statement, `findings[${i}].statement`), arm: armOf(finding.arm, `findings[${i}]`), evidence: list(finding.evidence, `findings[${i}].evidence`).map((title) => evidenceOf(title, `findings[${i}]`)) }));
  return { experiment, arms, metrics, evidence, results, findings };
}

const json = (value) => JSON.stringify(value);
const ARM = "(select id from experiment_arms where experiment_id = $1 and key = $2)";

// The statements, in order; each stands alone (the ids it needs are read
// by key), so they can be sent as one transaction.
export function recordStatements(record) {
  const e = record.experiment;
  const out = [{
    text: `insert into experiments (id, name, purpose, hypothesis, research_question, methodology, configuration, status, conclusion, owner, links, tags, started_at, ended_at, hypothesis_id)
           values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11::jsonb, array(select jsonb_array_elements_text($12::jsonb)), $13::timestamptz, $14::timestamptz, $15)`,
    params: [e.id, e.name, e.purpose, e.hypothesis, e.research_question, e.methodology, json(e.configuration), e.status, e.conclusion, e.owner, json(e.links), json(e.tags), e.started_at, e.ended_at, e.hypothesis_id],
  }];
  for (const arm of record.arms) {
    out.push({ text: "insert into experiment_arms (experiment_id, key, label, role, configuration, status, status_reason) values ($1, $2, $3, $4, $5::jsonb, $6, $7)", params: [e.id, arm.key, arm.label, arm.role, json(arm.configuration), arm.status, arm.status_reason] });
  }
  for (const metric of record.metrics) {
    out.push({ text: "insert into experiment_metrics (experiment_id, key, name, unit, direction, description, primary_metric) values ($1, $2, $3, $4, $5, $6, $7)", params: [e.id, metric.key, metric.name, metric.unit, metric.direction, metric.description, metric.primary_metric] });
  }
  for (const item of record.evidence) {
    out.push({ text: `insert into experiment_evidence (experiment_id, arm_id, kind, title, url, detail) values ($1, ${ARM}, $3, $4, $5, $6)`, params: [e.id, item.arm, item.kind, item.title, item.url, item.detail] });
  }
  for (const result of record.results) {
    out.push({
      text: `insert into experiment_results (experiment_id, arm_id, metric_id, value, value_text, evidence_id, note)
             values ($1, ${ARM}, (select id from experiment_metrics where experiment_id = $1 and key = $3), $4::numeric, $5,
                     (select id from experiment_evidence where experiment_id = $1 and title = $6), $7)`,
      params: [e.id, result.arm, result.metric, result.value, result.value_text, result.evidence, result.note],
    });
  }
  for (const finding of record.findings) {
    out.push({
      text: `insert into experiment_findings (experiment_id, arm_id, kind, statement, evidence_ids)
             values ($1, ${ARM}, $3, $4, array(select id from experiment_evidence where experiment_id = $1 and title in (select jsonb_array_elements_text($5::jsonb)) order by id))`,
      params: [e.id, finding.arm, finding.kind, finding.statement, json(finding.evidence)],
    });
  }
  return out;
}

// A SQL literal, for the --dry-run text only (the write sends parameters).
function literal(value) {
  if (value === null || value === undefined) return "null";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
}

export function recordSql(statements) {
  const body = statements.map((statement) => `${statement.text.replace(/\$(\d+)/g, (_, n) => literal(statement.params[Number(n) - 1]))};`);
  return ["begin;", ...body, "commit;", ""].join("\n");
}

// What --file holds, parsed; `what` names it when the option is missing.
function jsonFile(raw, readFile, what) {
  const path = String(raw.options.file ?? "").trim();
  if (!path) throw new CommandError("invalid_input", `--file is required: ${what} as JSON`);
  try {
    return JSON.parse(readFile(path));
  } catch (error) {
    throw new CommandError("invalid_input", `--file could not be read as JSON: ${error instanceof Error ? error.message : error}`);
  }
}

export const experimentsRecord = Object.freeze({
  name: "experiments record",
  summary: "Record one experiment in the experiments database (adds only; an experiment already recorded is refused).",
  write: true,
  external: "experiments",
  options: [
    { name: "file", help: "the record, as JSON (see lib/commands/experiments.mjs)", required: true },
    { name: "dry-run", help: "check the record and print its SQL; write nothing", flag: true },
  ],
  parse(raw, { readFile }) {
    const input = jsonFile(raw, readFile, "the experiment record");
    const record = checkRecord(input);
    return { record, statements: recordStatements(record), dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ experiment: args.record.experiment.id, statements: args.statements.length, sql: recordSql(args.statements) }),
  action: () => "experiments.record",
  permission: () => "platform.record_experiment",
  subject: (args) => ({ experiment: args.record.experiment.id }),
  effect: "the experiment and its parts are added to the experiments database in one transaction",
  async check({ external }, args) {
    const found = (await external.query("select 1 from experiments where id = $1", [args.record.experiment.id])).rows.length > 0;
    if (found) return { code: "exists", message: `experiment ${args.record.experiment.id} is already recorded; a record is only added, never changed` };
    const hypothesis = args.record.experiment.hypothesis_id;
    if (hypothesis && !(await external.query("select 1 from hypotheses where id = $1", [hypothesis])).rows.length) return { code: "not_found", message: `hypothesis ${hypothesis} is not recorded: record it first with ob hypotheses new` };
    return null;
  },
  async apply(external, args) {
    await external.transaction(args.statements);
  },
  refusedBy(error) {
    return /duplicate key|already exists|unique/i.test(String(error?.message ?? "")) ? { code: "exists", message: "the experiment, or a part of it, is already recorded" } : null;
  },
  result: (args) => ({ recorded: { experiment: args.record.experiment.id, arms: args.record.arms.length, metrics: args.record.metrics.length, evidence: args.record.evidence.length, results: args.record.results.length, findings: args.record.findings.length } }),
});

// CD-064 (owner, 21 Dec 2026): an experiment, or one arm, found to have been
// run incorrectly is marked invalid, never deleted or changed: a new verdict
// in experiment_validity_events, with the reason, how to see it, the
// experiment that replaces it, the person it was decided for and when.
// Analysis reads usable_experiment_comparison, which leaves invalid arms out.
const REASON_KIND = ["setup", "methodology", "measurement", "data", "analysis"];
const VALIDITY_TEXT = 5000;

function validityArgs(raw, verdict) {
  const id = String(raw.positional?.[0] ?? "").trim();
  if (!ID.test(id)) throw new CommandError("invalid_input", "name the experiment: its id, such as graphify-code-graph-2026-12");
  const arm = raw.options.arm === undefined ? null : String(raw.options.arm).trim();
  if (arm !== null && !ID.test(arm)) throw new CommandError("invalid_input", `--arm is an arm's key (not "${arm}")`);
  const text = (name) => {
    const value = String(raw.options[name] ?? "").trim();
    if (!value) throw new CommandError("invalid_input", `--${name} is required`);
    if (value.length > VALIDITY_TEXT) throw new CommandError("invalid_input", `--${name} is longer than ${VALIDITY_TEXT} characters`);
    return value;
  };
  const reasonKind = verdict === "invalid" ? oneOfOption(raw.options["reason-kind"], REASON_KIND, "--reason-kind") : null;
  const supersededBy = raw.options["superseded-by"] === undefined ? null : String(raw.options["superseded-by"]).trim();
  if (supersededBy !== null && !ID.test(supersededBy)) throw new CommandError("invalid_input", `--superseded-by is an experiment's id (not "${supersededBy}")`);
  if (supersededBy === id) throw new CommandError("invalid_input", "an experiment cannot replace itself");
  return { id, arm, verdict, reasonKind, reason: text("reason"), evidence: text("evidence"), supersededBy };
}

function oneOfOption(value, choices, what) {
  if (!choices.includes(value)) throw new CommandError("invalid_input", `${what} is one of: ${choices.join(", ")}`);
  return value;
}

const target = (args) => (args.arm ? `arm ${args.arm} of ${args.id}` : args.id);

async function validityProblem(external, args) {
  const found = await external.query("select 1 from experiments where id = $1", [args.id]);
  if (!found.rows.length) return { code: "not_found", message: `experiment ${args.id} is not recorded` };
  if (args.arm) {
    const arm = await external.query("select 1 from experiment_arms where experiment_id = $1 and key = $2", [args.id, args.arm]);
    if (!arm.rows.length) return { code: "not_found", message: `experiment ${args.id} has no arm ${args.arm}` };
  }
  if (args.supersededBy) {
    const next = await external.query("select 1 from experiments where id = $1", [args.supersededBy]);
    if (!next.rows.length) return { code: "not_found", message: `the replacing experiment ${args.supersededBy} is not recorded` };
  }
  const current = (await external.query("select verdict from experiment_validity where experiment_id = $1 and arm_key is not distinct from $2", [args.id, args.arm])).rows[0]?.verdict ?? "valid";
  if (current === args.verdict) return { code: "exists", message: `${target(args)} is already ${args.verdict}` };
  return null;
}

function validityCommand({ name, verdict, summary, effect }) {
  return Object.freeze({
    name,
    summary,
    write: true,
    external: "experiments",
    positional: ["experiment id"],
    options: [
      { name: "arm", help: "only this arm (its key); without it, the whole experiment" },
      ...(verdict === "invalid" ? [{ name: "reason-kind", help: `what was wrong: ${REASON_KIND.join(", ")}`, required: true }] : []),
      { name: "reason", help: verdict === "invalid" ? "why its results must not be used" : "why it is valid after all", required: true },
      { name: "evidence", help: "how anyone can see it: a link, or the check and its output", required: true },
      ...(verdict === "invalid" ? [{ name: "superseded-by", help: "the experiment that replaces it, run correctly" }] : []),
    ],
    parse: (raw) => validityArgs(raw, verdict),
    action: () => `experiments.${verdict === "invalid" ? "invalidate" : "reinstate"}`,
    permission: () => "platform.record_experiment",
    subject: (args) => ({ experiment: args.id, ...(args.arm ? { arm: args.arm } : {}), verdict }),
    effect,
    check: ({ external }, args) => validityProblem(external, args),
    async apply(external, args, { recordId, person }) {
      const forPrincipal = person?.externalId ? [person.provider, person.tenant, person.externalId].filter(Boolean).join(":") : "unknown";
      const rows = (await external.query(
        `insert into experiment_validity_events (experiment_id, arm_key, verdict, reason_kind, reason, evidence, superseded_by, for_principal, acted_for_id)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning recorded_at`,
        [args.id, args.arm, verdict, args.reasonKind, args.reason, args.evidence, args.supersededBy, forPrincipal, recordId],
      )).rows;
      args.recordedAt = new Date(rows[0].recorded_at).toISOString();
    },
    result: (args) => ({ [verdict === "invalid" ? "invalidated" : "reinstated"]: { experiment: args.id, arm: args.arm, reasonKind: args.reasonKind, supersededBy: args.supersededBy, at: args.recordedAt ?? null } }),
  });
}

export const experimentsInvalidate = validityCommand({
  name: "experiments invalidate",
  verdict: "invalid",
  summary: "Mark an experiment, or one arm, invalid: run incorrectly, so its results are not used. Kept, never deleted (CD-064).",
  effect: "a verdict of invalid is added to experiment_validity_events",
});

export const experimentsReinstate = validityCommand({
  name: "experiments reinstate",
  verdict: "valid",
  summary: "Mark an experiment, or one arm, valid again after it was found invalid by mistake (CD-064).",
  effect: "a verdict of valid is added to experiment_validity_events",
});

// CD-065 (owner, 21 Dec 2026): the single runs under an experiment's results,
// for routing a task to a model. The file is { "experiment": id, "runs": [...] }
// or a list of runs; each run names its arm and task. Added only: a run
// already recorded (same arm, task and repeat) is refused.
const RUN_OUTCOME = ["completed", "failed", "timed_out"];
const TASK = /^[a-z0-9][a-z0-9_.-]*$/;
const RUN_LIMIT = 5000;

const count = (value, what) => {
  const n = numberOf(value);
  if (n === null) return null;
  if (!Number.isInteger(n) || n < 0) throw bad(`${what} is a whole number of at least 0`);
  return n;
};

export function checkRuns(input) {
  const experiment = need(input?.experiment, "experiment");
  if (!ID.test(experiment)) throw bad(`experiment is an experiment's id (not "${experiment}")`);
  const runs = list(input.runs, "runs");
  if (runs.length === 0) throw bad("the file holds no run");
  if (runs.length > RUN_LIMIT) throw bad(`at most ${RUN_LIMIT} runs at a time`);
  const seen = new Set();
  return {
    experiment,
    runs: runs.map((run, i) => {
      const at = `runs[${i}]`;
      const arm = need(run?.arm, `${at}.arm`);
      if (!ID.test(arm)) throw bad(`${at}.arm is an arm's key (not "${arm}")`);
      const task = need(run.task, `${at}.task`);
      if (!TASK.test(task)) throw bad(`${at}.task is lowercase letters, digits, dots, dashes and underscores (not "${task}")`);
      const repeat = count(run.repeat ?? 1, `${at}.repeat`);
      if (repeat < 1) throw bad(`${at}.repeat starts at 1`);
      const key = `${arm} ${task} ${repeat}`;
      if (seen.has(key)) throw bad(`two runs for arm ${arm}, task ${task}, repeat ${repeat}`);
      seen.add(key);
      const score = numberOf(run.score);
      if (score !== null && !(score >= 0 && score <= 1)) throw bad(`${at}.score is from 0 to 1`);
      const grader = maybe(run.grader);
      if (score !== null && grader === null) throw bad(`${at} has a score: name its grader`);
      const graderPrompt = maybe(run.grader_prompt);
      if (graderPrompt !== null && !HASH.test(graderPrompt)) throw bad(`${at}.grader_prompt is the 64-character hash ob prompts record printed (not "${graderPrompt}")`);
      if (graderPrompt !== null && score === null) throw bad(`${at} names a grader_prompt but has no score`);
      const cost = numberOf(run.cost_usd);
      if (cost !== null && !(cost >= 0)) throw bad(`${at}.cost_usd is a number of at least 0`);
      return {
        arm, task, repeat,
        model: need(run.model, `${at}.model`),
        vendor: maybe(run.vendor),
        outcome: oneOf(run.outcome, RUN_OUTCOME, `${at}.outcome`, "completed"),
        input_tokens: count(run.input_tokens, `${at}.input_tokens`),
        output_tokens: count(run.output_tokens, `${at}.output_tokens`),
        cache_read_tokens: count(run.cache_read_tokens, `${at}.cache_read_tokens`),
        cache_write_tokens: count(run.cache_write_tokens, `${at}.cache_write_tokens`),
        cost_usd: cost,
        duration_ms: count(run.duration_ms, `${at}.duration_ms`),
        turns: count(run.turns, `${at}.turns`),
        score, grader, grader_prompt: graderPrompt,
        detail: run.detail && typeof run.detail === "object" ? run.detail : {},
        evidence: maybe(run.evidence),
        run_at: time(run.run_at, `${at}.run_at`),
      };
    }),
  };
}

export function runStatements({ experiment, runs }) {
  return runs.map((run) => ({
    text: `insert into experiment_runs (experiment_id, arm_key, task_key, repeat, model, vendor, outcome, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd, duration_ms, turns, score, grader, grader_prompt, detail, evidence, run_at)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::numeric, $13, $14, $15::numeric, $16, $17, $18::jsonb, $19, $20::timestamptz)`,
    params: [experiment, run.arm, run.task, run.repeat, run.model, run.vendor, run.outcome, run.input_tokens, run.output_tokens, run.cache_read_tokens, run.cache_write_tokens, run.cost_usd, run.duration_ms, run.turns, run.score, run.grader, run.grader_prompt, json(run.detail), run.evidence, run.run_at],
  }));
}

export const experimentsRuns = Object.freeze({
  name: "experiments runs",
  summary: "Add an experiment's single runs (one task, one arm, one repeat each) to the experiments database (CD-065). Adds only.",
  write: true,
  external: "experiments",
  options: [
    { name: "file", help: "the runs, as JSON: { experiment, runs: [{ arm, task, repeat, model, ... }] } (see lib/commands/experiments.mjs)", required: true },
    { name: "dry-run", help: "check the runs and print their SQL; write nothing", flag: true },
  ],
  parse(raw, { readFile }) {
    const input = jsonFile(raw, readFile, "the runs");
    const checked = checkRuns(input);
    return { ...checked, statements: runStatements(checked), dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ experiment: args.experiment, runs: args.runs.length, sql: recordSql(args.statements) }),
  action: () => "experiments.record",
  permission: () => "platform.record_experiment",
  subject: (args) => ({ experiment: args.experiment, runs: args.runs.length }),
  effect: "the runs are added to experiment_runs in one transaction",
  async check({ external }, args) {
    if (!(await external.query("select 1 from experiments where id = $1", [args.experiment])).rows.length) return { code: "not_found", message: `experiment ${args.experiment} is not recorded: record it first with experiments record` };
    const arms = new Set((await external.query("select key from experiment_arms where experiment_id = $1", [args.experiment])).rows.map((row) => row.key));
    const missing = [...new Set(args.runs.map((run) => run.arm))].filter((arm) => !arms.has(arm));
    if (missing.length) return { code: "not_found", message: `experiment ${args.experiment} has no arm ${missing.join(", ")}` };
    // A model grader's prompt is part of what a score means: when the
    // experiment says a model judges its cases, a scored run names the
    // grader prompt that scored it (CD-078, docs/grader-prompt-versions.md).
    const judge = (await external.query("select configuration -> 'judge' ->> 'kind' as kind from experiments where id = $1", [args.experiment])).rows[0]?.kind ?? null;
    const unnamed = args.runs.filter((run) => run.score !== null && run.grader_prompt === null);
    if (judge === "model" && unnamed.length) return { code: "invalid_input", message: `experiment ${args.experiment} is judged by a model, so each scored run names its grader_prompt (store it first with ob prompts record); ${unnamed.length} do not, such as arm ${unnamed[0].arm}, task ${unnamed[0].task}, repeat ${unnamed[0].repeat}` };
    const hashes = [...new Set(args.runs.map((run) => run.grader_prompt).filter(Boolean))];
    const known = new Set(hashes.length ? (await external.query("select hash from grader_prompts where hash = any($1::text[])", [hashes])).rows.map((row) => row.hash) : []);
    const unknown = hashes.filter((hash) => !known.has(hash));
    if (unknown.length) return { code: "not_found", message: `no grader prompt is stored with hash ${unknown.join(", ")}: store it first with ob prompts record` };
    return null;
  },
  async apply(external, args) {
    await external.transaction(args.statements);
  },
  refusedBy(error) {
    return /duplicate key|already exists|unique/i.test(String(error?.message ?? "")) ? { code: "exists", message: "a run in the file is already recorded (same arm, task and repeat); a run is only added, never changed" } : null;
  },
  result: (args) => ({ recorded: { experiment: args.experiment, runs: args.runs.length } }),
});
