#!/usr/bin/env node
// Plan W2-6 (principles F6, rules are enforced or retired, and F7, records
// are appended, never rewritten): the knowledge write path.
//
//   records    a knowledge record that carries the write-path front matter
//              (grade, mechanism, origin, retireWhen; knowledge/README.md)
//              carries all four, each well formed; every path and symbol its
//              mechanism names exists in the repository; its grade agrees
//              with its mechanism; and every file of its mechanism cites the
//              record's id back.
//   citations  a code comment that cites a decision (CD-nnn) names a record
//              that exists, and when that record has the write-path front
//              matter, its mechanism lists the citing file. With the check
//              above, a rule and its mechanism point at each other.
//   owner      a code comment that records an owner decision by its date
//              ("Owner, 2026-12-10", "(owner, 19 Dec 2026)") or says "owner
//              decision" cites the decision record (CD-nnn) in the same
//              comment. The comments that predate this check are listed in
//              scripts/check-knowledge.baseline.json; only new ones fail. The
//              baseline only shrinks: an entry that no longer matches a
//              comment fails until it is removed, and an entry that the main
//              branch's baseline does not have fails.
//
// node scripts/check-knowledge.mjs                  prints each problem and exits 1 on any.
// node scripts/check-knowledge.mjs --shrink-baseline  removes the baseline entries that no longer match a comment.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseFrontMatter } from "./knowledge-entries.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const BASELINE_PATH = "scripts/check-knowledge.baseline.json";

export function trackedFiles(root = ROOT) {
  return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
}

const read = (root, path) => readFileSync(join(root, path), "utf8");

// ---------------------------------------------------------------- schema

// grade: how strongly the repository holds a record's rule, strongest first.
export const GRADES = Object.freeze({
  tested: "code carries the rule and a test fails when it is broken; the mechanism names at least one test",
  coded: "code carries the rule but no test pins it; the mechanism names code and no test",
  prompted: "only instructions carry it (a prompt, a skill, a core.md); nothing fails when it is broken",
  debt: "nothing carries it yet (knowledge debt); the mechanism is the word debt",
});
export const WRITE_PATH_FIELDS = Object.freeze(["grade", "mechanism", "origin", "retireWhen"]);
export const DEBT = "debt";

const TEST_FILE = /(^tests\/|\.test\.(mjs|js|ts|mts)$)/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLACK_USER = /^[UW][A-Z0-9]{6,}$/;

export const isTestFile = (path) => TEST_FILE.test(path);

// A mechanism entry: a tracked file, or a file and a symbol it declares
// (lib/authorize.mjs#authorizer).
export function parseMechanismEntry(entry) {
  const at = entry.indexOf("#");
  return at < 0 ? { path: entry, symbol: null } : { path: entry.slice(0, at), symbol: entry.slice(at + 1) };
}

