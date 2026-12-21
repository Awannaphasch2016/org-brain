// Owner, 21 Dec 2026 (CD-070, experiments/PROTOCOL.md): hypotheses in the
// experiments database. Every experiment tests one hypothesis written before
// any run; its status is computed from valid evidence (hypothesis_status in
// experiments/schema.sql), never set by hand. Commands only add rows:
//
//   hypotheses new --id --statement --subject --scope --predicts --refuted-if
//                  [--experiments <n>] [--acceptance all|majority] [--notes]
//                                       how many experiments test it and when
//                                       they count as a pass (default: one,
//                                       and all must pass); the scope records
//                                       the protocol version it is tested under
//   hypotheses list [--status <status>]
//   hypotheses show <id>                the hypothesis, its status and its evidence
//   hypotheses link <id> --finding <n> --stance supports|contradicts|qualifies|refutes [--note]
//   hypotheses rescope <id> --scope <json> --reason <text>
//                                       a new scope (new model version, changed
//                                       prompt): earlier evidence stops counting
//                                       and the hypothesis is stale until tested again
//
// Example:
//   ob hypotheses new --id attack-step-doer --subject "attack-the-conclusion step in a doer's prompt" \
//     --scope '{"model":"deepseek/deepseek-v4.1-flash-1017","prompt":"attack-v1"}' \
//     --statement "The attack step makes a doer check what actually runs before concluding" \
//     --predicts "boundary-awareness score rises by at least 20 points" \
//     --refuted-if "boundary-awareness score rises by less than 10 points"
import { CommandError } from "./db.mjs";
import { PROTOCOL_VERSION } from "./experiments.mjs";

const ID = /^[a-z0-9][a-z0-9-]*$/;
export const STANCES = Object.freeze(["supports", "contradicts", "qualifies", "refutes"]);
export const HYPOTHESIS_STATUSES = Object.freeze(["refuted", "stale", "contested", "supported", "inconclusive", "untested"]);
// When a hypothesis's experiments count as a pass (experiments/PROTOCOL.md,
// "When a hypothesis is supported"). "all" is the default: the owner cares
// more about reliability than speed (21 Dec 2026).
export const ACCEPTANCE = Object.freeze(["all", "majority"]);
const LIMIT = 2000;

const bad = (message) => new CommandError("invalid_input", message);

function idOf(value, what = "the hypothesis") {
  const id = String(value ?? "").trim();
  if (!ID.test(id)) throw bad(`name ${what}: its id, lowercase letters, digits and dashes, such as attack-step-doer (got "${id}")`);
  return id;
}

function text(value, option) {
  const out = String(value ?? "").trim();
  if (!out) throw bad(`--${option} is required (see ob help)`);
  if (out.length > LIMIT) throw bad(`--${option} is longer than ${LIMIT} characters`);
  return out;
}

function scopeOf(value) {
  const raw = text(value, "scope");
  let scope;
  try {
    scope = JSON.parse(raw);
  } catch {
    throw bad(`--scope is a JSON object of the conditions the hypothesis is claimed under, such as '{"model":"deepseek/deepseek-v4.1-flash-1017","prompt":"attack-v1"}' (got ${raw})`);
  }
  if (!scope || typeof scope !== "object" || Array.isArray(scope) || Object.keys(scope).length === 0) throw bad("--scope names at least one condition, such as the model");
  return scope;
}

async function exists(external, id) {
  return (await external.query("select 1 from hypotheses where id = $1", [id])).rows.length > 0;
}

const notFound = (id) => ({ code: "not_found", message: `hypothesis ${id} is not recorded; ob hypotheses list shows those that are` });

