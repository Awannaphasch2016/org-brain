// The vocabulary lint (lib/vocabulary-lint.mjs), run by `pnpm check`.
//
// Strict on new and changed lines only: a finding on a line this branch adds
// or changes since it left the base (VOCAB_LINT_BASE, default origin/main),
// or in a file git does not track yet, fails the check. Findings on older
// lines are counted, not failed, until someone fixes them.
//
//   node scripts/lint-vocabulary.mjs          check, print how many older findings remain
//   node scripts/lint-vocabulary.mjs --older  also print every older finding
//   node scripts/lint-vocabulary.mjs --terms    print the terms read from GLOSSARY.md
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { addedLines, avoidTerms, bannedMatchers, lintFile, linted, noAvoidTerms } from "../lib/vocabulary-lint.mjs";

const root = new URL("..", import.meta.url);
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
const glossary = readFileSync(new URL("GLOSSARY.md", root), "utf8");

const silent = noAvoidTerms(glossary);
if (silent) {
  console.error(`vocabulary lint: ${silent}`);
  process.exit(1);
}

if (process.argv.includes("--terms")) {
  for (const { term, rule, entries } of avoidTerms(glossary)) console.log(`${rule.padEnd(10)} ${term}  (${entries.join("; ")})`);
  process.exit(0);
}

const tracked = git("ls-files").split("\n").filter(Boolean);
const untracked = git("ls-files", "--others", "--exclude-standard").split("\n").filter(Boolean);
const files = [...new Set([...tracked, ...untracked])].filter(linted);

// The lines this branch adds or changes: committed since the base, staged or not.
const base = process.env.VOCAB_LINT_BASE || "origin/main";
let added = new Map();
let baseNote = "";
try {
  const mergeBase = git("merge-base", "HEAD", base).trim();
  added = addedLines(git("diff", "-U0", "--no-color", "--no-ext-diff", mergeBase, "--"));
} catch {
  baseNote = ` (no base ${base} found: only untracked files are checked strictly)`;
}
const untrackedSet = new Set(untracked);
const isNew = (finding) => untrackedSet.has(finding.path) || Boolean(added.get(finding.path)?.has(finding.line));

const matchers = bannedMatchers(glossary);
const findings = [];
for (const path of files) {
  let source;
  try {
    source = readFileSync(new URL(path, root), "utf8");
  } catch {
    continue; // deleted in the working tree
  }
  findings.push(...lintFile(path, source, matchers));
}

const fresh = findings.filter(isNew);
const older = findings.filter((finding) => !isNew(finding));
const show = (finding) => {
  const why = finding.kind === "banned" ? `"${finding.text}": GLOSSARY.md lists "${finding.term}" under Avoid` : `${finding.text}: "${finding.term}" is in no set of lib/vocabulary.mjs`;
  return `  ${finding.path}:${finding.line}  ${why}`;
};

if (process.argv.includes("--older")) {
  console.log("Older findings:");
  for (const finding of older) console.log(show(finding));
}
const count = (list, kind) => list.filter((finding) => finding.kind === kind).length;
console.log(`vocabulary lint: ${files.length} files, ${matchers.length} banned terms from GLOSSARY.md; ${older.length} older findings (${count(older, "banned")} banned terms, ${count(older, "status")} undeclared status words)${baseNote}.`);
if (fresh.length) {
  console.error(`vocabulary lint: ${fresh.length} on new or changed lines:`);
  for (const finding of fresh) console.error(show(finding));
  console.error('Use the glossary\'s term, or declare the status word in lib/vocabulary.mjs. To quote a term on purpose, put "vocab-lint: ignore" on the line.');
  process.exit(1);
}
