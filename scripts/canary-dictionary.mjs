// A check never seen failing is not a check. This switches off each rule of
// scripts/check-dictionary.mjs in turn, in a copy, and runs the check's own
// tests on the copy: a rule whose removal no test notices has no planted
// fault. The repository's files are never changed.
//
//   node scripts/canary-dictionary.mjs            prints each rule and whether a test noticed; exits 1 when one did not
//   node scripts/canary-dictionary.mjs --write    also writes docs/vocabulary-stage/CANARY.json, the record of this run
//
// A rule is each place the check records a finding. The date in the record
// is the run's own, so "last seen failing" is written by a run and never
// typed (gaps D2 and F1 of the merged gap list).
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = "scripts/check-dictionary.mjs";
const TESTS = "scripts/check-dictionary.test.mjs";
export const RECORD = "docs/vocabulary-stage/CANARY.json";
// The one test that reads the whole repository, which a copy does not hold.
const SKIP = "code inventory";

// The calls that record a finding: findings.push(...), problems.push(...)
// and each call of a helper that does one of them. The helpers are read
// from the check itself (any const <name> = (...) => findings.push(...)), so
// a new helper is found without its name being added here.
const PUSH = "(?:findings|problems)\\.push\\(";
const HELPER = new RegExp(`\\bconst (\\w+) = \\([^)]*\\) => ${PUSH}`, "g");
export const helperNames = (source) => [...new Set([...source.matchAll(HELPER)].map((match) => match[1]))];
const definesHelper = (line) => new RegExp(HELPER.source).test(line);
const recording = (source) => new RegExp(`${helperNames(source).map((name) => `(?<![.\\w])${name}\\(|`).join("")}\\b${PUSH}`, "g");

/**
 * Each place the check records a finding: [{ check, rule, at, call }]. A
 * site is found by its recording call, whatever its message is made of (a
 * string, a choice between two, a value), so no rule is missed for its shape.
 */
export function ruleSites(source) {
  const functions = [...source.matchAll(/^export (?:async )?function (\w+)/gm)].map((match) => ({ at: match.index, name: match[1] }));
  const inFunction = (at) => functions.filter((fn) => fn.at <= at).at(-1)?.name ?? "";
  const sites = [];
  for (const match of source.matchAll(recording(source))) {
    const lineStart = source.lastIndexOf("\n", match.index) + 1;
    const lineEnd = source.indexOf("\n", match.index);
    const line = source.slice(lineStart, lineEnd < 0 ? source.length : lineEnd);
    if (definesHelper(line)) continue;
    const isAdd = !match[0].includes(".push(");
    const at = isAdd ? match.index : match.index + match[0].indexOf(".push(");
    const rest = source.slice(match.index + match[0].length, lineEnd < 0 ? source.length : lineEnd);
    const said = rest.includes("message:") ? rest.slice(rest.indexOf("message:")) : rest;
    const words = [...said.matchAll(/([`"'])(.+?)\1/g)].map((literal) => literal[2]);
    sites.push({ check: inFunction(match.index), rule: words.length > 0 ? words.join(" | ") : rest.trim(), at, call: isAdd ? match[0] : ".push(" });
  }
  return sites;
}

/** How many calls record a finding, counted plainly: the number ruleSites must reach. */
export function recordingCalls(source) {
  const count = (text) => source.split(text).length - 1;
  const helpers = helperNames(source);
  const defined = source.split("\n").filter(definesHelper).length;
  return helpers.reduce((sum, name) => sum + count(`${name}(`) - count(`.${name}(`), 0) + count("findings.push(") + count("problems.push(") - defined;
}

/** The source with one rule switched off: its finding is never recorded. */
export function withoutRule(source, site) {
  const quiet = site.call === ".push(" ? ".slice(0, 0).concat(" : "(() => {})(";
  return source.slice(0, site.at) + quiet + source.slice(site.at + site.call.length);
}

function runTests(dir) {
  const result = spawnSync(process.execPath, ["--test", "--test-skip-pattern", SKIP, TESTS], { cwd: dir, encoding: "utf8" });
  const failed = [...`${result.stdout}${result.stderr}`.matchAll(/^✖ (.+?) \(/gm)].map((match) => match[1]);
  return { ok: result.status === 0, failed: [...new Set(failed)] };
}

export function runCanary(root = ROOT) {
  const dir = mkdtempSync(join(tmpdir(), "canary-dictionary-"));
  try {
    mkdirSync(join(dir, "scripts"), { recursive: true });
    for (const file of [CHECK, TESTS, "scripts/count-inventory.mjs"]) cpSync(join(root, file), join(dir, file));
    cpSync(join(root, "tests/fixtures"), join(dir, "tests/fixtures"), { recursive: true });
    const source = readFileSync(join(root, CHECK), "utf8");
    const whole = runTests(dir);
    if (!whole.ok) throw new Error(`the tests fail before any rule is switched off: ${whole.failed.join("; ")}`);
    const sites = ruleSites(source);
    if (sites.length === 0) throw new Error("no rule was found in the check: the canary read nothing");
    if (sites.length !== recordingCalls(source)) throw new Error(`the canary found ${sites.length} rules and a plain count finds ${recordingCalls(source)} recording calls: a rule would go untried`);
    const rules = sites.map((site) => {
      writeFileSync(join(dir, CHECK), withoutRule(source, site));
      const run = runTests(dir);
      return { check: site.check, rule: site.rule, noticed: !run.ok, by: run.failed[0] ?? null };
    });
    return rules;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function main(argv) {
  const rules = runCanary();
  const silent = rules.filter((rule) => !rule.noticed);
  for (const rule of rules) console.log(`${rule.noticed ? "noticed" : "SILENT "}  ${rule.check}: ${rule.rule}`);
  console.log(`canary: ${rules.length - silent.length} of ${rules.length} rules are noticed by a test when switched off.`);
  if (argv.includes("--write")) {
    const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
    const sha = execFileSync("git", ["hash-object", CHECK], { cwd: ROOT, encoding: "utf8" }).trim();
    writeFileSync(join(ROOT, RECORD), `${JSON.stringify({ ranAt: new Date().toISOString(), commit, check: CHECK, checkBlob: sha, rules: rules.length, noticed: rules.length - silent.length, list: rules }, null, 2)}\n`);
    console.log(`written to ${RECORD}`);
  }
  return silent.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(main(process.argv.slice(2)));
