#!/usr/bin/env node
// The inventory count of the vocabulary stage, milestone 0
// (docs/vocabulary-stage/INVENTORY.md): every term of
// the four sources has a row, and every row is well formed.
//
//   counts   the number of different `where` values of each source equals
//            the number of entries the source has (57, 248, 49 and 108). For
//            the two sources git can read here, the `where` values are also
//            compared with the headings themselves, line by line, at a named
//            commit: GLOSSARY.md at the commit INVENTORY.md names, and the
//            research notes at the commit INVENTORY.md names for the branch
//            (or tag) that keeps the research record; the research notes are
//            not on the main branch. A branch or tag that is missing, or whose
//            head is another commit, is a problem. Where git cannot read the
//            commit at all (a shallow copy), the script says that it could
//            only count that source.
//   lists    every source, fate and ruling comes from its closed list.
//   entries  exactly one keep row per entry; every entry on a merge row and
//            every is_a names a keep row; local and drop rows name no entry.
//   rows     every keep row has a book from 0 to 8; every row has a term, a
//            where, a reason and the platform agent who decided it.
//
// node scripts/count-inventory.mjs            reads every inventory*.csv of the vocabulary-stage folder;
//                                             prints the counts and each problem; exits 1 on any problem.
// node scripts/count-inventory.mjs <file>...  reads these files instead.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const INVENTORY_DIR = "docs/vocabulary-stage";

