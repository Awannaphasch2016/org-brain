#!/usr/bin/env node
// CD-060 and L-113 (owner, 21 Dec 2026): the database is the record. A file in the
// repository that copies what a database holds, or an experiment's results
// that belong in the experiments database, is a second copy to keep in step,
// and it drifts. Backups are the database's job (snapshots), not the
// repository's. This check fails `pnpm check` on such a file.
//
// What it catches, in tracked files:
//   rows      a .sql file that writes rows (INSERT INTO, COPY ... FROM stdin),
//             such as a record of what was applied to a database.
//   results   an experiment's or evaluation's results file: .json, .jsonl,
//             .csv or .sql under a results/ or records/ folder. Record them
//             in the experiments database with `ob experiments record`.
//
// What stays allowed:
//   - migrations (a migrations/ folder), schemas (schema.sql, *.schema.sql)
//     and seed files (a seeds/ folder, seed*.sql): they build a database,
//     they do not copy one;
//   - test input: anything under a fixtures/ or tests/ folder, or a
//     *.test.* file. A test needs its input in the repository;
//   - read-only queries: a .sql file that writes no rows.
//
// Files that were already here when the check was added are listed in
// GRANDFATHERED, each with why it may stay for now. That list only shrinks.
//
// node scripts/check-database-copies.mjs   prints each copy and exits 1 on any.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Results files committed before 21 Dec 2026, not yet in the experiments
// database. Remove an entry once its run is recorded there, and delete the
// file in the same pull request.
export const GRANDFATHERED = new Set([
  "evals/grader-calibration/results/2026-12-20-full.json",
  "evals/grader-calibration/results/2026-12-20.json",
  "evals/knowledge/results/2026-12-20-baseline-B.json",
  "evals/knowledge/results/2026-12-20-baseline.json",
  "evals/knowledge/results/2026-12-20-blocked.json",
  "evals/knowledge/results/2026-12-20-pilot-B.json",
  "evals/knowledge/results/2026-12-20-pilot.json",
  "evals/knowledge/results/2026-12-20-probe.json",
  "evals/knowledge/results/spend-ledger.jsonl",
  "evals/stop-policy/results/2026-12-20.json",
]);

const TEST_INPUT = [/(^|\/)fixtures\//, /(^|\/)tests?\//, /\.test\.[a-z]+$/];
const BUILDS_A_DATABASE = [/(^|\/)migrations\//, /(^|\/)schema\.sql$/, /\.schema\.sql$/, /(^|\/)seeds?\//, /(^|\/)seed[^/]*\.sql$/];
const RESULTS_FILE = /(^|\/)(results|records)\/.*\.(json|jsonl|csv|sql)$/;
// A statement that writes rows. Comment lines are skipped first.
const WRITES_ROWS = /^\s*(insert\s+into|copy\s+\S+.*\bfrom\s+stdin)\b/im;

const HOW_TO_FIX = {
  rows: "this .sql file writes rows, so it copies what a database holds. The database is the record: apply it with `ob` (or the owner applies it) and do not commit it. A migration belongs in a migrations/ folder, a seed in seeds/, test input under fixtures/.",
  results: "results belong in the experiments database, where they can be queried: record them with `node scripts/ob.mjs experiments record` and do not commit the file. Test input belongs under a fixtures/ folder.",
};

/** The kind of copy a file is ("rows" or "results"), or null when it is allowed. */
export function copyKind(path, text) {
  if (GRANDFATHERED.has(path)) return null;
  if (TEST_INPUT.some((re) => re.test(path))) return null;
  if (BUILDS_A_DATABASE.some((re) => re.test(path))) return null;
  if (RESULTS_FILE.test(path)) return "results";
  if (path.endsWith(".sql") && WRITES_ROWS.test(withoutComments(text()))) return "rows";
  return null;
}

function withoutComments(sql) {
  return sql.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--.*$/gm, "");
}

export function trackedFiles(root = ROOT) {
  return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
}

/** [{ path, kind, fix }] for every tracked file that copies database contents. */
export function findCopies(paths, read) {
  const found = [];
  for (const path of paths) {
    const kind = copyKind(path, () => read(path));
    if (kind) found.push({ path, kind, fix: HOW_TO_FIX[kind] });
  }
  return found;
}

/** Entries of GRANDFATHERED that are no longer tracked, so the list can shrink. */
export function staleGrandfathered(paths) {
  const tracked = new Set(paths);
  return [...GRANDFATHERED].filter((path) => !tracked.has(path));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const paths = trackedFiles();
  const copies = findCopies(paths, (path) => readFileSync(join(ROOT, path), "utf8"));
  const stale = staleGrandfathered(paths);
  for (const { path, fix } of copies) console.error(`${path}: ${fix}`);
  for (const path of stale) console.error(`scripts/check-database-copies.mjs: ${path} is gone; take it out of GRANDFATHERED.`);
  if (copies.length || stale.length) {
    console.error(`\n${copies.length + stale.length} finding(s). Why: knowledge/lessons/L-113.md`);
    process.exit(1);
  }
  console.log("check-database-copies: no file copies database contents.");
}
