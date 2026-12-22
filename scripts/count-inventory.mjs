#!/usr/bin/env node
// The inventory count of the vocabulary stage, milestone 0
// (research/foundation-2026-12/vocabulary-stage/INVENTORY.md): every term of
// the four sources has a row, and every row is well formed.
//
//   counts   the number of different `where` values of each source equals
//            the number of entries the source has (57, 248, 49 and 108). For
//            the two sources that are in this repository (GLOSSARY.md and the
//            research notes) the `where` values are also compared with the
//            headings themselves, line by line.
//   lists    every source, fate and ruling comes from its closed list.
//   entries  exactly one keep row per entry; every entry on a merge row and
//            every is_a names a keep row; local and drop rows name no entry.
//   rows     every keep row has a book from 0 to 8; every row has a term, a
//            where, a reason and the platform agent who decided it.
//
// node scripts/count-inventory.mjs            reads every inventory*.csv of the vocabulary-stage folder;
//                                             prints the counts and each problem; exits 1 on any problem.
// node scripts/count-inventory.mjs <file>...  reads these files instead.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const INVENTORY_DIR = "research/foundation-2026-12/vocabulary-stage";

export const COLUMNS = Object.freeze(["source", "term", "where", "fate", "entry", "is_a", "book", "ruling", "reason", "by"]);
// The number of entries (headings) of each source, measured 22 Dec 2026. New has as many as are needed.
export const SOURCES = Object.freeze({ "Org Brain": 57, Karant: 248, "SS Automation": 49, Research: 108, New: null });
export const FATES = Object.freeze(["keep", "merge", "local", "drop"]);
// The cards of the rulings page that INVENTORY.md lists, and "to add" for a conflict the page does not hold yet.
export const RULINGS = Object.freeze(["claim", "unit", "end", "parties", "rater", "sponsor", "body", "criterion", "banked", "enforce", "evidence", "signals", "charter", "grant", "fit", "config", "handback", "new", "to add"]);
// The sources whose headings are in this repository: [file, the pattern of an entry's heading].
export const LOCAL_SOURCES = Object.freeze({
  "Org Brain": [["GLOSSARY.md", /^\*\*.+\*\*:\s*$/]],
  Research: ["B1-work", "B2-actors", "B3-signals", "B4-knowledge"].map((name) => [`research/foundation-2026-12/notes/${name}.md`, /^#### /]),
});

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

/** The headings of the sources that are in this repository: { source: ["file:line"] }. */
export function localHeadings(root = ROOT) {
  const out = {};
  for (const [source, files] of Object.entries(LOCAL_SOURCES)) {
    out[source] = files.flatMap(([file, pattern]) =>
      readFileSync(join(root, file), "utf8")
        .split("\n")
        .flatMap((line, index) => (pattern.test(line.trim()) ? [`${file}:${index + 1}`] : [])),
    );
  }
  return out;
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
  const { problems, counts } = checkInventory(rows, localHeadings());
  console.log(`inventory: ${paths.length} file(s), ${counts.rows} rows, ${counts.entries} entries with a keep row, ${counts["rows waiting for a ruling"]} rows waiting for a ruling.`);
  for (const [source, { where, expected, rows: count }] of Object.entries(counts.sources)) console.log(`  ${source}: ${where} of ${expected ?? "any number of"} entries have a row (${count} rows)`);
  console.log(`  fates: ${Object.entries(counts.fates).map(([fate, count]) => `${fate} ${count}`).join(", ")}`);
  const all = [...shape, ...problems];
  console.log(`  problems: ${all.length}`);
  for (const problem of all) console.log(`  - ${problem}`);
  return all.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv.slice(2)));
