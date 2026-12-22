#!/usr/bin/env node
// The dictionary checks of the vocabulary stage, milestone 0
// (research/foundation-2026-12/vocabulary-stage/ENTRY-FORM.md, "What the
// checks hold"). Each check prints a count. Nothing here fails `pnpm check`:
// the script reports, and exits 1 only with --strict.
//
//   1 form        every entry has a heading and every labelled line, with
//                 values from the closed lists.
//   2 links       every link leads to exactly one entry, and every entry is
//                 linked from at least one book.
//   3 order       no definition links to an entry of a later book, and the
//                 links between definitions form no circle.
//   3a map        the map of concepts is built from GLOSSARY.md alone: every
//                 labelled value is an entry or a member of its closed list.
//   4 one entry   no term twice, no avoided word that is another entry's
//                 term, no name in code claimed by two entries.
//   5 in code     every name under "In code" exists; every table, column,
//                 command and value set is named by some entry.
//   6             is the vocabulary lint (scripts/lint-vocabulary.mjs --older).
//   7 confirmed   a changed entry flags every entry, book section and code
//                 place tied to it until each is confirmed again.
//
// An entry is read in two forms. The new form is a level 3 heading followed
// by its definition and labelled lines ("- **Book:** 4. Work"). The old form
// is today's bold line ("**Platform agent**:") with "_Avoid_:" and
// "_In code_:" lines. An old-form entry fails check 1 by definition; checks 4,
// 5 and 7 still measure it, so today's numbers mean something.
//
// node scripts/check-dictionary.mjs                 the counts for GLOSSARY.md and books/
// node scripts/check-dictionary.mjs --list          also every finding
// node scripts/check-dictionary.mjs --strict        exit 1 when any check has a finding
// node scripts/check-dictionary.mjs --map           print the map of concepts as JSON, and nothing else
// node scripts/check-dictionary.mjs --dir <folder>  read <folder>/GLOSSARY.md, <folder>/books/ and,
//                                                   when it is there, <folder>/code-inventory.json
// node scripts/check-dictionary.mjs --confirm "<entry>" [--dependent <id>]
//                                                   record that the entry's dependents (or one) were
//                                                   read again against the entry as it is now
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------- closed lists

export const BOOKS = Object.freeze([
  "0. How to read these books",
  "1. Identity and record",
  "2. Knowing",
  "3. Authority",
  "4. Work",
  "5. Infrastructure",
  "6. Communication",
  "7. The product",
  "8. Measuring it",
]);
// The labelled lines of an entry, in the order the form gives them.
export const LABELS = Object.freeze(["Book", "Is a", "Differs from", "Avoid", "In code", "From"]);
export const OPTIONAL_LABELS = Object.freeze(["Tradition"]);
export const CODE_KINDS = Object.freeze(["table", "column", "file", "command", "value set"]);
export const SOURCES = Object.freeze(["Karant", "SS Automation", "Org Brain", "new"]);
export const POSITION_WORDS = Object.freeze(["requester", "doer", "rater", "decider", "sponsor"]);
export const LINKS_START = "<!-- entry links: start -->";
export const LINKS_END = "<!-- entry links: end -->";
export const CONFIRMED_PATH = "generated/dictionary-confirmed.json";

// ---------------------------------------------------------------- reading

/** A term as it is compared: lower case, one space between words. */
export const normalize = (text) => text.toLowerCase().replace(/\s+/g, " ").trim();

/** The address GitHub gives a heading. */
export const slug = (heading) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

