// The organizational brain: entries under knowledge/
//
// An entry is a Markdown file in one of the class folders below, opening with
// front matter between two lines of ---. This module parses and checks every
// entry and builds the index that `pnpm prepare:knowledge` packages into the
// agent sandboxes. The index is generated, never edited, so branches that add
// entries in different folders never edit the same file.
//
// Classes (knowledge/README.md):
//   standard       a rule no project can waive
//   default        the usual answer to a question every project must answer
//   decision       a dated owner decision that creates or changes the above
//   lesson         advice distilled from workflow findings
//   design-system  an approved design system a project can choose
//   skill          a shared agent skill
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { PHASES } from "../lib/phases.mjs";

export const PHASE_IDS = Object.freeze(PHASES.map((phase) => phase.id));

// Folder -> what it may hold. `ids` maps each class allowed in the folder to
// its id pattern. `audience` fixes the audience when the folder has only one.
export const CLASS_FOLDERS = Object.freeze({
  standards: { ids: { standard: /^STD-[A-Z]{3}-\d{3}$/ }, audience: "delivery" },
  defaults: { ids: { default: /^DEF-\d{3}$/ }, audience: "delivery" },
  decisions: { ids: { decision: /^CD-\d{3}$/ } },
  lessons: { ids: { lesson: /^L-\d{3}$/ } },
  "design-systems": { ids: { "design-system": /^DS-[a-z0-9-]+$/ }, audience: "delivery" },
  skills: { ids: { skill: /^SK-[a-z0-9-]+$/ } },
  engineering: { ids: { standard: /^ENG-\d{3}$/ }, audience: "platform" },
});

const STATUSES = new Set(["proposed", "approved", "superseded"]);
const AUDIENCES = new Set(["delivery", "platform"]);
const ENFORCEMENT_WORDS = new Set(["prompt", "review", "none"]);
const FIELDS = new Set([
  "id",
  "title",
  "class",
  "status",
  "audience",
  "phases",
  "sources",
  "enforcedBy",
  "supersedes",
  "supersededBy",
  "files",
  "date",
  "decidedBy",
  // The write path (plan W2-6, knowledge/README.md); scripts/check-knowledge.mjs checks them.
  "grade",
  "mechanism",
  "origin",
  "retireWhen",
  // Knowledge step 3 (the index, lib/knowledge-index.mjs): optional. owner:
  // who answers for the record (a Slack user id or "owner"); reviewBy: the
  // date it is due for review; validFrom and validUntil: the dates it holds
  // between (validFrom defaults to a decision's date).
  "owner",
  "reviewBy",
  "validFrom",
  "validUntil",
]);
const REQUIRED = ["id", "title", "class", "status", "audience", "phases", "sources"];
const LIST_FIELDS = new Set(["phases", "sources", "enforcedBy", "files"]);
// Ids of entries, so a source naming one must point at an existing entry.
const ENTRY_REFERENCE = /^(STD-[A-Z]{3}-\d{3}|ENG-\d{3}|DEF-\d{3}|CD-\d{3}|L-\d{3}|DS-[a-z0-9-]+|SK-[a-z0-9-]+)$/;
// Workflow findings, recorded in projects/<id>/findings.md.
const FINDING = /^F-\d{3}$/;
// Other references a source may name: an owner decision of the improvement
// plan (D-1), an organizational-brain decision (OD-1), an iteration-3 owner
// question (Q-5), a pull request (#150).
const OTHER_REFERENCE = /^(D-\d+|OD-\d+|Q-\d+|#\d+)$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLACK_USER = /^[UW][A-Z0-9]{6,}$/;

export class EntryError extends Error {}

function entryError(path, message) {
  return new EntryError(`${path}: ${message}`);
}

function parseValue(raw) {
  const value = raw.trim();
  if (value === "null" || value === "") return null;
  if (value.startsWith("[")) {
    if (!value.endsWith("]")) throw new Error("a list must close with ]");
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((item) => unquote(item.trim()));
  }
  return unquote(value);
}

function unquote(value) {
  if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
    return value.slice(1, -1);
  }
  return value;
}

// Front matter is a flat list of `key: value` lines. A value is a string, null,
// or a one-line list `[a, b]`. Nothing nests, so no YAML library is needed.
export function parseFrontMatter(text, path = "entry") {
  const source = String(text ?? "").replace(/\r\n/g, "\n");
  if (!source.startsWith("---\n")) throw entryError(path, "must open with front matter between two lines of ---");
  const end = source.indexOf("\n---\n", 4);
  if (end < 0) throw entryError(path, "front matter is not closed with a line of ---");
  const data = {};
  for (const line of source.slice(4, end).split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const match = line.match(/^([A-Za-z][A-Za-z0-9]*):(.*)$/);
    if (!match) throw entryError(path, `front matter line is not "key: value": ${line}`);
    const [, key, raw] = match;
    if (key in data) throw entryError(path, `front matter repeats ${key}`);
    try {
      data[key] = parseValue(raw);
    } catch (error) {
      throw entryError(path, `${key}: ${error.message}`);
    }
  }
  return { data, body: source.slice(end + 5) };
}

