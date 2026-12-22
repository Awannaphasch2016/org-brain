// The vocabulary lint (plan item W1-1): words GLOSSARY.md lists under
// "Avoid", and status words lib/vocabulary.mjs does not declare, in code
// comments, prompts, docs and UI copy strings.
//
// The banned terms come from the glossary itself, never from a list here.
// An entry's Avoid line is read in both forms the glossary has while it moves
// from one to the other (docs/vocabulary-stage/ENTRY-FORM.md): the old form,
// a bold line "**Term**:" with "_Avoid_: a, b", and the new form, a level 3
// heading "### Term" with "- **Avoid:** a, b" ("nothing" when there are none).
// A glossary in which no avoided word is read at all is an error, so that a
// change of form cannot silence the lint (noAvoidTerms).
// An "Avoid" entry is read by how it is written:
//   - "agent (alone)": the word may not stand alone after a determiner, as in
//     "the agent" or "an agent". It may still open a compound the glossary
//     itself uses ("agent bus", "agent profile").
//   - a phrase of two or more words ("coding agent", "kill switch"): banned
//     everywhere.
//   - a single word ("session", "task", "default") or an entry with any other
//     qualifier ("put to rest (for an identity)"): banned only as a name for
//     that one concept, which a script cannot tell, so it is not linted.
// When one term is listed in two ways, the more permissive way wins.
//
// A status word is a string literal compared with or assigned to a field
// named status, state, decision, outcome, verdict, judgment, stop reason or
// effect state. It must be a value of some set in lib/vocabulary.mjs.
//
// A line holding "vocab-lint: ignore" is skipped, to quote a banned term on
// purpose. This file itself is not linted: it names the rules.
import { readFileSync } from "node:fs";
import { VOCABULARY } from "./vocabulary.mjs";

const DETERMINERS = ["the", "a", "an", "this", "that", "these", "those", "each", "every", "any", "our", "your", "its", "their", "his", "her", "my", "which", "no", "another", "same"];
// Words that can follow a term without making a compound with it.
const NOT_COMPOUND = new Set(
  "that which who whom whose is are was were be been being and or but nor to of in on for with at by from as into than then can may must will would should could does did do has had have it its the a an not also only".split(" "),
);
const IGNORE = /vocab-lint: ignore/;

const words = (text) => text.toLowerCase().split(/\s+/).filter(Boolean);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const termPattern = (term) => words(term).map(escape).join("\\s+");

// Splits "a, b (x, y), c" at the commas outside parentheses.
function splitEntries(list) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const char of list) {
    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === "," && depth === 0) {
      parts.push(current);
      current = "";
    } else current += char;
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

const RULE_ORDER = { everywhere: 0, alone: 1, contextual: 2 };

// An entry's heading, in the old form or the new one: the term, or null.
const entryHead = (line) => (/^\*\*(.+?)\*\*:?\s*$/.exec(line) ?? /^###\s+(.+?)\s*$/.exec(line))?.[1] ?? null;
// An Avoid line, in the old form or the new one: its list, or null.
const avoidLine = (line) => (/^_Avoid_:\s*(.+)$/.exec(line) ?? /^- \*\*Avoid:\*\*\s*(.+)$/.exec(line))?.[1] ?? null;

/** The glossary's Avoid terms: [{ term, rule, entries }], rule everywhere | alone | contextual. */
export function avoidTerms(glossary) {
  const byTerm = new Map();
  let entry = null;
  for (const line of glossary.split("\n")) {
    entry = entryHead(line.trim()) ?? entry;
    const avoid = avoidLine(line.trim());
    if (avoid === null || avoid.trim() === "nothing") continue;
    for (const raw of splitEntries(avoid.replace(/\*\*/g, ""))) {
      const match = /^(.*?)\s*(?:\(([^)]*)\))?\s*$/.exec(raw);
      const term = match[1].trim().toLowerCase();
      if (!term) continue;
      const qualifier = match[2]?.trim().toLowerCase();
      const rule = qualifier === "alone" ? "alone" : qualifier ? "contextual" : words(term).length > 1 ? "everywhere" : "contextual";
      const known = byTerm.get(term);
      if (!known) byTerm.set(term, { term, rule, entries: [entry] });
      else {
        known.entries.push(entry);
        if (RULE_ORDER[rule] > RULE_ORDER[known.rule]) known.rule = rule;
      }
    }
  }
  return [...byTerm.values()];
}