const withoutCode = (text) => text.replace(/`[^`]*`/g, " ");

/** The links in a piece of prose: [{ label, kind: "entry" | "other" }]. Code spans are not read. */
export function linksIn(text) {
  const out = [];
  const prose = withoutCode(text);
  for (const match of prose.matchAll(/(!?)\[([^\]\[]+)\](?:\[([^\]\[]*)\]|(\()|(:))?/g)) {
    const [, image, first, second, inline, definition] = match;
    if (definition && prose.lastIndexOf("\n", match.index) + 1 === match.index) continue; // a link's address line
    if (image || inline) out.push({ label: normalize(first), kind: "other" });
    else out.push({ label: normalize(second || first), kind: "entry" });
  }
  return out;
}

/** The names an old-form heading carries: "Pause / resume (a delegate agent)" names pause and resume. */
const oldFormNames = (heading) =>
  heading
    .replace(/\s*\([^)]*\)\s*$/, "")
    .split(" / ")
    .map(normalize)
    .filter(Boolean);

// Splits "a, b (x, y), c" at the commas outside brackets.
function splitOutside(list, separator) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const char of list) {
    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === separator && depth === 0) {
      parts.push(current);
      current = "";
    } else current += char;
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

const avoidWords = (line) => splitOutside(line.replace(/\*\*/g, ""), ",").map((raw) => normalize(raw.replace(/\s*\([^)]*\)\s*$/, ""))).filter(Boolean);

/**
 * Reads a dictionary file.
 * entries: [{ term, names, line, form: "new" | "old", definition, fields: { label: [value] }, strays }]
 * groups:  level 3 headings that hold old-form entries (not entries themselves).
 * linkList: the lines between the two marker comments, or null when there are no markers.
 */
export function parseDictionary(text) {
  const entries = [];
  const groups = [];
  let linkList = null;
  let entry = null;
  let heading = null; // the last level 3 heading, until we know what it is
  let fenced = false;
  let inLinkList = false;
  const close = () => {
    if (entry) entry.definition = entry.definitionLines.join("\n").trim();
    entry = null;
  };
  text.split("\n").forEach((raw, index) => {
    const line = raw.trim();
    const number = index + 1;
    if (/^(```|~~~)/.test(line)) {
      fenced = !fenced;
      return;
    }
    if (fenced) return;
    if (line === LINKS_START) {
      close();
      inLinkList = true;
      linkList = [];
      return;
    }
    if (line === LINKS_END) {
      inLinkList = false;
      return;
    }
    if (inLinkList) {
      if (line) linkList.push(line);
      return;
    }
    const head = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (head) {
      close();
      heading = null;
      if (head[1].length === 3) {
        entry = { term: head[2], names: [normalize(head[2])], line: number, form: "new", definitionLines: [], fields: {}, strays: [], labelled: false };
        entries.push(entry);
        heading = entry;
      }
      return;
    }
    const bold = /^\*\*(.+?)\*\*:\s*$/.exec(line);
    if (bold) {
      // The level 3 heading above was a group of old-form entries, not an entry.
      if (heading) {
        entries.splice(entries.indexOf(heading), 1);
        groups.push({ term: heading.term, line: heading.line });
        heading = null;
      }
      close();
      entry = { term: bold[1], names: oldFormNames(bold[1]), line: number, form: "old", definitionLines: [], fields: {}, strays: [], labelled: false };
      entries.push(entry);
      return;
    }
    if (!entry) return;
    if (entry.form === "old") {
      if (!line) return close();
      const field = /^_([^_]+)_:\s*(.*)$/.exec(line);
      if (field) (entry.fields[field[1]] ??= []).push(field[2]);
      else entry.definitionLines.push(line);
      return;
    }
    const field = /^- \*\*([^*:]+):\*\*\s*(.*)$/.exec(line);
    if (field) {
      entry.labelled = true;
      (entry.fields[field[1]] ??= []).push(field[2].trim());
      (entry.order ??= []).push(field[1]);
    } else if (!entry.labelled) entry.definitionLines.push(line);
    else if (line) entry.strays.push({ line: number, text: line });
  });
  close();
  return { entries, groups, linkList };
}

/** The sections of a book: [{ id, title, line, text }], one per heading. */
export function bookSections(path, text) {
  const sections = [];
  let current = null;
  let fenced = false;
  let inLinkList = false;
  text.split("\n").forEach((raw, index) => {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) return;
    if (line === LINKS_START || line === LINKS_END) {
      inLinkList = line === LINKS_START;
      return;
    }
    if (inLinkList) return;
    const head = /^#{1,6}\s+(.+?)\s*$/.exec(line);
    if (head) {
      current = { id: `book:${path}#${slug(head[1])}`, title: head[1], line: index + 1, text: "" };
      sections.push(current);
    } else if (current) current.text += `${raw}\n`;
  });
  return sections;
}

/** The link list a script writes at the foot of a file: one line per entry. prefix: "" in the dictionary, "../GLOSSARY.md" in a book. */
export function linkList(entries, prefix = "") {
  return entries
    .filter((entry) => entry.form === "new")
    .map((entry) => `[${normalize(entry.term)}]: ${prefix}#${slug(entry.term)}`)
    .sort();
}

const first = (entry, label) => entry.fields[label]?.[0];
const byName = (entries) => {
  const map = new Map();
  for (const entry of entries) for (const name of entry.names) map.set(name, [...(map.get(name) ?? []), entry]);
  return map;
};
const fromProjects = (entry) => (first(entry, "From") ?? "").split(",").map((project) => project.trim()).filter(Boolean);
const bookNumber = (entry) => {
  const index = BOOKS.indexOf(first(entry, "Book"));
  return index < 0 ? null : index;
};
/** The entry links of an entry's own text. where: "definition" | "Is a" | "Differs from" | "Tradition". */
function entryLinks(entry) {
  if (entry.form === "old") {
    // The old form marks another entry's term in bold.
    return [...withoutCode(entry.definition).matchAll(/\*\*([^*]+)\*\*/g)].map((match) => ({ label: normalize(match[1]), kind: "bold", where: "definition" }));
  }
  const out = linksIn(entry.definition).map((link) => ({ ...link, where: "definition" }));
  for (const label of ["Is a", "Differs from", "Tradition"]) for (const value of entry.fields[label] ?? []) out.push(...linksIn(value).map((link) => ({ ...link, where: label })));
  return out;
}

