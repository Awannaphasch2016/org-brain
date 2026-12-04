#!/usr/bin/env node
// The last step of a test job (owner, 2026-12-04, option C): reads the test
// output that the job's earlier steps saved, and reports each failed test as
// an annotation on the job's own check run. ISO Workflows reads the
// annotations through the Checks API and names the failed tests on the gate
// card and in the automatic send-back reason; the agents cannot read the
// Actions log themselves.
//
// Usage, in a step with `if: always()`:
//   node scripts/report-test-failures.mjs "<label>" <output file>...
// It never fails the job: the test steps already decided that.
//
// Annotations: GitHub keeps about 10 error annotations per step, so the step
// writes at most PER_TEST of them, one per failed test, plus one summary
// annotation (title SUMMARY_TITLE) whose message is JSON with every failure.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { SUMMARY_TITLE } from "../lib/check-failures.mjs";

export { SUMMARY_TITLE };
export const PER_TEST = 9;
const MESSAGE_MAX = 60000;

function plain(line) {
  // Drop ANSI colours and a leading Actions timestamp.
  return String(line).replace(/\x1b\[[0-9;]*m/g, "").replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z\s/, "");
}

const FAILED = /^\s*✖\s+(.+?)\s+\(\d+(?:\.\d+)?m?s\)\s*$/;
const SECTION = /^\s*✖ failing tests:\s*$/;
const SUBTESTS = /^\d+ subtests? failed$/;

function firstError(lines, from) {
  for (let j = from; j < Math.min(lines.length, from + 10); j += 1) {
    const next = lines[j].trim();
    if (FAILED.test(lines[j]) || SECTION.test(lines[j]) || /^test at /.test(next) || /^ℹ /.test(next)) return "";
    if (!next || /^(Call log:|at |\{|\}|\]|name:|log:|code:|generatedMessage|operator|failureType|cause|\[|-|\+ actual|- expected|\.\.\.)/.test(next)) continue;
    return next.slice(0, 300);
  }
  return "";
}

// Failed tests from node:test spec output. Each run ends with a
// "failing tests:" section that lists every failure as "✖ <name> (<ms>)"
// followed by its error; when the output has such sections, only they are
// read. A test that failed only because its subtests failed is left out, so
// the list names the tests that failed themselves.
export function failedTests(text) {
  const lines = String(text ?? "").split("\n").map(plain);
  let total = 0;
  for (const line of lines) {
    const counts = line.match(/^\s*ℹ\s+tests\s+(\d+)\s*$/);
    if (counts) total += Number(counts[1]);
  }
  const inSection = new Array(lines.length).fill(false);
  let open = false;
  for (let i = 0; i < lines.length; i += 1) {
    if (SECTION.test(lines[i])) open = true;
    else if (open && /^(> |npm |Error: Process completed|##\[)/.test(lines[i])) open = false;
    inSection[i] = open;
  }
  const useSections = inSection.some(Boolean);
  const byName = new Map();
  for (let i = 0; i < lines.length; i += 1) {
    if (useSections && !inSection[i]) continue;
    const match = lines[i].match(FAILED);
    if (!match) continue;
    const name = match[1].trim();
    let error = firstError(lines, i + 1);
    // Playwright timeouts say what they waited for a few lines later.
    for (let j = i + 1; error && j < Math.min(lines.length, i + 12); j += 1) {
      const waiting = lines[j].trim().match(/^-\s+(waiting for .+)$/);
      if (waiting) {
        error = `${error} ${waiting[1]}`.slice(0, 300);
        break;
      }
      if (FAILED.test(lines[j]) || /^test at /.test(lines[j].trim())) break;
    }
    if (SUBTESTS.test(error)) continue;
    if (!byName.has(name) || (!byName.get(name).error && error)) byName.set(name, { name, error });
  }
  return { total, failed: [...byName.values()] };
}

// Workflow command escaping (GitHub: "Setting an error message").
function escapeData(value) {
  return String(value).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
}
function escapeProperty(value) {
  return escapeData(value).replace(/:/g, "%3A").replace(/,/g, "%2C");
}

export function annotationCommands(label, report) {
  const commands = [];
  for (const entry of report.failed.slice(0, PER_TEST)) {
    commands.push(`::error title=${escapeProperty(`${label}: ${entry.name}`.slice(0, 250))}::${escapeData(entry.error || "failed")}`);
  }
  const summary = { schema: 1, label, total: report.total, failed: report.failed };
  let message = JSON.stringify(summary);
  while (message.length > MESSAGE_MAX && summary.failed.length > 1) {
    summary.failed = summary.failed.slice(0, Math.floor(summary.failed.length * 0.8));
    summary.truncated = true;
    message = JSON.stringify(summary);
  }
  commands.push(`::error title=${escapeProperty(SUMMARY_TITLE)}::${escapeData(message)}`);
  return commands;
}

export function summaryMarkdown(label, report) {
  const lines = [`### ${label}: ${report.failed.length} failed${report.total ? ` of ${report.total}` : ""}`, ""];
  for (const entry of report.failed) lines.push(`- ✖ ${entry.name}${entry.error ? ` — ${entry.error}` : ""}`);
  return `${lines.join("\n")}\n`;
}

function main(argv) {
  const [label, ...files] = argv;
  if (!label || files.length === 0) {
    console.error("usage: report-test-failures.mjs <label> <output file>...");
    return 0;
  }
  const text = files.filter((file) => existsSync(file)).map((file) => readFileSync(file, "utf8")).join("\n");
  const report = failedTests(text);
  // CD-036: for a project in its own repository the job cannot annotate that
  // repository's commit itself, so the failures are also saved for the job
  // that reports the check there (scripts/project-repo-check.mjs).
  if (process.env.TEST_FAILURES_JSON) writeFileSync(process.env.TEST_FAILURES_JSON, JSON.stringify({ label, total: report.total, failed: report.failed }));
  if (report.failed.length === 0) {
    console.log(`${label}: no failed tests in the saved output.`);
    return 0;
  }
  for (const command of annotationCommands(label, report)) console.log(command);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryMarkdown(label, report));
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(`report-test-failures: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 0;
  }
}