/** The error to stop on when the glossary gives no avoided word at all, or null. */
export function noAvoidTerms(glossary) {
  return avoidTerms(glossary).length > 0 ? null : 'GLOSSARY.md gives no avoided word: no "_Avoid_:" line and no "- **Avoid:**" line was read. The lint would pass everything, so it stops here.';
}

/** For each "alone" term, the words that make a compound with it in the glossary's own text (outside Avoid lines and code). */
export function compoundFollowers(glossary, terms) {
  const prose = glossary
    .split("\n")
    .filter((line) => avoidLine(line.trim()) === null)
    .join("\n")
    .replace(/`[^`]*`/g, " ")
    .replace(/\*\*/g, "")
    // The new form's links: "[agent bus]" and "[buses][agent bus]" read as their words.
    .replace(/\[([^\]\[]+)\](?:\[[^\]\[]*\])?/g, "$1")
    .toLowerCase();
  const followers = new Map();
  for (const { term, rule } of terms) {
    if (rule !== "alone") continue;
    const next = new Set();
    for (const match of prose.matchAll(new RegExp(`\\b${termPattern(term)}s?\\s+([a-z][a-z-]*)`, "g"))) if (!NOT_COMPOUND.has(match[1])) next.add(match[1]);
    followers.set(term, next);
  }
  return followers;
}

/** Compiles the banned-term matchers once: [{ term, rule, test(text) -> matched text | null }]. */
export function bannedMatchers(glossary) {
  const terms = avoidTerms(glossary).filter((term) => term.rule !== "contextual");
  const followers = compoundFollowers(glossary, terms);
  return terms.map(({ term, rule }) => {
    if (rule === "everywhere") {
      const pattern = new RegExp(`(?<![\\w-])${termPattern(term)}(?![\\w-])`, "i");
      return { term, rule, test: (text) => pattern.exec(text)?.[0] ?? null };
    }
    const pattern = new RegExp(`(?<![\\w-])(?:${DETERMINERS.join("|")})\\s+${termPattern(term)}s?(?![\\w-])(?:\\s+([A-Za-z][\\w-]*))?`, "gi");
    const allowed = followers.get(term);
    return {
      term,
      rule,
      test: (text) => {
        for (const match of text.matchAll(pattern)) {
          const next = match[1]?.toLowerCase();
          if (next && allowed.has(next)) continue;
          return (match[1] ? match[0].slice(0, -match[1].length) : match[0]).trim();
        }
        return null;
      },
    };
  });
}

// ---- What text a file holds ---------------------------------------------

/** Markdown prose: [{ line, text }], without fenced code, inline code or links' targets. */
export function markdownProse(source) {
  const out = [];
  let fenced = false;
  source.split("\n").forEach((raw, index) => {
    if (/^\s*(```|~~~)/.test(raw)) {
      fenced = !fenced;
      return;
    }
    if (fenced || IGNORE.test(raw)) return;
    const text = raw.replace(/`[^`]*`/g, " ").replace(/\]\([^)]*\)/g, "]").replace(/https?:\/\/\S+/g, " ");
    if (/[a-z]/i.test(text)) out.push({ line: index + 1, text });
  });
  return out;
}

/** A script's comments and its prose-like string literals (UI copy): [{ line, text, kind }]. */
export function scriptProse(source) {
  const out = [];
  const lines = source.split("\n");
  let state = "code"; // code | block | template
  let buffer = "";
  const flush = (kind, line, text) => {
    if (kind === "string" && !(/\s/.test(text.trim()) && /[a-z]{2}/i.test(text))) return;
    if (/[a-z]/i.test(text)) out.push({ line, text, kind });
  };
  lines.forEach((line, index) => {
    const number = index + 1;
    if (IGNORE.test(line)) {
      if (state === "block" || state === "template") buffer = "";
      return;
    }
    let i = 0;
    while (i < line.length) {
      if (state === "block") {
        const end = line.indexOf("*/", i);
        buffer = line.slice(i, end === -1 ? line.length : end);
        flush("comment", number, buffer);
        if (end === -1) break;
        state = "code";
        i = end + 2;
        continue;
      }
      if (state === "template") {
        const end = line.indexOf("`", i);
        buffer = line.slice(i, end === -1 ? line.length : end).replace(/\$\{[^}]*\}/g, " ");
        flush("string", number, buffer);
        if (end === -1) break;
        state = "code";
        i = end + 1;
        continue;
      }
      const char = line[i];
      if (char === "/" && line[i + 1] === "/") {
        flush("comment", number, line.slice(i + 2));
        break;
      }
      if (char === "/" && line[i + 1] === "*") {
        state = "block";
        i += 2;
        continue;
      }
      if (char === '"' || char === "'") {
        let j = i + 1;
        while (j < line.length && line[j] !== char) j += line[j] === "\\" ? 2 : 1;
        flush("string", number, line.slice(i + 1, j));
        i = j + 1;
        continue;
      }
      if (char === "`") {
        state = "template";
        i += 1;
        continue;
      }
      i += 1;
    }
  });
  return out;
}