/** The names on an entry's "In code" line: [{ name, kind }]; kind is null in the old form or when it is not written as the form asks. */
export function codeNames(entry) {
  const lines = entry.fields["In code"] ?? [];
  if (entry.form === "old") return lines.flatMap((line) => [...line.matchAll(/`([^`]+)`/g)].map((match) => ({ name: match[1], kind: null })));
  return lines.flatMap((line) =>
    line === "none yet"
      ? []
      : splitOutside(line, ";").map((item) => {
          const match = /^`([^`]+)` \(([^)]+)\)$/.exec(item);
          return match ? { name: match[1], kind: match[2] } : { name: item, kind: null };
        }),
  );
}

// ---------------------------------------------------------------- check 1: form

const sentences = (text) => withoutCode(text).split(/[.?!](?:\s|$)/).filter((part) => /\w/.test(part)).length;

export function checkForm({ entries, groups }) {
  const findings = [];
  const add = (entry, message) => findings.push({ entry: entry.term, line: entry.line, message });
  for (const group of groups) findings.push({ entry: group.term, line: group.line, message: "a level 3 heading that is not an entry" });
  for (const entry of entries) {
    if (entry.form === "old") {
      add(entry, "no heading: the entry is a bold line (old form)");
      for (const label of LABELS) add(entry, `no "${label}" line in the new form`);
      continue;
    }
    if (!entry.definition) add(entry, "no definition after the heading");
    else if (/\n\s*\n/.test(entry.definition) || sentences(entry.definition) > 2) add(entry, "the definition is more than two sentences");
    for (const label of LABELS) {
      const values = entry.fields[label] ?? [];
      if (values.length === 0) add(entry, `no "${label}" line`);
      if (values.length > 1) add(entry, `"${label}" is given ${values.length} times`);
    }
    for (const label of Object.keys(entry.fields)) if (!LABELS.includes(label) && !OPTIONAL_LABELS.includes(label)) add(entry, `"${label}" is not a labelled line of the form`);
    const expected = [...LABELS, ...OPTIONAL_LABELS].filter((label) => entry.order?.includes(label));
    if (entry.order && entry.order.filter((label) => expected.includes(label)).join() !== expected.join()) add(entry, "the labelled lines are not in the form's order");
    for (const stray of entry.strays) findings.push({ entry: entry.term, line: stray.line, message: "text after the labelled lines" });

    const book = first(entry, "Book");
    if (book !== undefined && !BOOKS.includes(book)) add(entry, `Book "${book}" is not one of the nine`);
    const isA = first(entry, "Is a");
    if (isA !== undefined && isA !== "nothing" && !/^\[[^\]\[]+\](\[[^\]\[]+\])?$/.test(isA)) add(entry, '"Is a" is neither one link nor the word nothing');
    const differs = first(entry, "Differs from");
    if (differs !== undefined && differs !== "nothing") {
      const match = /^\[[^\]\[]+\](?:\[[^\]\[]+\])?, by (what|who): (\S.*)$/.exec(differs);
      if (!match) add(entry, '"Differs from" is not "[neighbour], by what: rule", "[neighbour], by who: rule" or the word nothing');
      else if (match[1] === "who" && !POSITION_WORDS.some((word) => new RegExp(`\\b${word}s?\\b`, "i").test(match[2]))) add(entry, `a "by who" rule names none of the position words (${POSITION_WORDS.join(", ")})`);
    }
    const avoid = first(entry, "Avoid");
    if (avoid !== undefined) {
      if (!avoid) add(entry, '"Avoid" is empty');
      if (/\[[^\]]+\]/.test(avoid)) add(entry, '"Avoid" holds a link');
    }
    const inCode = first(entry, "In code");
    if (inCode !== undefined && inCode !== "none yet") {
      if (!inCode) add(entry, '"In code" is empty');
      for (const { name, kind } of codeNames(entry)) {
        if (kind === null) add(entry, `"In code": ${name} is not written as a name in backticks with its kind in brackets`);
        else if (!CODE_KINDS.includes(kind)) add(entry, `"In code": the kind "${kind}" is not one of ${CODE_KINDS.join(", ")}`);
      }
    }
    const from = first(entry, "From");
    if (from !== undefined) {
      const projects = fromProjects(entry);
      if (projects.length === 0) add(entry, '"From" is empty');
      for (const project of projects) if (!SOURCES.includes(project)) add(entry, `From "${project}" is not one of ${SOURCES.join(", ")}`);
      if (new Set(projects).size !== projects.length) add(entry, '"From" names a project twice');
      if (projects.includes("new") && projects.length > 1) add(entry, '"From" names new together with a project');
    }
  }
  const written = entries.filter((entry) => entry.form === "new");
  written.forEach((entry, index) => {
    if (index > 0 && normalize(written[index - 1].term).localeCompare(normalize(entry.term), "en") > 0) add(entry, `out of alphabetical order: it follows "${written[index - 1].term}"`);
  });
  const failing = new Set(findings.filter((finding) => entries.some((entry) => entry.term === finding.entry && entry.line <= finding.line)).map((finding) => finding.entry)).size;
  return {
    findings,
    counts: {
      entries: entries.length,
      "entries in the old form": entries.filter((entry) => entry.form === "old").length,
      "entries with a finding": Math.min(failing, entries.length),
      "level 3 headings that are not entries": groups.length,
    },
  };
}

