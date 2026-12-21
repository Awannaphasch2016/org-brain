// Owner, 21 Dec 2026 (CD-071): the company's decisions are imported into the platform's database
// from knowledge/decisions/, a new version for each decision whose text
// changed. Nothing is changed or deleted (decision_versions is append-only).
//
//   node scripts/ob.mjs decisions import [--dir knowledge/decisions] [--dry-run]
//   node scripts/ob.mjs decisions list [--phase planning]
import { readdirSync } from "node:fs";
import { currentDecisions, decisionFromFile, decisionStatements, decisionsForPhase } from "../decisions.mjs";
import { LOAD_KNOWLEDGE } from "../skills/load-knowledge.mjs";
import { CommandError } from "./db.mjs";

// The phases a phase agent is given knowledge for (lib/skills/load-knowledge.mjs).
const PHASE_IDS = [...new Set(Object.values(LOAD_KNOWLEDGE).map((entry) => entry.phase))];
const DEFAULT_DIR = "knowledge/decisions";
// What the check found changed, kept for the result.
const changes = new WeakMap();

export const decisionsImport = Object.freeze({
  name: "decisions import",
  summary: "Import the decision files into the database: a new version of each decision whose text changed. Nothing is changed or deleted.",
  write: true,
  options: [
    { name: "dir", help: `the folder of decision files (default ${DEFAULT_DIR})` },
    { name: "dry-run", help: "read and check the files; write nothing", flag: true },
  ],
  parse(raw, { readFile, readDir = readdirSync }) {
    const dir = String(raw.options.dir ?? DEFAULT_DIR).replace(/\/+$/, "");
    let names;
    try {
      names = readDir(dir).filter((name) => /^CD-\d{3}\.md$/.test(name)).sort();
    } catch (error) {
      throw new CommandError("invalid_input", `cannot read ${dir}: ${error.message}. Run from the repository root, or pass --dir`);
    }
    if (names.length === 0) throw new CommandError("invalid_input", `${dir} has no decision files (CD-nnn.md). Run from the repository root, or pass --dir`);
    const decisions = [];
    for (const name of names) {
      try {
        decisions.push(decisionFromFile(name, readFile(`${dir}/${name}`)));
      } catch (error) {
        throw new CommandError("invalid_input", `${error.message}. Fix the file, then import again`);
      }
    }
    return { dir, decisions, dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ dir: args.dir, decisions: args.decisions.length, ids: args.decisions.map((d) => d.id) }),
  action: () => "decisions.import",
  permission: () => "platform.record_decision",
  subject: (args) => ({ dir: args.dir, decisions: args.decisions.length }),
  effect: "a new row in decision_versions for each decision whose text changed",
  async check({ db }, args) {
    const current = new Map((await currentDecisions(db)).map((row) => [row.decision_id, row.content_sha256]));
    const changed = args.decisions.filter((d) => current.get(d.id) !== d.sha256).map((d) => ({ id: d.id, version: current.has(d.id) ? "new" : "first" }));
    if (changed.length === 0) return { code: "unchanged", message: `every decision in ${args.dir} is already imported as it is` };
    changes.set(args, changed);
    return null;
  },
  statements: (args, { recordId }) => args.decisions.flatMap((decision) => decisionStatements(decision, recordId)),
  result: (args) => ({ imported: changes.get(args) ?? [], decisions: args.decisions.length }),
});

export const decisionsList = Object.freeze({
  name: "decisions list",
  summary: "List the decisions in the database; with --phase, those a phase agent is given.",
  write: false,
  options: [{ name: "phase", help: `${PHASE_IDS.join(", ")}` }],
  positional: [],
  parse(raw) {
    const phase = raw.options.phase ?? null;
    if (phase !== null && !PHASE_IDS.includes(phase)) throw new CommandError("invalid_input", `--phase must be one of ${PHASE_IDS.join(", ")}`);
    return { phase };
  },
  async read(db, args) {
    if (args.phase) return { phase: args.phase, decisions: (await decisionsForPhase(db, args.phase)).map((row) => ({ id: row.id, path: row.path })) };
    return { decisions: (await currentDecisions(db)).map((row) => ({ id: row.decision_id, version: row.version, title: row.title, status: row.status, audience: row.audience, phases: row.phases })) };
  },
});

