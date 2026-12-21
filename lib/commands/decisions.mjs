// Owner, 21 Dec 2026 (CD-071): the company's decisions are imported into the platform's database
// from knowledge/decisions/, a new version for each decision whose text
// changed. Nothing is changed or deleted (decision_versions is append-only).
//
//   node scripts/ob.mjs decisions import [--dir knowledge/decisions] [--dry-run]
//   node scripts/ob.mjs decisions list [--phase planning]
//
// CD-071 step 3: decisions are written with these commands, never by editing
// the files (a PreToolUse hook, scripts/decisions-guard.mjs, refuses that).
// Each adds a version in decision_versions with its acted-for record, then
// writes the file from that version, so the file and the database stay byte
// for byte equal:
//
//   node scripts/ob.mjs decisions add --file <draft.md>
//   node scripts/ob.mjs decisions revise --file <draft.md>
//   node scripts/ob.mjs decisions supersede <CD-nnn> --file <draft.md>
import { readdirSync } from "node:fs";
import { currentDecisions, decisionFromFile, decisionStatements, decisionsForPhase, supersededText } from "../decisions.mjs";
import { readFrontMatter } from "../front-matter.mjs";
import { LOAD_KNOWLEDGE } from "../skills/load-knowledge.mjs";
import { CommandError } from "./db.mjs";

// The phases a phase agent is given knowledge for (lib/skills/load-knowledge.mjs).
const PHASE_IDS = [...new Set(Object.values(LOAD_KNOWLEDGE).map((entry) => entry.phase))];
const DEFAULT_DIR = "knowledge/decisions";
// What the check found changed, kept for the result.
const changes = new WeakMap();
// The version a revision becomes, kept for the result.
const versions = new WeakMap();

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


// A draft of a decision file, anywhere on disk: its id says which decision it is.
function readDraft(raw, readFile) {
  const file = String(raw.options.file ?? "").trim();
  if (!file) throw new CommandError("invalid_input", "--file names the draft of the decision file (front matter and text, as the file will be)");
  let text;
  try {
    text = readFile(file);
  } catch (error) {
    throw new CommandError("invalid_input", `cannot read ${file}: ${error.message}`);
  }
  try {
    const { data } = readFrontMatter(text, file);
    return decisionFromFile(`${data.id}.md`, text);
  } catch (error) {
    throw new CommandError("invalid_input", `${error.message}. Fix the draft, then run the command again`);
  }
}

// The decision file as it is on disk now, or null when there is none.
function onDisk(dir, id, readFile) {
  try {
    return readFile(`${dir}/${id}.md`);
  } catch {
    return null;
  }
}

const dirOption = { name: "dir", help: `the folder of decision files (default ${DEFAULT_DIR})` };
const fileOption = { name: "file", help: "the draft of the decision file: front matter and text, as the file will be" };
const dirOf = (raw) => String(raw.options.dir ?? DEFAULT_DIR).replace(/\/+$/, "");

// The database's current version of a decision, which must be the file on
// disk: a file changed by hand, or never imported, is refused, so a write
// never builds on text the database does not hold.
async function currentInSync(db, dir, id, text) {
  const current = (await currentDecisions(db)).find((row) => row.decision_id === id) ?? null;
  if (!current) return { refusal: { code: "not_found", message: `${id} is not in the database. A new decision is added with \`ob decisions add\`` } };
  if (text === null) return { refusal: { code: "out_of_sync", message: `${dir}/${id}.md is missing, but the database holds ${id}. Restore the file from git, then run the command again` } };
  if (current.source_text !== text) return { refusal: { code: "out_of_sync", message: `${dir}/${id}.md differs from the database's current version of ${id}. Run \`ob decisions import\` if the file is right, or restore it from git, then run the command again` } };
  return { current };
}

async function isNew(db, dir, decision, disk) {
  if ((await currentDecisions(db)).some((row) => row.decision_id === decision.id)) return { code: "exists", message: `${decision.id} is already a decision. Change it with \`ob decisions revise\`, or take the next free id` };
  if (disk !== null) return { code: "exists", message: `${dir}/${decision.id}.md already exists. Import it with \`ob decisions import\`, or take the next free id` };
  return null;
}

const supersedeFields = (decision) => {
  const { data } = readFrontMatter(decision.text);
  return { supersedes: data.supersedes ?? null, supersededBy: data.supersededBy ?? null };
};

// Writes each version's text to its file, exactly the text the database holds.
const writeVersions = (dir, decisions) => async ({ writeFile }) => {
  for (const decision of decisions) writeFile(`${dir}/${decision.id}.md`, decision.text);
  return { written: decisions.map((decision) => `${dir}/${decision.id}.md`) };
};

