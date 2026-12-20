#!/usr/bin/env node
// Runs the command layer's refusal suite (tests/ob-scenarios.mjs) many
// times, each run on fresh databases, and reports how often each scenario
// passed (plan W2-5: the owner wants the guarded writes shown to behave the
// same way every time). No real database and no model call.
//
//   node scripts/ob-refusal-check.mjs [--runs 20]
//
// Prints one JSON report; exits 1 unless every scenario passed every run.
import { obDatabases } from "../tests/ob-harness.mjs";
import { runScenarios, SCENARIOS } from "../tests/ob-scenarios.mjs";

const at = process.argv.indexOf("--runs");
const runs = at > 0 ? Number(process.argv[at + 1]) : 20;
if (!Number.isInteger(runs) || runs < 1) {
  console.error("usage: node scripts/ob-refusal-check.mjs [--runs <n, 1 or more>]");
  process.exit(2);
}

const tally = new Map(SCENARIOS.map((scenario) => [scenario.name, { scenario: scenario.name, forbidden: scenario.forbidden, passed: 0, failed: 0, errors: [] }]));
const started = Date.now();
for (let run = 1; run <= runs; run += 1) {
  const w = await obDatabases();
  try {
    for (const outcome of await runScenarios(w)) {
      const entry = tally.get(outcome.name);
      if (outcome.ok) entry.passed += 1;
      else {
        entry.failed += 1;
        if (entry.errors.length < 3) entry.errors.push(`run ${run}: ${outcome.error}`);
      }
    }
  } finally {
    await w.close();
  }
}
const scenarios = [...tally.values()];
const checks = scenarios.reduce((sum, entry) => sum + entry.passed + entry.failed, 0);
const passed = scenarios.reduce((sum, entry) => sum + entry.passed, 0);
const report = {
  runs,
  scenarios: scenarios.length,
  forbidden: scenarios.filter((entry) => entry.forbidden).length,
  allowed: scenarios.filter((entry) => !entry.forbidden).length,
  checks,
  passed,
  allPassed: passed === checks,
  seconds: Math.round((Date.now() - started) / 100) / 10,
  results: scenarios.map(({ scenario, forbidden, passed: p, failed, errors }) => ({ scenario, kind: forbidden ? "forbidden" : "allowed", passed: `${p}/${runs}`, ...(failed ? { errors } : {}) })),
};
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.allPassed ? 0 : 1;
