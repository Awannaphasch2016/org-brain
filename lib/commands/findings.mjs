// CD-061 (owner, 21 Dec 2026): workflow findings live in the platform's
// database (migration 052), not in projects/*/findings.md. Three commands:
//
//   findings list                       every finding and its current state
//   findings record --file <json>       adds one finding or several, each
//                                       with its first state, in one
//                                       transaction; a finding already
//                                       recorded is refused (exists)
//   findings mark <id> --disposition --status [--detail] [--pull-request]
//                                       [--removal]
//                                       gives a finding a new state: a new
//                                       event; the finding is never changed
//   findings link <id> --project <key>  ties a recorded finding to the project
//                                       it was found in (CD-063)
//   findings proposals [--project]      the Closure Agent's proposals that no
//                                       finding records yet (CD-063)
//
// The record (JSON): one finding, or { "findings": [ ... ] }. A finding:
//   { id: "F-050", title, found_in, kind, what_happened, caught_in, origin?,
//     disposition, status, detail?, pull_requests?: [702], removal?,
//     project?: "nrct-ecert", proposal?: "<uuid of a Closure Agent proposal>" }
// project ties the finding to the project it was found in (CD-063); a
// proposal needs it, and must be that project's.
// The rules of the findings file stay: a fixed finding names its pull
// request, a temporary one its removal condition (the database refuses
// either without them too).
import { FINDING_DISPOSITIONS, FINDING_KINDS, FINDING_STATUSES } from "../platform-schema.mjs";
import { CommandError } from "./db.mjs";

const ID = /^F-\d{3,}$/;
const PROJECT = /^[a-z0-9][a-z0-9-]*$/;
const PROPOSAL = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function projectKey(value, name = "project") {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const key = String(value).trim();
  if (!PROJECT.test(key)) throw new CommandError("invalid_input", `${name} is a project key, such as nrct-ecert (not "${key}")`);
  return key;
}
const LIMITS = { title: 300, found_in: 500, what_happened: 5000, caught_in: 1000, origin: 300, detail: 5000, removal: 1000 };

function text(value, name, { required = true } = {}) {
  if (value === undefined || value === null || String(value).trim() === "") {
    if (required) throw new CommandError("invalid_input", `${name} is required`);
    return null;
  }
  const out = String(value).trim();
  if (out.length > LIMITS[name]) throw new CommandError("invalid_input", `${name} is longer than ${LIMITS[name]} characters`);
  return out;
}

function oneOf(value, name, allowed) {
  if (!allowed.includes(value)) throw new CommandError("invalid_input", `${name} must be one of: ${allowed.join(", ")} (not "${value ?? ""}")`);
  return value;
}

// The finding id given on the command line: ob findings <command> <id>.
function positionalId(raw, command) {
  const id = String(raw.positional[0] ?? "").trim();
  if (!ID.test(id)) throw new CommandError("invalid_input", `ob findings ${command} <id>: the id is F- and a number, such as F-050 (not "${id}")`);
  return id;
}