// Whether `text` declares `symbol`: a function, class, variable, type or an
// export list naming it.
export function declares(text, symbol) {
  const name = symbol.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b(function\\*?|class|const|let|var|type|interface|enum)\\s+${name}\\b|export\\s*\\{[^}]*\\b${name}\\b`).test(text);
}

// origin: "<who>, <YYYY-MM-DD>, <where>". who: owner, or a Slack user id.
// where: the pull request, plan or thread the decision was made in.
export function parseOrigin(value) {
  const parts = String(value ?? "").split(",").map((part) => part.trim());
  if (parts.length < 3) return null;
  const [who, date, ...rest] = parts;
  const where = rest.join(", ");
  if (!(who === "owner" || SLACK_USER.test(who)) || !DATE.test(date) || !where) return null;
  return { who, date, where };
}

// ---------------------------------------------------------------- comments

const CODE_EXTENSIONS = /\.(mjs|cjs|js|ts|mts|tsx|sh|py)$/;
// Not platform code: knowledge records themselves, client projects' own
// code, fixtures, generated files, and anything an agent's sandbox holds.
const CODE_EXEMPT = [
  /^knowledge\//,
  /^projects\//,
  /^fixtures\//,
  /^generated\//,
  /\.generated\./,
  /\/sandbox\/workspace\//,
  /(^|\/)node_modules\//,
  /^\.claude\/worktrees\//,
  // This check and its test spell out the patterns they look for.
  /^scripts\/check-knowledge(\.test)?\.mjs$/,
];

export const isCodeFile = (path) => CODE_EXTENSIONS.test(path) && !CODE_EXEMPT.some((rule) => rule.test(path));

// The comment text of one line, or null. A line that starts a comment
// (//, /*, *, #) is all comment; otherwise the text after a // that follows
// a space (so "https://" is not one).
export function commentOf(line) {
  const trimmed = line.trim();
  if (/^(\/\/|\/\*|\*|#)/.test(trimmed)) return trimmed;
  const at = line.search(/(^|\s)\/\/(?!\/)/);
  return at < 0 ? null : line.slice(at).trim();
}

// Runs of consecutive lines with comment text: [{ lines: [{ line, text }] }].
export function commentBlocks(text) {
  const blocks = [];
  let current = null;
  text.split("\n").forEach((raw, index) => {
    const comment = commentOf(raw);
    if (comment === null) {
      current = null;
      return;
    }
    if (!current) blocks.push((current = { lines: [] }));
    current.lines.push({ line: index + 1, text: comment });
  });
  return blocks;
}

const DECISION_ID = /\bCD-\d{3}\b/g;
const OWNER_DATE = /\bowner,?\s+(\d{4}-\d{2}-\d{2}|\d{1,2}\s+[A-Z][a-z]{2}\s+\d{4})\b/i;
const OWNER_DECISION = /\bowner decision\b/i;

export const citedIds = (text) => [...new Set(text.match(DECISION_ID) ?? [])];
export const isOwnerMention = (text) => OWNER_DATE.test(text) || OWNER_DECISION.test(text);

// In one file's text: the decisions its comments cite ([{ id, line }]) and
// the owner mentions in comments that cite no decision ([{ line, text }]).
export function scanComments(text) {
  const citations = [];
  const uncited = [];
  for (const block of commentBlocks(text)) {
    const cites = block.lines.some((entry) => citedIds(entry.text).length);
    for (const entry of block.lines) {
      for (const id of citedIds(entry.text)) citations.push({ id, line: entry.line });
      if (!cites && isOwnerMention(entry.text)) uncited.push({ line: entry.line, text: entry.text });
    }
  }
  return { citations, uncited };
}

// ---------------------------------------------------------------- records

// Every knowledge record (a Markdown entry with front matter under
// knowledge/), as { id, path, data }.
export function knowledgeRecords(root = ROOT, files = trackedFiles(root)) {
  const records = [];
  for (const path of files) {
    if (!/^knowledge\/[^/]+\/[^/]+\.md$/.test(path) || path.endsWith("/README.md")) continue;
    if (!existsSync(join(root, path))) continue;
    const text = read(root, path);
    if (!text.startsWith("---\n")) continue;
    const { data } = parseFrontMatter(text, path);
    if (data.id) records.push({ id: data.id, path, data });
  }
  return records;
}

export const hasWritePath = (record) => WRITE_PATH_FIELDS.some((field) => record.data[field] !== undefined);

export function mechanismOf(record) {
  const value = record.data.mechanism;
  if (value === DEBT) return DEBT;
  return Array.isArray(value) ? value.map(parseMechanismEntry) : null;
}

export function checkRecords(root = ROOT, records = knowledgeRecords(root), files = trackedFiles(root)) {
  const tracked = new Set(files);
  const problems = [];
  for (const record of records.filter(hasWritePath)) {
    const where = `${record.path} (${record.id})`;
    const missing = WRITE_PATH_FIELDS.filter((field) => record.data[field] === undefined || record.data[field] === null || record.data[field] === "");
    if (missing.length) {
      problems.push(`${where}: the write-path front matter is all or nothing; missing ${missing.join(", ")}.`);
      continue;
    }
    const { grade, origin, retireWhen } = record.data;
    if (!Object.hasOwn(GRADES, grade)) problems.push(`${where}: grade ${grade} is not one of ${Object.keys(GRADES).join(", ")}.`);
    const parsedOrigin = parseOrigin(origin);
    if (!parsedOrigin) problems.push(`${where}: origin must be "<owner or Slack id>, <YYYY-MM-DD>, <where>", not "${origin}".`);
    else if (record.data.date && parsedOrigin.date !== record.data.date) problems.push(`${where}: origin's date ${parsedOrigin.date} is not the record's date ${record.data.date}.`);
    if (typeof retireWhen !== "string" || retireWhen.trim().split(/\s+/).length < 3) problems.push(`${where}: retireWhen says, in words, the condition that would retire the rule.`);
    const mechanism = mechanismOf(record);
    if (mechanism === null || (Array.isArray(mechanism) && mechanism.length === 0)) {
      problems.push(`${where}: mechanism is a list in [ ] of paths (path or path#symbol), or the word debt.`);
      continue;
    }
    if ((grade === DEBT) !== (mechanism === DEBT)) problems.push(`${where}: grade debt and mechanism debt go together (grade ${grade}, mechanism ${mechanism === DEBT ? DEBT : "a list"}).`);
    if (mechanism === DEBT) continue;
    const tests = mechanism.filter((entry) => isTestFile(entry.path));
    if (grade === "tested" && !tests.length) problems.push(`${where}: grade tested needs a test in its mechanism; name it, or grade the record coded.`);
    if ((grade === "coded" || grade === "prompted") && tests.length) problems.push(`${where}: its mechanism names a test (${tests[0].path}), so its grade is tested.`);
    for (const { path, symbol } of mechanism) {
      if (!tracked.has(path) || !existsSync(join(root, path))) {
        problems.push(`${where}: mechanism ${path} is not a file in the repository (dangling).`);
        continue;
      }
      const text = read(root, path);
      if (symbol && !declares(text, symbol)) problems.push(`${where}: mechanism ${path}#${symbol}: ${path} declares no ${symbol} (dangling).`);
      const citesBack = isCodeFile(path) ? scanComments(text).citations.some((c) => c.id === record.id) : text.includes(record.id);
      if (!citesBack) problems.push(`${where}: mechanism ${path} does not cite ${record.id}${isCodeFile(path) ? " in a comment" : ""}; say there which rule it carries.`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- citations

export function scanCode(root = ROOT, files = trackedFiles(root)) {
  const scans = [];
  for (const path of files) {
    if (!isCodeFile(path) || !existsSync(join(root, path))) continue;
    scans.push({ path, ...scanComments(read(root, path)) });
  }
  return scans;
}

export function checkCitations(records, scans) {
  const byId = new Map(records.map((record) => [record.id, record]));
  const problems = [];
  for (const { path, citations } of scans) {
    const seen = new Set();
    for (const { id, line } of citations) {
      if (seen.has(id)) continue;
      seen.add(id);
      const record = byId.get(id);
      if (!record) {
        problems.push(`${path}:${line}: cites ${id}, which is not a record in knowledge/ (dangling).`);
        continue;
      }
      if (!hasWritePath(record)) continue;
      const mechanism = mechanismOf(record);
      const listed = Array.isArray(mechanism) && mechanism.some((entry) => entry.path === path);
      if (!listed) problems.push(`${path}:${line}: cites ${id}, but ${record.path} does not list ${path} in its mechanism.`);
    }
  }
  return problems;
}

// ---------------------------------------------------------------- owner comments

// The uncited owner comments, as the baseline keeps them: { path: [text] },
// paths and texts sorted. A text is the comment line, trimmed, so the
// baseline does not move when lines above it do.
export function uncitedOwnerComments(scans) {
  const found = {};
  for (const { path, uncited } of scans) {
    if (uncited.length) found[path] = uncited.map((entry) => entry.text).sort();
  }
  return Object.fromEntries(Object.keys(found).sort().map((path) => [path, found[path]]));
}

export function readBaseline(text) {
  if (!text) return {};
  const parsed = JSON.parse(text);
  return parsed.uncitedOwnerComments ?? {};
}

export function baselineText(comments) {
  return `${JSON.stringify(
    {
      about:
        "Code comments that record an owner decision but cite no decision record (CD-nnn), as they stood when scripts/check-knowledge.mjs was added (plan W2-6). This list only shrinks: cite the record in the comment, or write the record, then run node scripts/check-knowledge.mjs --shrink-baseline.",
      uncitedOwnerComments: comments,
    },
    null,
    2,
  )}\n`;
}

// Items of `list` beyond what `allowed` holds, counting repeats.
function beyond(list, allowed) {
  const left = new Map();
  for (const item of allowed) left.set(item, (left.get(item) ?? 0) + 1);
  const extra = [];
  for (const item of list) {
    const n = left.get(item) ?? 0;
    if (n > 0) left.set(item, n - 1);
    else extra.push(item);
  }
  return extra;
}

// The main branch's baseline, or null when there is no main branch to read
// (a shallow clone) or it has no baseline yet.
export function mainBaseline(root = ROOT) {
  for (const ref of ["origin/main", "main"]) {
    try {
      return readBaseline(execFileSync("git", ["show", `${ref}:${BASELINE_PATH}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
    } catch {
      // try the next ref
    }
  }
  return null;
}

export function checkOwnerComments(scans, baseline, onMain = null) {
  const problems = [];
  const found = uncitedOwnerComments(scans);
  const lines = new Map(scans.map(({ path, uncited }) => [path, uncited]));
  for (const [path, texts] of Object.entries(found)) {
    for (const text of beyond(texts, baseline[path] ?? [])) {
      const line = lines.get(path).find((entry) => entry.text === text)?.line;
      problems.push(`${path}:${line}: an owner decision in a comment with no record: "${text}". Write or find its record in knowledge/decisions/ and cite its CD id in this comment.`);
    }
  }
  for (const [path, texts] of Object.entries(baseline)) {
    for (const text of beyond(texts, found[path] ?? [])) {
      problems.push(`${BASELINE_PATH}: ${path}: "${text}" no longer matches a comment; the baseline only shrinks, so remove it (node scripts/check-knowledge.mjs --shrink-baseline).`);
    }
  }
  if (onMain) {
    for (const [path, texts] of Object.entries(baseline)) {
      for (const text of beyond(texts, onMain[path] ?? [])) {
        problems.push(`${BASELINE_PATH}: ${path}: "${text}" is not in the main branch's baseline; the baseline never grows. Cite the decision record in the comment instead.`);
      }
    }
  }
  return problems;
}

// ---------------------------------------------------------------- all

export function checkKnowledge(root = ROOT) {
  const files = trackedFiles(root);
  const records = knowledgeRecords(root, files);
  const scans = scanCode(root, files);
  const baselineFile = join(root, BASELINE_PATH);
  const baseline = existsSync(baselineFile) ? readBaseline(readFileSync(baselineFile, "utf8")) : {};
  return {
    records: checkRecords(root, records, files),
    citations: checkCitations(records, scans),
    owner: checkOwnerComments(scans, baseline, mainBaseline(root)),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv.includes("--shrink-baseline")) {
    const baselineFile = join(ROOT, BASELINE_PATH);
    const found = uncitedOwnerComments(scanCode(ROOT));
    // A first baseline is today's list; after that, only what both hold.
    let kept = found;
    if (existsSync(baselineFile)) {
      const baseline = readBaseline(readFileSync(baselineFile, "utf8"));
      kept = {};
      for (const [path, texts] of Object.entries(baseline)) {
        const still = beyond(texts, beyond(texts, found[path] ?? []));
        if (still.length) kept[path] = still.sort();
      }
    }
    writeFileSync(baselineFile, baselineText(kept));
    console.log(`knowledge: baseline holds ${Object.values(kept).reduce((sum, list) => sum + list.length, 0)} uncited owner comments.`);
  } else {
    report();
  }
}

function report() {
  const result = checkKnowledge();
  let failed = false;
  for (const [check, problems] of Object.entries(result)) {
    if (!problems.length) {
      console.log(`knowledge: ${check} ok`);
      continue;
    }
    failed = true;
    console.error(`knowledge: ${check}: ${problems.length} problem${problems.length === 1 ? "" : "s"}`);
    for (const problem of problems) console.error(`  ${problem}`);
  }
  // exitCode, not exit(): a long report to a pipe is written in full.
  process.exitCode = failed ? 1 : 0;
}