// ---- Status words -------------------------------------------------------

const STATUS_FIELD = /\b(status|state|decision|outcome|verdict|judgment|stopReason|stop_reason|effectState|effect_state)\b\s*(?:===|!==|==|!=|=(?!>)|:)\s*(["'])([a-z][a-z0-9_.-]*)\2/g;

/** Every value of every set in lib/vocabulary.mjs. */
export const DECLARED_WORDS = new Set(Object.values(VOCABULARY).flatMap((set) => set.values));

/** Status words a line uses that no set declares: [{ field, word }]. */
export function undeclaredStatusWords(line, declared = DECLARED_WORDS) {
  if (IGNORE.test(line)) return [];
  return [...line.matchAll(STATUS_FIELD)].filter((match) => !declared.has(match[3])).map((match) => ({ field: match[1], word: match[3] }));
}

// ---- One file -----------------------------------------------------------

const SCRIPT = /\.(mjs|cjs|js|ts|tsx|mts)$/;

/** True for the files the lint reads: prompts, docs and scripts, not tests, fixtures or generated files. */
let locked;
function lockedSkills() {
  if (!locked) {
    try {
      locked = new Set(Object.keys(JSON.parse(readFileSync(new URL("../skills-lock.json", import.meta.url), "utf8")).skills ?? {}));
    } catch {
      locked = new Set();
    }
  }
  return locked;
}

export function linted(path) {
  if (!/\.(md|mjs|cjs|js|ts|tsx|mts)$/.test(path) || /\.d\.(mts|ts)$/.test(path)) return false;
  if (/^(node_modules|generated|projects|tests|fixtures)\//.test(path) || /(^|\/)node_modules\//.test(path)) return false;
  // Third-party skills stay verbatim: skills-lock.json names them and pins their hash.
  const skill = /^\.claude\/skills\/([^/]+)\//.exec(path);
  if (skill && lockedSkills().has(skill[1])) return false;
  if (/\.test\.(mjs|ts|tsx)$/.test(path)) return false;
  return path !== "GLOSSARY.md" && path !== "lib/vocabulary-lint.mjs";
}

/** Findings in one file: [{ path, line, kind: "banned" | "status", term, text }]. */
export function lintFile(path, source, matchers) {
  const findings = [];
  const prose = SCRIPT.test(path) ? scriptProse(source) : markdownProse(source);
  for (const { line, text } of prose) {
    for (const matcher of matchers) {
      const hit = matcher.test(text);
      if (hit) findings.push({ path, line, kind: "banned", term: matcher.term, text: hit.trim() });
    }
  }
  source.split("\n").forEach((text, index) => {
    for (const { field, word } of undeclaredStatusWords(text)) findings.push({ path, line: index + 1, kind: "status", term: word, text: `${field} ${word}` });
  });
  return findings;
}

/** New line numbers per path from `git diff -U0` output. */
export function addedLines(diff) {
  const added = new Map();
  let path = null;
  for (const line of diff.split("\n")) {
    const file = /^\+\+\+ (?:b\/(.*)|\/dev\/null)$/.exec(line);
    if (file) {
      path = file[1] ?? null;
      continue;
    }
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (hunk && path) {
      const from = Number(hunk[1]);
      const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
      if (!added.has(path)) added.set(path, new Set());
      for (let n = from; n < from + count; n += 1) added.get(path).add(n);
    }
  }
  return added;
}