function pullRequests(value) {
  const list = value === undefined || value === null ? [] : Array.isArray(value) ? value : String(value).split(",");
  return list.map((item) => {
    const number = Number(String(item).trim().replace(/^#/, ""));
    if (!Number.isInteger(number) || number < 1) throw new CommandError("invalid_input", `a pull request is a number, such as 702 (not "${item}")`);
    return number;
  });
}

// One state of a finding, checked as the database checks it.
export function checkState(input, where = "the finding") {
  const state = {
    disposition: oneOf(input.disposition, "disposition", FINDING_DISPOSITIONS),
    status: oneOf(input.status, "status", FINDING_STATUSES),
    detail: text(input.detail, "detail", { required: false }),
    pullRequests: pullRequests(input.pull_requests ?? input.pullRequests),
    removal: text(input.removal, "removal", { required: false }),
  };
  if (state.disposition === "fixed" && state.pullRequests.length === 0) throw new CommandError("invalid_input", `${where} is fixed: name its pull request`);
  if (state.disposition === "temporary" && !state.removal) throw new CommandError("invalid_input", `${where} is temporary: say when it is removed (removal)`);
  return state;
}

export function checkFinding(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new CommandError("invalid_input", "a finding is a JSON object");
  const id = String(input.id ?? "").trim();
  if (!ID.test(id)) throw new CommandError("invalid_input", `a finding's id is F- and a number, such as F-050 (not "${id}")`);
  return {
    id,
    title: text(input.title, "title"),
    foundIn: text(input.found_in, "found_in"),
    kind: oneOf(input.kind, "kind", FINDING_KINDS),
    whatHappened: text(input.what_happened, "what_happened"),
    caughtIn: text(input.caught_in, "caught_in"),
    origin: text(input.origin, "origin", { required: false }),
    state: checkState(input, id),
    ...linkOf(input, id),
  };
}

function linkOf(input, id) {
  const project = projectKey(input.project, `${id}'s project`);
  const raw = input.proposal === undefined || input.proposal === null ? "" : String(input.proposal).trim();
  if (raw && !PROPOSAL.test(raw)) throw new CommandError("invalid_input", `${id}'s proposal is the id ob findings proposals gives (not "${raw}")`);
  if (raw && !project) throw new CommandError("invalid_input", `${id} names a proposal: give its project too`);
  return { project, proposal: raw || null };
}

const linkInsert = (findingId, project, proposal, recordId) => ({
  text: `insert into workflow_finding_projects (finding_id, project_key, proposal_id, acted_for_id) values ($1, $2, $3::uuid, $4)`,
  params: [findingId, project, proposal, recordId],
});

export function findingsRecordInput(input) {
  const list = Array.isArray(input?.findings) ? input.findings : [input];
  if (list.length === 0) throw new CommandError("invalid_input", "the record holds no finding");
  const findings = list.map(checkFinding);
  const ids = findings.map((finding) => finding.id);
  const twice = ids.find((id, at) => ids.indexOf(id) !== at);
  if (twice) throw new CommandError("invalid_input", `${twice} is in the record twice`);
  // The database has no rule against this, and the check against it
  // (proposalProblem) sees only findings recorded before.
  const proposals = findings.map((finding) => finding.proposal?.toLowerCase() ?? null);
  const shared = findings.find((finding, at) => proposals[at] && proposals.indexOf(proposals[at]) !== at);
  if (shared) throw new CommandError("invalid_input", `${shared.id} names a proposal that another finding in the record names`);
  return findings;
}

const eventInsert = (findingId, state, recordId) => ({
  text: `insert into workflow_finding_events (finding_id, disposition, status, detail, pull_requests, removal, acted_for_id)
         values ($1, $2, $3, $4, $5::integer[], $6, $7)`,
  params: [findingId, state.disposition, state.status, state.detail, state.pullRequests, state.removal, recordId],
});

export function findingStatements(findings, recordId) {
  return findings.flatMap((finding) => [
    {
      text: `insert into workflow_findings (id, title, found_in, kind, what_happened, caught_in, origin, acted_for_id)
             values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      params: [finding.id, finding.title, finding.foundIn, finding.kind, finding.whatHappened, finding.caughtIn, finding.origin, recordId],
    },
    eventInsert(finding.id, finding.state, recordId),
    ...(finding.project ? [linkInsert(finding.id, finding.project, finding.proposal, recordId)] : []),
  ]);
}

// The proposals a record names that are missing, of another project, or
// already recorded: a refusal message, or null.
async function proposalProblem(db, findings) {
  const named = findings.filter((finding) => finding.proposal);
  if (!named.length) return null;
  const { rows } = await db.query(
    `select x.id::text as id, x.project_key, exists (select 1 from workflow_finding_projects p where p.proposal_id = x.id) as taken
       from workflow_finding_proposals x where x.id = any($1::uuid[])`,
    [named.map((finding) => finding.proposal)],
  );
  const byId = new Map(rows.map((row) => [row.id.toLowerCase(), row]));
  for (const finding of named) {
    const row = byId.get(finding.proposal.toLowerCase());
    if (!row) return `${finding.id}'s proposal ${finding.proposal} does not exist`;
    if (row.project_key !== finding.project) return `${finding.id}'s proposal belongs to project ${row.project_key}, not ${finding.project}`;
    if (row.taken) return `${finding.id}'s proposal is already recorded as a finding`;
  }
  return null;
}

const refusedAsExists = (error) => (/duplicate key|already exists|unique/i.test(String(error?.message ?? "")) ? { code: "exists", message: "a finding in the record is already recorded; a finding is only added, never changed (give it a new state with findings mark)" } : null);

export const findingsList = Object.freeze({
  name: "findings list",
  summary: "List every workflow finding and its current state.",
  write: false,
  options: [
    { name: "status", help: "only findings with this status: open or closed" },
    { name: "project", help: "only findings found in this project" },
  ],
  parse(raw) {
    const status = raw.options.status;
    return { status: status === undefined ? null : oneOf(status, "--status", FINDING_STATUSES), project: projectKey(raw.options.project, "--project") };
  },
  async read(db, args) {
    const { rows } = await db.query(
      `select id, title, kind, disposition, status, pull_requests from workflow_findings_current c
        where ($1::text is null or status = $1)
          and ($2::text is null or exists (select 1 from workflow_finding_projects p where p.finding_id = c.id and p.project_key = $2))
        order by length(id), id`,
      [args.status, args.project],
    );
    return { findings: rows.map((row) => ({ id: row.id, title: row.title, kind: row.kind, disposition: row.disposition, status: row.status, pullRequests: (row.pull_requests ?? []).map(Number) })) };
  },
});

export const findingsRecord = Object.freeze({
  name: "findings record",
  summary: "Record workflow findings, each with its first state (adds only; a finding already recorded is refused).",
  write: true,
  options: [
    { name: "file", help: "one finding, or { findings: [...] }, as JSON (see lib/commands/findings.mjs)", required: true },
    { name: "dry-run", help: "check the record; write nothing", flag: true },
  ],
  parse(raw, { readFile }) {
    const path = String(raw.options.file ?? "").trim();
    if (!path) throw new CommandError("invalid_input", "--file is required: the findings as JSON");
    let input;
    try {
      input = JSON.parse(readFile(path));
    } catch (error) {
      throw new CommandError("invalid_input", `--file could not be read as JSON: ${error instanceof Error ? error.message : error}`);
    }
    return { findings: findingsRecordInput(input), dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ findings: args.findings.map((finding) => finding.id) }),
  action: () => "findings.record",
  permission: () => "platform.record_finding",
  subject: (args) => ({ findings: args.findings.map((finding) => finding.id) }),
  effect: "new rows in workflow_findings and workflow_finding_events",
  async check({ db }, args) {
    const { rows } = await db.query("select id from workflow_findings where id = any($1::text[])", [args.findings.map((finding) => finding.id)]);
    if (rows.length) return { code: "exists", message: `already recorded: ${rows.map((row) => row.id).join(", ")}. A finding is only added, never changed; give it a new state with findings mark` };
    const problem = await proposalProblem(db, args.findings);
    return problem ? { code: "invalid_input", message: problem } : null;
  },
  statements: (args, { recordId }) => findingStatements(args.findings, recordId),
  refusedBy: refusedAsExists,
  result: (args) => ({ recorded: args.findings.map((finding) => ({ id: finding.id, disposition: finding.state.disposition, status: finding.state.status, project: finding.project })) }),
});

export const findingsMark = Object.freeze({
  name: "findings mark",
  summary: "Give a workflow finding a new disposition and status (a new event; the finding is never changed).",
  write: true,
  positional: ["id"],
  options: [
    { name: "disposition", help: FINDING_DISPOSITIONS.join(", "), required: true },
    { name: "status", help: FINDING_STATUSES.join(" or "), required: true },
    { name: "detail", help: "what was done, or what is planned" },
    { name: "pull-request", help: "the pull requests that carry it, such as 702 or 165,166 (required when fixed)" },
    { name: "removal", help: "when a temporary disposition is removed (required when temporary)" },
  ],
  parse(raw) {
    const id = positionalId(raw, "mark");
    const state = checkState({ disposition: raw.options.disposition, status: raw.options.status, detail: raw.options.detail, pull_requests: raw.options["pull-request"], removal: raw.options.removal }, id);
    return { id, state };
  },
  action: () => "findings.mark",
  permission: () => "platform.record_finding",
  subject: (args) => ({ finding: args.id }),
  effect: "a new row in workflow_finding_events; it is the finding's state",
  async check({ db }, args) {
    const { rows } = await db.query("select 1 from workflow_findings where id = $1", [args.id]);
    return rows.length ? null : { code: "not_found", message: `${args.id} is not recorded: record it first with findings record` };
  },
  statements: (args, { recordId }) => [eventInsert(args.id, args.state, recordId)],
  result: (args) => ({ marked: { id: args.id, disposition: args.state.disposition, status: args.state.status, pullRequests: args.state.pullRequests } }),
});

export const findingsLink = Object.freeze({
  name: "findings link",
  summary: "Tie a recorded workflow finding to the project it was found in (adds only).",
  write: true,
  positional: ["id"],
  options: [{ name: "project", help: "the project key, such as nrct-ecert", required: true }],
  parse(raw) {
    const id = positionalId(raw, "link");
    const project = projectKey(raw.options.project, "--project");
    if (!project) throw new CommandError("invalid_input", "--project is required");
    return { id, project };
  },
  action: () => "findings.record",
  permission: () => "platform.record_finding",
  subject: (args) => ({ finding: args.id, project: args.project }),
  effect: "a new row in workflow_finding_projects",
  async check({ db }, args) {
    const found = await db.query("select 1 from workflow_findings where id = $1", [args.id]);
    if (!found.rows.length) return { code: "not_found", message: `${args.id} is not recorded: record it first with findings record` };
    const tied = await db.query("select 1 from workflow_finding_projects where finding_id = $1 and project_key = $2", [args.id, args.project]);
    return tied.rows.length ? { code: "exists", message: `${args.id} is already tied to ${args.project}` } : null;
  },
  statements: (args, { recordId }) => [linkInsert(args.id, args.project, null, recordId)],
  refusedBy: refusedAsExists,
  result: (args) => ({ linked: { id: args.id, project: args.project } }),
});

export const findingsProposals = Object.freeze({
  name: "findings proposals",
  summary: "List the Closure Agent's finding proposals that no finding records yet.",
  write: false,
  options: [{ name: "project", help: "only this project's proposals" }],
  parse(raw) {
    return { project: projectKey(raw.options.project, "--project") };
  },
  async read(db, args) {
    const { rows } = await db.query(
      `select x.id::text as id, x.project_key, x.title, x.kind, x.found_in, x.what_happened, x.caught_in, x.proposed_by, x.recorded_at
         from workflow_finding_proposals x
        where ($1::text is null or x.project_key = $1)
          and not exists (select 1 from workflow_finding_projects p where p.proposal_id = x.id)
        order by x.seq`,
      [args.project],
    );
    return { proposals: rows.map((row) => ({ id: row.id, project: row.project_key, title: row.title, kind: row.kind, foundIn: row.found_in, whatHappened: row.what_happened, caughtIn: row.caught_in, proposedBy: row.proposed_by, at: new Date(row.recorded_at).toISOString() })) };
  },
});