// ---------------------------------------------------------------- check 2: links

export function checkLinks({ entries, linkList: written }, books = []) {
  const findings = [];
  const names = byName(entries.filter((entry) => entry.form === "new"));
  let links = 0;
  let boldReferences = 0;
  let boldUnmatched = 0;
  const all = byName(entries);
  const resolve = (link, where, line) => {
    if (link.kind === "other") return findings.push({ entry: where, line, message: `a link of another kind: [${link.label}]` });
    links += 1;
    const found = names.get(link.label) ?? [];
    if (found.length === 0) findings.push({ entry: where, line, message: `[${link.label}] leads to no entry` });
    if (found.length > 1) findings.push({ entry: where, line, message: `[${link.label}] leads to ${found.length} entries` });
  };
  for (const entry of entries) {
    for (const link of entryLinks(entry)) {
      if (link.kind === "bold") {
        boldReferences += 1;
        if (!all.has(link.label)) boldUnmatched += 1;
      } else resolve(link, entry.term, entry.line);
    }
  }
  const inBooks = new Set();
  for (const book of books) {
    for (const section of bookSections(book.path, book.text)) {
      for (const link of linksIn(section.text)) {
        resolve(link, section.id, section.line);
        if (link.kind === "entry") inBooks.add(link.label);
      }
    }
  }
  const unlinked = entries.filter((entry) => !entry.names.some((name) => inBooks.has(name)));
  for (const entry of unlinked) findings.push({ entry: entry.term, line: entry.line, message: "linked from no book" });

  const slugs = new Map();
  for (const entry of entries.filter((item) => item.form === "new")) slugs.set(slug(entry.term), [...(slugs.get(slug(entry.term)) ?? []), entry]);
  for (const [address, sharing] of slugs) if (sharing.length > 1) findings.push({ entry: sharing[1].term, line: sharing[1].line, message: `${sharing.length} entries share the address #${address}` });

  const expected = linkList(entries);
  if (links > 0 || written !== null) {
    if (written === null) findings.push({ entry: "GLOSSARY.md", line: 0, message: "no link list at the foot of the dictionary" });
    else if ([...written].sort().join("\n") !== expected.join("\n")) findings.push({ entry: "GLOSSARY.md", line: 0, message: "the link list at the foot of the dictionary is not what the entries give" });
  }
  for (const book of books) {
    const used = new Set(bookSections(book.path, book.text).flatMap((section) => linksIn(section.text)).filter((link) => link.kind === "entry").map((link) => link.label));
    const wanted = linkList(entries.filter((entry) => entry.names.some((name) => used.has(name))), "../GLOSSARY.md");
    const start = book.text.indexOf(LINKS_START);
    const end = book.text.indexOf(LINKS_END);
    const has = start >= 0 && end > start ? book.text.slice(start + LINKS_START.length, end).split("\n").map((line) => line.trim()).filter(Boolean).sort() : null;
    if (used.size > 0 && (has === null || has.join("\n") !== wanted.join("\n"))) findings.push({ entry: book.path, line: 0, message: "the link list at the foot of the book is missing or not what its links give" });
  }
  return { findings, counts: { links, "bold references to another entry (old form, not links)": boldReferences, "of those, naming no entry as written": boldUnmatched, "book files": books.length, "entries linked from no book": unlinked.length } };
}

// ---------------------------------------------------------------- check 3: order