export const COLUMNS = Object.freeze(["source", "term", "where", "fate", "entry", "is_a", "book", "ruling", "reason", "by"]);
// The number of entries (headings) of each source, measured 22 Dec 2026. New has as many as are needed.
export const SOURCES = Object.freeze({ "Org Brain": 57, Karant: 248, "SS Automation": 49, Research: 108, New: null });
export const FATES = Object.freeze(["keep", "merge", "local", "drop"]);
// The cards of the rulings page that INVENTORY.md lists, and "to add" for a conflict the page does not hold yet.
export const RULINGS = Object.freeze(["claim", "unit", "end", "parties", "rater", "sponsor", "body", "criterion", "banked", "enforce", "evidence", "signals", "charter", "grant", "fit", "config", "handback", "new", "rule", "wait", "to add"]);
// The sources git can read here: the files and the pattern of an entry's heading.
export const LOCAL_SOURCES = Object.freeze({
  "Org Brain": { files: ["GLOSSARY.md"], heading: /^\*\*.+\*\*:\s*$/ },
  Research: { files: ["B1-work", "B2-actors", "B3-signals", "B4-knowledge"].map((name) => `research/foundation-2026-12/notes/${name}.md`), heading: /^#### / },
});
// GLOSSARY.md is read as it was when the rows were written (INVENTORY.md, "Sources and counts"),
// so that later changes to the glossary do not move the lines under the inventory.
export const GLOSSARY_COMMIT = "9ecfaeb90977ec4702bea21346d7bd68c5de268a";
// The line of INVENTORY.md that names where the research record is kept.
export const RECORD_LINE = /Research record: (branch|tag) `([^`]+)` at commit `([0-9a-f]{40})`/;

/** Reads CSV text (quoted fields, doubled quotes, commas and new lines inside quotes): [[field]]. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field === "") quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (field !== "" || row.length > 0) rows.push([...row, field]);
  return rows.filter((cells) => cells.some((cell) => cell !== ""));
}

/** The rows of inventory files: [{ file, line, ...columns }], and the problems of their shape. */
export function readRows(files) {
  const rows = [];
  const problems = [];
  for (const { path, text } of files) {
    const [header, ...records] = parseCsv(text);
    if (!header || header.join() !== COLUMNS.join()) {
      problems.push(`${path}: the first row is not ${COLUMNS.join(",")}`);
      continue;
    }
    records.forEach((cells, index) => {
      const at = `${path} row ${index + 2}`;
      if (cells.length !== COLUMNS.length) problems.push(`${at}: ${cells.length} fields, not ${COLUMNS.length}`);
      else rows.push({ at, ...Object.fromEntries(COLUMNS.map((column, position) => [column, cells[position].trim()])) });
    });
  }
  return { rows, problems };
}

const name = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * headings: { source: ["file:line"] } for the sources whose headings can be read here, or {}.
 * Returns { problems: [text], counts: { sources, fates, entries, rows } }.
 */
export function checkInventory(rows, headings = {}) {
  const problems = [];
  const where = Object.fromEntries(Object.keys(SOURCES).map((source) => [source, new Set()]));
  const keeps = new Map();
  for (const row of rows) {
    if (!(row.source in SOURCES)) problems.push(`${row.at}: the source "${row.source}" is not one of ${Object.keys(SOURCES).join(", ")}`);
    else if (row.where) where[row.source].add(row.where);
    for (const column of ["term", "where", "reason", "by"]) if (!row[column]) problems.push(`${row.at}: no ${column}`);
    if (!FATES.includes(row.fate)) problems.push(`${row.at}: the fate "${row.fate}" is not one of ${FATES.join(", ")}`);
    if (row.ruling && !RULINGS.includes(row.ruling)) problems.push(`${row.at}: the ruling "${row.ruling}" is not a card of the rulings page or "to add"`);
    if ((row.fate === "keep" || row.fate === "merge") && !row.entry) problems.push(`${row.at}: a ${row.fate} row names no entry`);
    if ((row.fate === "local" || row.fate === "drop") && row.entry) problems.push(`${row.at}: a ${row.fate} row names the entry "${row.entry}"`);
    if (row.fate === "keep") {
      if (!/^[0-8]$/.test(row.book)) problems.push(`${row.at}: a keep row with the book "${row.book}", not 0 to 8`);
      if (row.entry) keeps.set(name(row.entry), [...(keeps.get(name(row.entry)) ?? []), row]);
    }
    if (row.is_a && row.fate !== "keep") problems.push(`${row.at}: is_a on a ${row.fate} row`);
  }
  for (const [entry, sharing] of keeps) if (sharing.length > 1) problems.push(`the entry "${entry}" has ${sharing.length} keep rows: ${sharing.map((row) => row.at).join("; ")}`);
  for (const row of rows) {
    if (row.fate === "merge" && row.entry && !keeps.has(name(row.entry))) problems.push(`${row.at}: merges into "${row.entry}", which has no keep row`);
    if (row.is_a && !keeps.has(name(row.is_a))) problems.push(`${row.at}: is a "${row.is_a}", which has no keep row`);
    if (row.is_a && name(row.is_a) === name(row.entry)) problems.push(`${row.at}: is a kind of itself`);
  }
  for (const [source, expected] of Object.entries(SOURCES)) {
    if (expected !== null && where[source].size !== expected) problems.push(`${source}: ${where[source].size} different where values, not ${expected}`);
    if (!headings[source]) continue;
    const real = new Set(headings[source]);
    for (const place of real) if (!where[source].has(place)) problems.push(`${source}: the heading at ${place} has no row`);
    for (const place of where[source]) if (!real.has(place)) problems.push(`${source}: ${place} is not the line of a heading`);
  }
  const tally = (key) => Object.fromEntries([...new Set(rows.map((row) => row[key]))].sort().map((value) => [value, rows.filter((row) => row[key] === value).length]));
  return {
    problems,
    counts: {
      rows: rows.length,
      sources: Object.fromEntries(Object.entries(SOURCES).map(([source, expected]) => [source, { where: where[source].size, expected, rows: rows.filter((row) => row.source === source).length }])),
      fates: tally("fate"),
      entries: keeps.size,
      "rows waiting for a ruling": rows.filter((row) => row.ruling).length,
    },
  };
}

const runGit = (root) => (...args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).replace(/\n$/, "");
  } catch {
    return null;
  }
};

/**
 * The headings of the sources git can read here, each at its named commit:
 * { headings: { source: ["file:line"] }, problems: [text], notes: [text] }.
 * record: { kind: "branch" | "tag", name, commit } from INVENTORY.md, or null when it names none (then the research notes are read
 * from the working tree). git(...args) gives a command's output, or null when it fails.
 * A source that could not be read has no headings, and a note or a problem says why.
 */
export function sourceHeadings({ record = null, git, workingFile = () => null }) {
  const problems = [];
  const notes = [];
  const headings = {};
  const shallow = git("rev-parse", "--is-shallow-repository") === "true";
  const linesOf = ({ files, heading }, read) => {
    const out = [];
    for (const file of files) {
      const text = read(file);
      if (text === null) return null;
      text.split("\n").forEach((line, index) => heading.test(line.trim()) && out.push(`${file}:${index + 1}`));
    }
    return out;
  };
  const at = (commit) => (file) => git("show", `${commit}:${file}`);
  // A shallow copy is the one case where not reading a source is expected: it is said, and the run goes on.
  // Anywhere else a source that cannot be read is a problem, and a source read with no heading in it is one too:
  // counts that were compared with nothing have not passed.
  const cannot = (source, commit) => {
    if (shallow) notes.push(`${source}: could only count. Commit ${commit.slice(0, 7)} is not in this copy of the repository${shallow ? " (a shallow copy)" : ""}, so the where values were not compared with the headings.`);
    else problems.push(`${source}: could not be read. Commit ${commit.slice(0, 7)} is not in this copy of the repository, though the copy is whole, so nothing was compared`);
  };
  const empty = (source, list) => list.length === 0 && problems.push(`${source}: was read and holds no heading, so nothing was compared`);

  const glossary = linesOf(LOCAL_SOURCES["Org Brain"], at(GLOSSARY_COMMIT));
  if (glossary) (headings["Org Brain"] = glossary), empty("Org Brain", glossary);
  else cannot("Org Brain", GLOSSARY_COMMIT);

  if (!record) {
    const research = linesOf(LOCAL_SOURCES.Research, workingFile);
    if (research) (headings.Research = research), empty("Research", research);
    else problems.push("Research: the research notes are not in the working tree and INVENTORY.md names no branch or tag for the research record");
    return { headings, problems, notes };
  }
  // A branch is looked up as this copy last fetched it from origin, then as a local branch.
  const refs = record.kind === "tag" ? [`refs/tags/${record.name}`] : [`refs/remotes/origin/${record.name}`, `refs/heads/${record.name}`];
  const head = refs.map((ref) => git("rev-parse", "-q", "--verify", `${ref}^{commit}`)).find((commit) => commit !== null) ?? null;
  const called = `the ${record.kind} ${record.name}`;
  if (head === null) {
    if (shallow) notes.push(`Research: ${called} is not in this shallow copy, so it was not checked.`);
    else problems.push(`Research: ${called} is missing; INVENTORY.md says it stands at commit ${record.commit.slice(0, 7)}`);
  } else if (head !== record.commit) problems.push(`Research: ${called} points at ${head.slice(0, 7)}, not at ${record.commit.slice(0, 7)} as INVENTORY.md says`);
  const research = linesOf(LOCAL_SOURCES.Research, at(record.commit));
  if (research) (headings.Research = research), empty("Research", research);
  else cannot("Research", record.commit);
  return { headings, problems, notes };
}

/** What INVENTORY.md says about the research record: { kind, name, commit } or null. */
export function researchRecord(inventoryRules) {
  const match = RECORD_LINE.exec(inventoryRules ?? "");
  return match ? { kind: match[1], name: match[2], commit: match[3] } : null;
}

function main(argv) {
  const dir = join(ROOT, INVENTORY_DIR);
  const paths = argv.length > 0 ? argv.map((path) => resolve(path)) : readdirSync(dir).filter((file) => /^inventory.*\.csv$/.test(file)).sort().map((file) => join(dir, file));
  const missing = paths.filter((path) => !existsSync(path));
  if (missing.length > 0 || paths.length === 0) {
    console.error(missing.length > 0 ? `No such file: ${missing.join(", ")}` : `No inventory*.csv in ${INVENTORY_DIR}.`);
    return 1;
  }
  const { rows, problems: shape } = readRows(paths.map((path) => ({ path: path.replace(`${ROOT}/`, ""), text: readFileSync(path, "utf8") })));
  const rules = existsSync(join(dir, "INVENTORY.md")) ? readFileSync(join(dir, "INVENTORY.md"), "utf8") : null;
  const record = researchRecord(rules);
  const sources = sourceHeadings({ record, git: runGit(ROOT), workingFile: (file) => (existsSync(join(ROOT, file)) ? readFileSync(join(ROOT, file), "utf8") : null) });
  const { problems: rowProblems, counts } = checkInventory(rows, sources.headings);
  const problems = [...sources.problems, ...rowProblems];
  console.log(`inventory: ${paths.length} file(s), ${counts.rows} rows, ${counts.entries} entries with a keep row, ${counts["rows waiting for a ruling"]} rows waiting for a ruling.`);
  for (const [source, { where, expected, rows: count }] of Object.entries(counts.sources)) console.log(`  ${source}: ${where} of ${expected ?? "any number of"} entries have a row (${count} rows)${sources.headings[source] ? `, each where compared with the ${sources.headings[source].length} headings` : expected === null ? "" : ", counted only"}`);
  console.log(`  research record: ${record ? `${record.kind} ${record.name} at commit ${record.commit.slice(0, 7)}` : "INVENTORY.md names no branch or tag; the research notes are read from the working tree"}`);
  for (const note of sources.notes) console.log(`  note: ${note}`);
  console.log(`  fates: ${Object.entries(counts.fates).map(([fate, count]) => `${fate} ${count}`).join(", ")}`);
  const all = [...shape, ...problems];
  console.log(`  problems: ${all.length}`);
  for (const problem of all) console.log(`  - ${problem}`);
  return all.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv.slice(2)));