async function filesUnder(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await filesUnder(path)));
    else files.push(path);
  }
  return files;
}

async function knownFindings(repoRoot) {
  const ids = new Set();
  for (const project of await readdir(join(repoRoot, "projects"), { withFileTypes: true }).catch(() => [])) {
    if (!project.isDirectory()) continue;
    const text = await readFile(join(repoRoot, "projects", project.name, "findings.md"), "utf8").catch(() => "");
    for (const match of text.matchAll(/^### (F-\d{3})\b/gm)) ids.add(match[1]);
  }
  return ids;
}

function asList(value) {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function checkFields(data, path, folder) {
  for (const key of Object.keys(data)) {
    if (!FIELDS.has(key)) throw entryError(path, `unknown front matter field ${key}`);
  }
  for (const key of REQUIRED) {
    if (data[key] === null || data[key] === undefined || (typeof data[key] === "string" && !data[key].trim())) {
      throw entryError(path, `front matter needs ${key}`);
    }
  }
  for (const key of LIST_FIELDS) {
    if (data[key] !== undefined && data[key] !== null && !Array.isArray(data[key]) && !(key === "enforcedBy" && ENFORCEMENT_WORDS.has(data[key]))) {
      throw entryError(path, `${key} must be a list in [ ]`);
    }
  }
  const rules = CLASS_FOLDERS[folder];
  const idPattern = rules.ids[data.class];
  if (!idPattern) throw entryError(path, `class ${data.class} does not belong in ${folder}/`);
  if (!idPattern.test(data.id)) throw entryError(path, `id ${data.id} does not fit class ${data.class} (${idPattern})`);
  if (!STATUSES.has(data.status)) throw entryError(path, `status must be proposed, approved, or superseded`);
  if (!AUDIENCES.has(data.audience)) throw entryError(path, `audience must be delivery or platform`);
  if (rules.audience && data.audience !== rules.audience) throw entryError(path, `entries in ${folder}/ have audience ${rules.audience}`);
  if (data.audience === "platform") {
    if (data.phases.length !== 0) throw entryError(path, "a platform entry has no phases: use phases: []");
  } else {
    if (data.phases.length === 0) throw entryError(path, "a delivery entry names the phases that load it, or [all]");
    for (const phase of data.phases) {
      if (phase !== "all" && !PHASE_IDS.includes(phase)) throw entryError(path, `unknown phase ${phase}`);
    }
    if (data.phases.includes("all") && data.phases.length > 1) throw entryError(path, "phases: [all] stands alone");
  }
  if (data.sources.length === 0) throw entryError(path, "sources must name at least one source");
  if (data.class === "standard" && (data.enforcedBy === undefined || data.enforcedBy === null || (Array.isArray(data.enforcedBy) && data.enforcedBy.length === 0))) {
    throw entryError(path, "a standard says what enforces it: enforcedBy: [paths], prompt, review, or none");
  }
  if (data.class === "decision") {
    if (!DATE.test(data.date ?? "")) throw entryError(path, "a decision has date: YYYY-MM-DD");
    if (!SLACK_USER.test(data.decidedBy ?? "")) throw entryError(path, "a decision has decidedBy: the deciding person's Slack user id");
  }
  for (const key of ["reviewBy", "validFrom", "validUntil"]) {
    if (data[key] !== undefined && data[key] !== null && !DATE.test(data[key])) throw entryError(path, `${key} must be a date YYYY-MM-DD`);
  }
  if (data.validFrom && data.validUntil && data.validUntil < data.validFrom) throw entryError(path, "validUntil is before validFrom");
  if (data.owner !== undefined && data.owner !== null && data.owner !== "owner" && !SLACK_USER.test(data.owner)) throw entryError(path, 'owner must be "owner" or a Slack user id');
  if (data.status === "superseded" && !data.supersededBy) throw entryError(path, "a superseded entry names supersededBy");
  if (data.supersededBy && data.status !== "superseded") throw entryError(path, "supersededBy is set, so status must be superseded");
}

// Read and check every entry. Returns the entries and the files they account
// for (entries, attached data files, and each class folder's README.md).
// checkPaths: whether repository paths named in sources and enforcedBy must
// exist. The full check (pnpm verify:knowledge, CI) checks them; the Vercel
// build does not, because Vercel removes the paths in .vercelignore (tests/)
// before it builds, and the knowledge must still package (2026-12-02: every
// platform build failed on "enforcedBy path tests/... does not exist").
export async function loadEntries({ repoRoot, knowledgeRoot = resolve(repoRoot, "knowledge"), checkPaths = true }) {
  const entries = [];
  const accounted = new Set();
  const attachedBy = new Map();
  const dataFiles = [];
  for (const folder of Object.keys(CLASS_FOLDERS)) {
    const directory = join(knowledgeRoot, folder);
    for (const file of await filesUnder(directory)) {
      const rel = relative(knowledgeRoot, file).split(sep).join("/");
      if (rel === `${folder}/README.md`) {
        accounted.add(file);
        continue;
      }
      if (!file.endsWith(".md")) {
        dataFiles.push(file);
        continue;
      }
      const { data, body } = parseFrontMatter(await readFile(file, "utf8"), `knowledge/${rel}`);
      checkFields(data, `knowledge/${rel}`, folder);
      if (!body.trim()) throw entryError(`knowledge/${rel}`, "has no body after the front matter");
      for (const attached of asList(data.files)) {
        const target = resolve(file, "..", attached);
        if (!target.startsWith(`${directory}${sep}`)) throw entryError(`knowledge/${rel}`, `attached file ${attached} is outside ${folder}/`);
        if (!existsSync(target)) throw entryError(`knowledge/${rel}`, `attached file ${attached} does not exist`);
        if (target.endsWith(".md")) throw entryError(`knowledge/${rel}`, `attached file ${attached} is Markdown; make it an entry`);
        if (attachedBy.has(target)) throw entryError(`knowledge/${rel}`, `attached file ${attached} is already attached to ${attachedBy.get(target)}`);
        attachedBy.set(target, data.id);
        accounted.add(target);
      }
      accounted.add(file);
      entries.push({ ...data, path: rel });
    }
  }
  for (const file of dataFiles) {
    if (!attachedBy.has(file)) {
      throw new EntryError(`knowledge/${relative(knowledgeRoot, file).split(sep).join("/")}: a data file must be attached to one entry through files: [ ]`);
    }
  }
  await checkReferences(entries, repoRoot, { checkPaths });
  return { entries, files: [...accounted] };
}

async function checkReferences(entries, repoRoot, { checkPaths = true } = {}) {
  const byId = new Map();
  for (const entry of entries) {
    if (byId.has(entry.id)) throw entryError(`knowledge/${entry.path}`, `id ${entry.id} is also used by knowledge/${byId.get(entry.id).path}`);
    byId.set(entry.id, entry);
  }
  const findings = await knownFindings(repoRoot);
  for (const entry of entries) {
    const where = `knowledge/${entry.path}`;
    for (const source of entry.sources) {
      if (ENTRY_REFERENCE.test(source)) {
        if (!byId.has(source)) throw entryError(where, `source ${source} is not an entry`);
      } else if (FINDING.test(source)) {
        if (!findings.has(source)) throw entryError(where, `finding ${source} is not in any projects/*/findings.md`);
      } else if (source.includes("/") || /^[\w.-]+\.[a-z]+$/i.test(source)) {
        if (checkPaths && !existsSync(resolve(repoRoot, source))) throw entryError(where, `source path ${source} does not exist`);
      } else if (!OTHER_REFERENCE.test(source)) {
        throw entryError(where, `source ${source} is not an entry id, a finding, a repository path, D-n, OD-n, Q-n, or #n`);
      }
    }
    if (Array.isArray(entry.enforcedBy)) {
      for (const path of entry.enforcedBy) {
        if (checkPaths && !existsSync(resolve(repoRoot, path))) throw entryError(where, `enforcedBy path ${path} does not exist`);
      }
    }
    for (const key of ["supersedes", "supersededBy"]) {
      if (entry[key] && !byId.has(entry[key])) throw entryError(where, `${key} ${entry[key]} is not an entry`);
    }
    if (entry.supersededBy && byId.get(entry.supersededBy).supersedes !== entry.id) {
      throw entryError(where, `${entry.supersededBy} must say supersedes: ${entry.id}`);
    }
    if (entry.supersedes && byId.get(entry.supersedes).supersededBy !== entry.id) {
      throw entryError(where, `${entry.supersedes} must say supersededBy: ${entry.id}`);
    }
  }
}

const INDEX_FIELDS = ["id", "title", "class", "status", "audience", "phases", "path", "sources", "enforcedBy", "supersedes", "supersededBy", "files", "date", "decidedBy"];

function indexRow(entry) {
  const row = {};
  for (const key of INDEX_FIELDS) {
    if (entry[key] !== undefined && entry[key] !== null) row[key] = entry[key];
  }
  return row;
}

// The index of every entry, sorted by id, for people and tools in the
// repository.
export function buildIndex(entries) {
  return {
    schemaVersion: 1,
    note: "Generated by pnpm prepare:knowledge from the front matter of each entry. Do not edit.",
    entries: [...entries].sort((a, b) => a.id.localeCompare(b.id)).map(indexRow),
  };
}

// What a phase agent's sandbox gets: approved delivery entries only. A
// platform entry (how karant.ai itself is built) never reaches a project
// agent, and a proposed or superseded entry is not company knowledge yet or
// any more.
export function packagedIndex(entries, phase = null) {
  return buildIndex(packagedEntries(entries, phase));
}

// The entries a phase agent gets: approved delivery entries tagged for its
// phase or for all phases. Without a phase, every approved delivery entry.
export function packagedEntries(entries, phase = null) {
  return entries.filter(
    (entry) =>
      entry.audience === "delivery" &&
      entry.status === "approved" &&
      (phase === null || entry.phases.includes("all") || entry.phases.includes(phase)),
  );
}