// The cycles of a graph given as Map(node -> [node]); each cycle is reported once.
function cycles(graph) {
  const found = [];
  const state = new Map();
  const visit = (node, path) => {
    state.set(node, "open");
    for (const next of graph.get(node) ?? []) {
      if (state.get(next) === "open") found.push([...path.slice(path.indexOf(next)), next]);
      else if (!state.has(next) && graph.has(next)) visit(next, [...path, next]);
    }
    state.set(node, "done");
  };
  for (const node of graph.keys()) if (!state.has(node)) visit(node, [node]);
  return found;
}

export function checkOrder({ entries }) {
  const findings = [];
  const names = byName(entries);
  let unplaced = 0;
  let read = 0;
  const definitionGraph = new Map();
  const isAGraph = new Map();
  for (const entry of entries) {
    const own = bookNumber(entry);
    if (own === null) unplaced += 1;
    const key = entry.names[0];
    definitionGraph.set(key, []);
    isAGraph.set(key, []);
    for (const link of entryLinks(entry)) {
      if (link.where !== "definition" && link.where !== "Is a") continue;
      const target = names.get(link.label)?.[0];
      if (!target || target === entry) continue;
      (link.where === "definition" ? definitionGraph : isAGraph).get(key).push(target.names[0]);
      const other = bookNumber(target);
      if (own === null || other === null) continue;
      read += 1;
      if (other > own) findings.push({ entry: entry.term, line: entry.line, message: `${link.where === "definition" ? "the definition links" : '"Is a" points'} to "${target.term}" of a later book (${BOOKS[other]})` });
    }
  }
  for (const cycle of cycles(isAGraph)) findings.push({ entry: cycle[0], line: 0, message: `"Is a" goes round in a circle: ${cycle.join(" -> ")}` });
  for (const cycle of cycles(definitionGraph)) findings.push({ entry: cycle[0], line: 0, message: `definitions go round in a circle: ${cycle.join(" -> ")}` });
  return { findings, counts: { "entries with no book": unplaced, "links between two entries that both have a book": read } };
}

// ---------------------------------------------------------------- check 3a: the map of concepts

/**
 * The map of concepts, from the dictionary alone:
 * nodes [{ term, book, from, avoid, inCode }] and edges [{ from, to, kind }], kind "is a" |
 * "differs from" | "defined with". A finding is a labelled value that is neither an entry nor a
 * member of its closed list, or that is missing: that entry cannot be placed on the map.
 */
export function conceptMap({ entries }) {
  const findings = [];
  const names = byName(entries);
  const nodes = [];
  const edges = [];
  for (const entry of entries) {
    const add = (message) => findings.push({ entry: entry.term, line: entry.line, message });
    const key = entry.names[0];
    const book = first(entry, "Book");
    if (!BOOKS.includes(book)) add(book === undefined ? "no book" : `the book "${book}" is not one of the nine`);
    const projects = fromProjects(entry);
    if (projects.length === 0 || projects.some((project) => !SOURCES.includes(project))) add('"From" is missing or names a project outside its list');
    for (const [label, kind] of [["Is a", "is a"], ["Differs from", "differs from"]]) {
      const value = first(entry, label);
      if (value === undefined) add(`no "${label}"`);
      else if (value !== "nothing") {
        // The neighbour or kind is the first link of the line; the rest is the rule in words.
        const target = names.get(linksIn(value)[0]?.label)?.[0];
        if (!target) add(`"${label}" names no entry`);
        else edges.push({ from: key, to: target.names[0], kind, ...(label === "Differs from" ? { by: /, by (what|who):/.exec(value)?.[1] ?? null } : {}) });
        if (label === "Differs from" && !/, by (what|who): \S/.test(value)) add('"Differs from" does not say by what or by who');
      }
    }
    for (const link of entryLinks(entry).filter((item) => item.where === "definition" && item.kind !== "other")) {
      const target = names.get(link.label)?.[0];
      if (target && target !== entry) edges.push({ from: key, to: target.names[0], kind: "defined with" });
    }
    const inCode = codeNames(entry);
    for (const { name, kind } of inCode) if (entry.form === "new" && !CODE_KINDS.includes(kind)) add(`"In code": ${name} has no kind from the closed list`);
    nodes.push({ term: key, book: BOOKS.includes(book) ? book : null, from: projects, avoid: (entry.fields.Avoid ?? []).flatMap(avoidWords), inCode });
  }
  const unique = [...new Map(edges.map((edge) => [`${edge.from}|${edge.to}|${edge.kind}`, edge])).values()];
  const cannot = new Set(findings.map((finding) => finding.entry)).size;
  return { nodes, edges: unique, findings, counts: { nodes: nodes.length, edges: unique.length, "entries that cannot be placed on the map": cannot } };
}

// ---------------------------------------------------------------- check 4: one entry per concept