export const hypothesesNew = Object.freeze({
  name: "hypotheses new",
  summary: "Record a hypothesis before any run: subject, scope, prediction and what would refute it (experiments/PROTOCOL.md). Adds only.",
  write: true,
  external: "experiments",
  options: [
    { name: "id", help: "its id, such as attack-step-doer", required: true },
    { name: "statement", help: "the claim, in one sentence", required: true },
    { name: "subject", help: "what it is about: a phase agent, step, skill, prompt or hook", required: true },
    { name: "scope", help: `the conditions it is claimed under, as JSON: '{"model":"...","prompt":"..."}'`, required: true },
    { name: "predicts", help: "the expected effect on one named metric, with its size", required: true },
    { name: "refuted-if", help: "the result that would prove it wrong", required: true },
    { name: "experiments", help: "how many experiments test it (default 1)" },
    { name: "acceptance", help: `when they count as a pass: ${ACCEPTANCE.join(" or ")} (default all)` },
    { name: "notes", help: "anything else; say why, if the acceptance rule is majority" },
  ],
  parse(raw) {
    const o = raw.options;
    const planned = o.experiments === undefined ? 1 : Number(o.experiments);
    if (!Number.isInteger(planned) || planned < 1 || planned > 20) throw bad(`--experiments is how many experiments test it, 1 to 20 (got "${o.experiments}")`);
    const acceptance = o.acceptance ?? "all";
    if (!ACCEPTANCE.includes(acceptance)) throw bad(`--acceptance is one of: ${ACCEPTANCE.join(", ")} (got "${acceptance}")`);
    if (acceptance === "majority" && planned < 3) throw bad("--acceptance majority needs at least 3 experiments; with fewer, all must pass");
    if (acceptance === "majority" && o.notes === undefined) throw bad("--acceptance majority needs --notes saying why all need not pass");
    const scope = scopeOf(o.scope);
    return {
      id: idOf(o.id, "the hypothesis with --id"),
      statement: text(o.statement, "statement"),
      subject: text(o.subject, "subject"),
      scope: { ...scope, protocol: scope.protocol ?? PROTOCOL_VERSION },
      prediction: text(o.predicts, "predicts"),
      refutedIf: text(o["refuted-if"], "refuted-if"),
      notes: o.notes === undefined ? null : text(o.notes, "notes"),
      planned,
      acceptance,
    };
  },
  action: () => "experiments.record",
  permission: () => "platform.record_experiment",
  subject: (args) => ({ hypothesis: args.id }),
  effect: "the hypothesis is added to the experiments database",
  async check({ external }, args) {
    return (await exists(external, args.id)) ? { code: "exists", message: `hypothesis ${args.id} is already recorded; a hypothesis is only added. For a new scope use ob hypotheses rescope` } : null;
  },
  async apply(external, args) {
    await external.query(
      "insert into hypotheses (id, statement, subject, scope, prediction, refuted_if, notes, experiments_planned, acceptance) values ($1, $2, $3, $4::jsonb, $5, $6, $7, $8, $9)",
      [args.id, args.statement, args.subject, JSON.stringify(args.scope), args.prediction, args.refutedIf, args.notes, args.planned, args.acceptance],
    );
  },
  refusedBy: (error) => (/duplicate key|unique/i.test(String(error?.message ?? "")) ? { code: "exists", message: "the hypothesis is already recorded" } : null),
  result: (args) => ({ recorded: { hypothesis: args.id } }),
});

const statusRow = (row) => ({
  id: row.hypothesis_id,
  status: row.status,
  statement: row.statement,
  subject: row.subject,
  scope: row.scope,
  predicts: row.prediction,
  refutedIf: row.refuted_if,
  evidence: { supports: Number(row.supports), contradicts: Number(row.contradicts), qualifies: Number(row.qualifies), refutes: Number(row.refutes) },
  acceptance: { rule: row.acceptance, planned: Number(row.experiments_planned), tested: Number(row.experiments_tested), passed: Number(row.experiments_passed) },
  lastEvidenceAt: row.last_evidence_at ? new Date(row.last_evidence_at).toISOString() : null,
  scopeChangedAt: row.scope_changed_at ? new Date(row.scope_changed_at).toISOString() : null,
});

export const hypothesesList = Object.freeze({
  name: "hypotheses list",
  summary: "List the hypotheses and the status their valid evidence gives each.",
  write: false,
  external: "experiments",
  options: [{ name: "status", help: `only this status: ${HYPOTHESIS_STATUSES.join(", ")}` }],
  parse(raw) {
    const status = raw.options.status;
    if (status !== undefined && !HYPOTHESIS_STATUSES.includes(status)) throw bad(`--status is one of: ${HYPOTHESIS_STATUSES.join(", ")} (got "${status}")`);
    return { status: status ?? null };
  },
  async read(_db, args, { external }) {
    const { rows } = await external.query("select * from hypothesis_status where ($1::text is null or status = $1) order by hypothesis_id", [args.status]);
    return { hypotheses: rows.map(statusRow) };
  },
});