export const decisionsAdd = Object.freeze({
  name: "decisions add",
  summary: "Add a new decision (CD-nnn): its first version in the database, then its file, from the same text.",
  write: true,
  options: [fileOption, dirOption, { name: "dry-run", help: "read and check the draft; write nothing", flag: true }],
  parse(raw, { readFile }) {
    const dir = dirOf(raw);
    const decision = readDraft(raw, readFile);
    const { supersedes } = supersedeFields(decision);
    if (decision.status === "superseded") throw new CommandError("invalid_input", "a new decision cannot be superseded already");
    if (supersedes) throw new CommandError("invalid_input", `the draft supersedes ${supersedes}: use \`ob decisions supersede ${supersedes} --file <draft>\`, which marks ${supersedes} superseded too`);
    return { dir, decision, disk: onDisk(dir, decision.id, readFile), dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ dir: args.dir, id: args.decision.id, title: args.decision.title }),
  action: () => "decisions.add",
  permission: () => "platform.record_decision",
  subject: (args) => ({ decision: args.decision.id }),
  effect: "the first version of a decision in decision_versions, then its file",
  check: ({ db }, args) => isNew(db, args.dir, args.decision, args.disk),
  statements: (args, { recordId }) => decisionStatements(args.decision, recordId),
  written: (args) => writeVersions(args.dir, [args.decision]),
  result: (args) => ({ id: args.decision.id, version: 1 }),
});

export const decisionsRevise = Object.freeze({
  name: "decisions revise",
  summary: "Revise a decision: a new version in the database, then its file, from the same text. The old version is kept.",
  write: true,
  options: [fileOption, dirOption, { name: "dry-run", help: "read and check the draft; write nothing", flag: true }],
  parse(raw, { readFile }) {
    const dir = dirOf(raw);
    const decision = readDraft(raw, readFile);
    const disk = onDisk(dir, decision.id, readFile);
    if (decision.status === "superseded") throw new CommandError("invalid_input", `a decision is superseded with \`ob decisions supersede ${decision.id} --file <the new decision's draft>\`, not revised`);
    const before = disk === null ? null : supersedeFields({ text: disk });
    const after = supersedeFields(decision);
    if (before && (before.supersedes !== after.supersedes || before.supersededBy !== after.supersededBy)) throw new CommandError("invalid_input", "a revision keeps supersedes and supersededBy as they are; use `ob decisions supersede` to replace a decision");
    return { dir, decision, disk, dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ dir: args.dir, id: args.decision.id, title: args.decision.title }),
  action: () => "decisions.revise",
  permission: () => "platform.record_decision",
  subject: (args) => ({ decision: args.decision.id }),
  effect: "a new version of a decision in decision_versions, then its file",
  async check({ db }, args) {
    const { refusal, current } = await currentInSync(db, args.dir, args.decision.id, args.disk);
    if (refusal) return refusal;
    if (current.source_text === args.decision.text) return { code: "unchanged", message: `the draft is ${args.decision.id} as it is` };
    versions.set(args, current.version + 1);
    return null;
  },
  statements: (args, { recordId }) => decisionStatements(args.decision, recordId),
  written: (args) => writeVersions(args.dir, [args.decision]),
  result: (args) => ({ id: args.decision.id, version: versions.get(args) ?? null }),
});

export const decisionsSupersede = Object.freeze({
  name: "decisions supersede",
  summary: "Replace a decision with a new one: the new decision's first version, and a version of the old one marked superseded by it; then both files.",
  write: true,
  options: [fileOption, dirOption, { name: "dry-run", help: "read and check; write nothing", flag: true }],
  positional: ["CD-nnn"],
  parse(raw, { readFile }) {
    const dir = dirOf(raw);
    const oldId = String(raw.positional[0] ?? "");
    if (!/^CD-\d{3}$/.test(oldId)) throw new CommandError("invalid_input", "name the decision to supersede: ob decisions supersede CD-nnn --file <the new decision's draft>");
    const decision = readDraft(raw, readFile);
    if (decision.status === "superseded") throw new CommandError("invalid_input", "the new decision cannot be superseded already");
    if (supersedeFields(decision).supersedes !== oldId) throw new CommandError("invalid_input", `the new decision's front matter must say supersedes: ${oldId}`);
    const oldDisk = onDisk(dir, oldId, readFile);
    let old = null;
    if (oldDisk !== null) {
      try {
        old = decisionFromFile(`${oldId}.md`, supersededText(oldDisk, decision.id));
      } catch (error) {
        throw new CommandError("invalid_input", error.message);
      }
    }
    return { dir, oldId, oldDisk, old, decision, disk: onDisk(dir, decision.id, readFile), dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ dir: args.dir, supersedes: args.oldId, id: args.decision.id, title: args.decision.title }),
  action: () => "decisions.supersede",
  permission: () => "platform.record_decision",
  subject: (args) => ({ decision: args.decision.id, supersedes: args.oldId }),
  effect: "the new decision's first version and a superseded version of the old one in decision_versions, then both files",
  async check({ db }, args) {
    const { refusal, current } = await currentInSync(db, args.dir, args.oldId, args.oldDisk);
    if (refusal) return refusal;
    if (current.status === "superseded") return { code: "superseded", message: `${args.oldId} is already superseded` };
    return isNew(db, args.dir, args.decision, args.disk);
  },
  statements: (args, { recordId }) => [...decisionStatements(args.decision, recordId), ...decisionStatements(args.old, recordId)],
  written: (args) => writeVersions(args.dir, [args.decision, args.old]),
  result: (args) => ({ id: args.decision.id, supersedes: args.oldId }),
});