export function checkOneEntry({ entries }) {
  const findings = [];
  const names = byName(entries);
  for (const [name, sharing] of names) if (sharing.length > 1) findings.push({ entry: sharing[1].term, line: sharing[1].line, message: `the term "${name}" has ${sharing.length} entries` });
  let avoided = 0;
  for (const entry of entries) {
    for (const word of (entry.fields.Avoid ?? []).flatMap(avoidWords)) {
      avoided += 1;
      const other = names.get(word)?.find((candidate) => candidate !== entry);
      if (other) findings.push({ entry: entry.term, line: entry.line, message: `avoids "${word}", which is the term of the entry "${other.term}"` });
    }
  }
  const claims = new Map();
  for (const entry of entries) for (const { name, kind } of codeNames(entry)) claims.set(`${kind ?? "name"} ${name}`, new Set([...(claims.get(`${kind ?? "name"} ${name}`) ?? []), entry.term]));
  for (const [name, claimants] of claims) if (claimants.size > 1) findings.push({ entry: [...claimants][1], line: 0, message: `the ${name} is claimed by ${claimants.size} entries: ${[...claimants].join("; ")}` });
  return { findings, counts: { "avoided words": avoided, "names in code": claims.size } };
}

// ---------------------------------------------------------------- check 5: in code

/**
 * What is in the code: { tables, columns, commands, valueSets, files }, each a sorted list.
 * Tables are "<database>.<table>" and columns "<database>.<table>.<column>", read from the three
 * schemas (platform, agent bus, experiments) as a database builds them in memory (PGlite), never
 * from a second copy of a schema.
 */