export const hypothesesShow = Object.freeze({
  name: "hypotheses show",
  summary: "Show one hypothesis, its computed status, and every finding that bears on it.",
  write: false,
  external: "experiments",
  positional: ["hypothesis id"],
  options: [],
  parse: (raw) => ({ id: idOf(raw.positional?.[0]) }),
  async read(_db, args, { external }) {
    const row = (await external.query("select * from hypothesis_status where hypothesis_id = $1", [args.id])).rows[0];
    if (!row) throw new CommandError("not_found", notFound(args.id).message);
    const trace = (await external.query(
      `select he.finding_id, he.stance, he.note, he.recorded_at, f.experiment_id, f.kind, f.statement,
              not exists (
                select 1 from experiment_validity x
                 where x.experiment_id = f.experiment_id and x.verdict = 'invalid'
                   and (x.arm_key is null or x.arm_key = (select key from experiment_arms where id = f.arm_id))
              ) as finding_valid
         from hypothesis_evidence he
         join experiment_findings f on f.id = he.finding_id
        where he.hypothesis_id = $1
        order by he.recorded_at, he.finding_id`,
      [args.id],
    )).rows;
    return {
      hypothesis: statusRow(row),
      findings: trace.map((t) => ({ finding: Number(t.finding_id), stance: t.stance, valid: t.finding_valid, experiment: t.experiment_id, kind: t.kind, statement: t.statement, note: t.note, at: new Date(t.recorded_at).toISOString() })),
    };
  },
});

export const hypothesesLink = Object.freeze({
  name: "hypotheses link",
  summary: "Link a recorded finding to a hypothesis: supports, contradicts, qualifies, or refutes (met the refuted-if line). Adds only.",
  write: true,
  external: "experiments",
  positional: ["hypothesis id"],
  options: [
    { name: "finding", help: "the finding's number (experiment_findings.id)", required: true },
    { name: "stance", help: STANCES.join(", "), required: true },
    { name: "note", help: "why" },
  ],
  parse(raw) {
    const finding = Number(raw.options.finding);
    if (!Number.isInteger(finding) || finding < 1) throw bad(`--finding is a finding's number, such as 42 (got "${raw.options.finding ?? ""}")`);
    if (!STANCES.includes(raw.options.stance)) throw bad(`--stance is one of: ${STANCES.join(", ")} (got "${raw.options.stance ?? ""}")`);
    return { id: idOf(raw.positional?.[0]), finding, stance: raw.options.stance, note: raw.options.note === undefined ? null : text(raw.options.note, "note") };
  },
  action: () => "experiments.record",
  permission: () => "platform.record_experiment",
  subject: (args) => ({ hypothesis: args.id, finding: args.finding, stance: args.stance }),
  effect: "a link between a finding and the hypothesis is added",
  async check({ external }, args) {
    if (!(await exists(external, args.id))) return notFound(args.id);
    if (!(await external.query("select 1 from experiment_findings where id = $1", [args.finding])).rows.length) return { code: "not_found", message: `finding ${args.finding} is not recorded; record it with ob experiments record` };
    if ((await external.query("select 1 from hypothesis_evidence where hypothesis_id = $1 and finding_id = $2", [args.id, args.finding])).rows.length) return { code: "exists", message: `finding ${args.finding} is already linked to ${args.id}; a link is only added` };
    return null;
  },
  async apply(external, args) {
    await external.query("insert into hypothesis_evidence (hypothesis_id, finding_id, stance, note) values ($1, $2, $3, $4)", [args.id, args.finding, args.stance, args.note]);
  },
  refusedBy: (error) => (/duplicate key|unique/i.test(String(error?.message ?? "")) ? { code: "exists", message: "the finding is already linked to the hypothesis" } : null),
  result: (args) => ({ linked: { hypothesis: args.id, finding: args.finding, stance: args.stance } }),
});

export const hypothesesRescope = Object.freeze({
  name: "hypotheses rescope",
  summary: "Give a hypothesis a new scope (a new model version, a changed prompt). Earlier evidence stops counting; it is stale until tested again. Adds only.",
  write: true,
  external: "experiments",
  positional: ["hypothesis id"],
  options: [
    { name: "scope", help: `the new conditions, as JSON: '{"model":"...","prompt":"..."}'`, required: true },
    { name: "reason", help: "what changed", required: true },
  ],
  parse: (raw) => ({ id: idOf(raw.positional?.[0]), scope: scopeOf(raw.options.scope), reason: text(raw.options.reason, "reason") }),
  action: () => "experiments.record",
  permission: () => "platform.record_experiment",
  subject: (args) => ({ hypothesis: args.id }),
  effect: "a new scope is added for the hypothesis",
  async check({ external }, args) {
    return (await exists(external, args.id)) ? null : notFound(args.id);
  },
  async apply(external, args) {
    await external.query("insert into hypothesis_scope_events (hypothesis_id, scope, reason) values ($1, $2::jsonb, $3)", [args.id, JSON.stringify(args.scope), args.reason]);
  },
  result: (args) => ({ rescoped: { hypothesis: args.id, scope: args.scope } }),
});