export async function codeInventory(root = ROOT) {
  const { PGlite } = await import("@electric-sql/pglite");
  const columnsOf = async (pg, database) => {
    const { rows } = await pg.query("select table_name, column_name from information_schema.columns c join information_schema.tables t using (table_schema, table_name) where table_schema = 'public' and t.table_type = 'BASE TABLE' order by 1, 2");
    return rows.map((row) => `${database}.${row.table_name}.${row.column_name}`);
  };
  const schema = await import(pathToFileURL(join(root, "lib/platform-schema.mjs")).href);
  const platform = new PGlite();
  for (const role of [schema.CALIBRATION_WRITER_ROLE, schema.FINDINGS_READER_ROLE].filter(Boolean)) await platform.exec(`create role ${role} nologin`);
  await schema.ensureSchema({ query: (text, params = []) => platform.query(text, params) });
  const bus = new PGlite();
  await bus.exec("create role agent_bus_app nologin");
  await bus.exec(readFileSync(join(root, "docs/agent-bus/schema.sql"), "utf8"));
  const experiments = new PGlite();
  await experiments.exec(readFileSync(join(root, "experiments/schema.sql"), "utf8"));
  const columns = [];
  for (const [database, pg] of Object.entries({ platform, agent_bus: bus, experiments })) {
    columns.push(...(await columnsOf(pg, database)));
    await pg.close();
  }

  const { VOCABULARY } = await import(pathToFileURL(join(root, "lib/vocabulary.mjs")).href);
  const { COMMANDS } = await import(pathToFileURL(join(root, "lib/commands/index.mjs")).href);
  // agentctl keeps its commands as the methods of one object; they are read from its text.
  const agentctl = readFileSync(join(root, "scripts/agentctl.mjs"), "utf8");
  const body = agentctl.slice(agentctl.indexOf("\nconst commands = {"), agentctl.indexOf("\n};", agentctl.indexOf("\nconst commands = {")));
  const agentctlCommands = [...body.matchAll(/^  (?:async )?(?:"([\w-]+)"|([\w-]+))\s*\(/gm)].map((match) => `agentctl ${match[1] ?? match[2]}`);
  const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\0").filter(Boolean);
  return {
    tables: [...new Set(columns.map((column) => column.split(".").slice(0, 2).join(".")))].sort(),
    columns: columns.sort(),
    commands: [...Object.keys(COMMANDS).map((name) => `ob ${name}`), ...agentctlCommands].sort(),
    valueSets: Object.keys(VOCABULARY).sort(),
    files,
  };
}

// The things a name can be, by kind: every full name it fits. A table may be written without its
// database and a column as "table.column"; either then fits every database that has it.
function fits(name, kind, inventory) {
  const tail = (full, parts) => full.split(".").slice(-parts).join(".");
  if (kind === "table") return inventory.tables.filter((table) => table === name || tail(table, 1) === name);
  if (kind === "column") return inventory.columns.filter((column) => column === name || tail(column, 2) === name);
  if (kind === "command") return inventory.commands.filter((command) => command === name || command.startsWith(`${name} `));
  if (kind === "value set") return inventory.valueSets.filter((set) => set === name);
  if (kind === "file") {
    const path = name.replace(/\/$/, "");
    return inventory.files.some((file) => file === path || file.startsWith(`${path}/`)) ? [path] : [];
  }
  return [];
}

export function checkInCode({ entries }, inventory) {
  const findings = [];
  const named = { table: new Set(), column: new Set(), command: new Set(), "value set": new Set() };
  let names = 0;
  let found = 0;
  for (const entry of entries) {
    for (const { name, kind } of codeNames(entry)) {
      names += 1;
      // The old form gives no kind: the name is tried as each kind in turn.
      const kinds = kind === null ? ["file", "table", "column", "value set", "command"] : [kind];
      const matches = kinds.map((candidate) => ({ kind: candidate, full: fits(name, candidate, inventory) })).filter((match) => match.full.length > 0);
      if (matches.length === 0) {
        findings.push({ entry: entry.term, line: entry.line, message: kind ? `\`${name}\` (${kind}) is not in the code` : `\`${name}\` is not found as a file, table, column, command or value set` });
        continue;
      }
      found += 1;
      if (kind !== null && kind !== "file" && kind !== "command" && matches[0].full.length > 1) findings.push({ entry: entry.term, line: entry.line, message: `\`${name}\` (${kind}) fits ${matches[0].full.length} places: ${matches[0].full.join(", ")}` });
      for (const match of matches) for (const full of match.full) named[match.kind]?.add(full);
    }
  }
  const unnamed = {
    table: inventory.tables.filter((table) => !named.table.has(table)),
    column: inventory.columns.filter((column) => !named.column.has(column)),
    command: inventory.commands.filter((command) => !named.command.has(command)),
    "value set": inventory.valueSets.filter((set) => !named["value set"].has(set)),
  };
  for (const [kind, list] of Object.entries(unnamed)) for (const name of list) findings.push({ entry: name, line: 0, message: `the ${kind} ${name} is named by no entry` });
  return {
    findings,
    counts: {
      "names under In code": names,
      "of those, found in the code": found,
      "tables named by no entry": `${unnamed.table.length} of ${inventory.tables.length}`,
      "columns named by no entry": `${unnamed.column.length} of ${inventory.columns.length}`,
      "commands named by no entry": `${unnamed.command.length} of ${inventory.commands.length}`,
      "value sets named by no entry": `${unnamed["value set"].length} of ${inventory.valueSets.length}`,
    },
  };
}

// ---------------------------------------------------------------- check 7: confirmed again

/** An entry's meaning as one short hash: its definition, its kind and what separates it from its neighbour. */
export function fingerprint(entry) {
  const meaning = [entry.definition, first(entry, "Is a") ?? "", first(entry, "Differs from") ?? ""].map((part) => part.replace(/\s+/g, " ").trim()).join("\n");
  return createHash("sha256").update(meaning).digest("hex").slice(0, 12);
}

/**
 * What is tied to each entry: Map(entry name -> { entry, hash, dependents: [id] }). A dependent is
 * another entry whose own text links to it ("entry:<name>"), a book section that links to it
 * ("book:<file>#<section>") or a name on its "In code" line ("code:<kind>:<name>").
 */
export function ties({ entries }, books = []) {
  const names = byName(entries);
  const out = new Map(entries.map((entry) => [entry.names[0], { entry, hash: fingerprint(entry), dependents: new Set() }]));
  for (const entry of entries) {
    for (const link of entryLinks(entry)) {
      const target = names.get(link.label)?.[0];
      if (target && target !== entry) out.get(target.names[0]).dependents.add(`entry:${entry.names[0]}`);
    }
    for (const { name, kind } of codeNames(entry)) out.get(entry.names[0]).dependents.add(`code:${kind ?? "name"}:${name}`);
  }
  for (const book of books) {
    for (const section of bookSections(book.path, book.text)) {
      for (const link of linksIn(section.text)) {
        const target = link.kind === "entry" ? names.get(link.label)?.[0] : null;
        if (target) out.get(target.names[0]).dependents.add(section.id);
      }
    }
  }
  for (const tie of out.values()) tie.dependents = [...tie.dependents].sort();
  return out;
}

/** confirmed: { entry name: { dependent id: the entry's hash when the dependent was last read against it } }. */
export function checkConfirmed(dictionary, books = [], confirmed = {}) {
  const findings = [];
  let total = 0;
  const changed = new Set();
  for (const [name, tie] of ties(dictionary, books)) {
    for (const dependent of tie.dependents) {
      total += 1;
      const seen = confirmed[name]?.[dependent];
      if (seen === tie.hash) continue;
      changed.add(name);
      findings.push({ entry: tie.entry.term, line: tie.entry.line, message: `${dependent} ${seen ? "was confirmed against an earlier wording" : "was never confirmed"}` });
    }
  }
  return { findings, counts: { "ties from an entry to a dependent": total, "entries with a dependent to confirm": changed.size } };
}

/** The confirmation file's content after confirming an entry's dependents (or one of them) against its present wording. */
export function confirm(dictionary, books, confirmed, term, dependent = null) {
  const all = ties(dictionary, books);
  const tie = all.get(normalize(term));
  if (!tie) throw new Error(`No entry "${term}".`);
  if (dependent && !tie.dependents.includes(dependent)) throw new Error(`"${dependent}" is not tied to "${term}". Tied: ${tie.dependents.join(", ") || "nothing"}.`);
  const next = {};
  // Only what is still tied is kept, so the file never holds a dependent that is gone.
  for (const [name, other] of [...all].sort(([a], [b]) => a.localeCompare(b))) {
    const kept = {};
    for (const id of other.dependents) {
      if (name === normalize(term) && (!dependent || dependent === id)) kept[id] = other.hash;
      else if (confirmed[name]?.[id]) kept[id] = confirmed[name][id];
    }
    if (Object.keys(kept).length > 0) next[name] = kept;
  }
  return next;
}

// ---------------------------------------------------------------- all checks

export const CHECKS = Object.freeze([
  [1, "form", "entries have a heading and every labelled line, with values from the closed lists"],
  [2, "links", "every link leads to exactly one entry, and every entry is linked from a book"],
  [3, "order", "no definition links to an entry of a later book, and definitions form no circle"],
  ["3a", "map", "the map of concepts is built from the dictionary alone"],
  [4, "one entry", "one entry per concept"],
  [5, "in code", 'every name under "In code" exists, and everything in the code is named'],
  [7, "confirmed", "a changed entry's dependents are confirmed again"],
]);

export function runChecks({ glossary, books = [], inventory, confirmed = {} }) {
  const dictionary = parseDictionary(glossary);
  const results = [checkForm(dictionary), checkLinks(dictionary, books), checkOrder(dictionary), conceptMap(dictionary), checkOneEntry(dictionary), checkInCode(dictionary, inventory), checkConfirmed(dictionary, books, confirmed)];
  return CHECKS.map(([number, name, holds], index) => ({ number, name, holds, ...results[index] }));
}

export function report(results, { list = false } = {}) {
  const lines = [];
  for (const { number, name, holds, findings, counts } of results) {
    lines.push(`check ${number} (${name}): ${findings.length} findings. Holds: ${holds}.`);
    for (const [label, value] of Object.entries(counts)) lines.push(`    ${label}: ${value}`);
    if (list) for (const finding of findings) lines.push(`    - ${finding.entry}${finding.line ? ` (line ${finding.line})` : ""}: ${finding.message}`);
  }
  lines.push("check 6 (avoided words) is the vocabulary lint: node scripts/lint-vocabulary.mjs --older");
  return lines.join("\n");
}

function readFolder(dir) {
  const glossary = readFileSync(join(dir, "GLOSSARY.md"), "utf8");
  const bookDir = join(dir, "books");
  const books = existsSync(bookDir)
    ? readdirSync(bookDir)
        .filter((file) => file.endsWith(".md"))
        .sort()
        .map((file) => ({ path: `books/${file}`, text: readFileSync(join(bookDir, file), "utf8") }))
    : [];
  const confirmedFile = join(dir, CONFIRMED_PATH);
  const confirmed = existsSync(confirmedFile) ? JSON.parse(readFileSync(confirmedFile, "utf8")) : {};
  return { glossary, books, confirmed, confirmedFile };
}

async function main(argv) {
  const value = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : null);
  const dir = resolve(value("--dir") ?? ROOT);
  const { glossary, books, confirmed, confirmedFile } = readFolder(dir);
  if (argv.includes("--confirm")) {
    const next = confirm(parseDictionary(glossary), books, confirmed, value("--confirm"), value("--dependent"));
    mkdirSync(dirname(confirmedFile), { recursive: true });
    writeFileSync(confirmedFile, `${JSON.stringify(next, null, 2)}\n`);
    console.log(`Confirmed in ${confirmedFile}.`);
    return 0;
  }
  if (argv.includes("--map")) {
    const { nodes, edges } = conceptMap(parseDictionary(glossary));
    console.log(JSON.stringify({ nodes, edges }, null, 2));
    return 0;
  }
  const sample = join(dir, "code-inventory.json");
  const inventory = existsSync(sample) ? JSON.parse(readFileSync(sample, "utf8")) : await codeInventory(ROOT);
  const results = runChecks({ glossary, books, inventory, confirmed });
  console.log(report(results, { list: argv.includes("--list") }));
  return argv.includes("--strict") && results.some((result) => result.findings.length > 0) ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      console.error(error instanceof Error ? error.message : error);
      process.exit(2);
    },
  );
}
