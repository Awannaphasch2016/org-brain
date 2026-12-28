import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { readCiConfig } from "../scripts/project-ci.mjs";
import { checkPassed, commandEnv, renderSummary, scenarioEnv, scenarioFiles, scenarioTime, setupBeforeRun, verificationPlan, verifyProject } from "../scripts/project-verify.mjs";
import { assertTestingPath } from "../lib/testing.mjs";
import { parseVerificationComment, renderVerificationComment, verificationFor, verificationNote } from "../lib/verification.mjs";

const FIXTURE = new URL("../fixtures/test/verify-app/", import.meta.url).pathname;

test("each scenario runs in every browser, and at phone width when it asks to", () => {
  const ci = { browsers: ["chromium", "webkit"] };
  const plan = verificationPlan(ci, [{ meta: { id: "SC-01", phone: true } }, { meta: { id: "SC-02" } }]);
  assert.deepEqual(plan.map((run) => `${run.scenario.meta.id} ${run.browser} ${run.size}`), ["SC-01 chromium desktop", "SC-01 webkit desktop", "SC-01 chromium phone", "SC-02 chromium desktop", "SC-02 webkit desktop"]);
  assert.deepEqual(scenarioFiles(FIXTURE).map((file) => file.split("/").pop()), ["count.scenario.mjs"]);
  assert.equal(readCiConfig(FIXTURE).start, "node src/server.mjs");
});

test("the result posted on the pull request is read back for the right commit and project", () => {
  // Live 2026-11-30: the Tester and the Acceptance Evaluator had no way to see
  // the product run, so they asked the owner and recorded "passed".
  const results = [{ id: "SC-01", title: "Walk", criteria: ["AC-024"], browser: "chromium", size: "phone", ok: false, checks: [{ label: "a", ok: true }, { label: "7. the status control still shows Done", ok: false }], error: null, video: "SC-01-chromium-phone.webm" }];
  const report = { project: "demo", status: "failed", reason: "", results };
  const body = renderVerificationComment({ commit: "a".repeat(40), runUrl: "https://github.com/o/r/actions/runs/1", reports: [report] }, renderSummary({ ...report, commit: "a".repeat(40) }));
  assert.match(body, /^<!-- iso-verification sha=a{40} -->/);
  assert.equal(parseVerificationComment("not ours"), null);
  const found = verificationFor([{ body }], { projectId: "demo", headSha: "a".repeat(40) });
  assert.equal(found.status, "failed");
  assert.deepEqual(found.results[0].failed, ["7. the status control still shows Done"]);
  // A result for an older commit, or another project, does not count.
  assert.equal(verificationFor([{ body }], { projectId: "demo", headSha: "b".repeat(40) }), null);
  assert.equal(verificationFor([{ body }], { projectId: "other", headSha: "a".repeat(40) }), null);
  const note = verificationNote(found);
  assert.match(note, /^Verification on GitHub: failed, 0 of 1 scenario runs passed/);
  assert.match(note, /• SC-01 chromium \(phone\): 7\. the status control still shows Done/);
  assert.match(note, /Videos: https:\/\/github\.com\/o\/r\/actions\/runs\/1/);
  assert.match(verificationNote(null, { pending: true }), /still running/);
});

test("the Tester may write browser scenarios, and nothing else new", () => {
  assert.equal(assertTestingPath("demo", "projects/demo/tests/e2e/sc-01.scenario.mjs"), "projects/demo/tests/e2e/sc-01.scenario.mjs");
  assert.throws(() => assertTestingPath("demo", "projects/demo/tests/e2e/helper.mjs"), /writes only/);
  assert.throws(() => assertTestingPath("demo", "projects/demo/src/app.mjs"), /writes only/);
});

test("the project check has a verify job that installs browsers, runs the scenarios, and posts the result", () => {
  const workflow = readFileSync(new URL("../.github/workflows/project-ci.yml", import.meta.url), "utf8");
  assert.match(workflow, /\n  verify:\n/);
  assert.match(workflow, /playwright@1\.63\.0/);
  assert.match(workflow, /node scripts\/project-verify\.mjs run/);
  assert.match(workflow, /pull-requests: write/);
  assert.match(workflow, /node scripts\/project-verify\.mjs comment/);
});

// Live 2026-12-11, lunch-poll-runner-1: every check asserted by throwing and
// returned nothing, the runner recorded each as failed, and 0 of 32 runs
// passed whatever the product showed.
test("a check passes when it returns true or returns nothing, and fails when it throws or returns false", async () => {
  assert.equal(await checkPassed(async () => true), true);
  assert.equal(await checkPassed(async () => "Count: 1" === "Count: 1"), true);
  assert.equal(await checkPassed(async () => {
    if ("Team lunch poll".includes("could not be read")) throw new Error("the poll could not be read");
  }), true, "a check that asserts by throwing and does not throw passes");
  assert.equal(await checkPassed(() => undefined), true);
  assert.equal(await checkPassed(async () => {
    throw new Error("the page is not the poll page");
  }), false);
  assert.equal(await checkPassed(() => {
    throw new Error("thrown before any await");
  }), false);
  assert.equal(await checkPassed(async () => false), false);
  assert.equal(await checkPassed(async () => null), false);
  assert.equal(await checkPassed(async () => 0), false, "a count of zero matching elements is not a pass");
  assert.equal(await checkPassed(async () => ""), false);
});

test("the runner records each check with the same rule", () => {
  const source = readFileSync(new URL("../scripts/project-verify.mjs", import.meta.url), "utf8");
  assert.match(source, /const ok = await checkPassed\(condition\);/);
  assert.doesNotMatch(source, /Boolean\(await condition\(\)\)/);
});

// Runs the real runner against a tiny product when a browser is available
// here (the platform check on GitHub has none, so it is skipped there).
function playwrightIfAvailable() {
  for (const from of [import.meta.url, "/tmp/"]) {
    try {
      const playwright = createRequire(from)("playwright");
      if (existsSync(playwright.chromium.executablePath())) return playwright;
    } catch {
      // Not installed here.
    }
  }
  return null;
}

test("the runner starts the product, walks the scenario, records videos, and reports failed checks", { skip: playwrightIfAvailable() ? false : "no browser in this environment" }, async () => {
  const outDir = mkdtempSync(join(tmpdir(), "verify-out-"));
  const report = await verifyProject("verify-app", { outDir, source: FIXTURE, playwright: playwrightIfAvailable(), log: () => {} });
  assert.equal(report.status, "failed");
  assert.deepEqual(report.results.map((result) => `${result.browser} ${result.size}`), ["chromium desktop", "chromium phone"]);
  for (const result of report.results) {
    assert.deepEqual(result.checks.map((entry) => entry.ok), [true, true, false, true, false]);
    assert.ok(existsSync(join(outDir, "verify-app", result.video)), result.video);
  }
});

test("the project check gives a Postgres project both database names, pointing at the same database", async () => {
  // Live 2026-12-02: a build that migrates on DATABASE_URL_UNPOOLED (as the
  // architecture guideline says) failed the check, which set only DATABASE_URL.
  const { postgresEnv, VERIFY_DATABASE_URL } = await import("../scripts/project-verify.mjs");
  const env = postgresEnv("/tmp/w");
  assert.equal(env.DATABASE_URL, VERIFY_DATABASE_URL);
  assert.equal(env.DATABASE_URL_UNPOOLED, VERIFY_DATABASE_URL);
  assert.equal(env.PGSSLROOTCERT, "/tmp/w/postgres-ca.crt");
  assert.equal(env.NODE_EXTRA_CA_CERTS, "/tmp/w/postgres-ca.crt");
});

test("a scenario can fix the time: the product gets it in KARANT_NOW and the summary shows it (lunch-poll-runner-1, 11 Dec)", () => {
  assert.equal(scenarioTime({ id: "SC-01" }), null);
  assert.deepEqual(scenarioTime({ id: "SC-01", now: "2026-12-14T09:00:00+07:00" }), { label: "2026-12-14T09:00:00+07:00", iso: "2026-12-14T02:00:00.000Z" });
  assert.throws(() => scenarioTime({ id: "SC-02", now: "Monday 9am" }), /SC-02: now must be a date and time with an offset/);
  assert.throws(() => scenarioTime({ id: "SC-03", now: "2026-12-14T09:00:00" }), /offset/);
  assert.deepEqual(scenarioEnv({ A: "1" }, { id: "SC-01", now: "2026-12-14T09:00:00Z" }), { A: "1", KARANT_NOW: "2026-12-14T09:00:00.000Z" });
  assert.deepEqual(scenarioEnv({ A: "1" }, { id: "SC-01" }), { A: "1" });
  const summary = renderSummary({ project: "p", commit: "abc", status: "passed", results: [{ id: "SC-01", title: "Vote", browser: "chromium", size: "desktop", now: "2026-12-14T09:00:00+07:00", ok: true, checks: [{ label: "x", ok: true }], error: null }] });
  assert.match(summary, /SC-01 Vote \(time set to 2026-12-14T09:00:00\+07:00\)/);
  const comment = renderVerificationComment({ commit: "abcdef123456", runUrl: "", reports: [{ project: "p", status: "passed", results: [{ id: "SC-01", title: "Vote", browser: "chromium", size: "desktop", now: "2026-12-14T09:00:00+07:00", ok: true, checks: [], error: null }] }] }, summary);
  assert.equal(parseVerificationComment(comment).reports[0].results[0].now, "2026-12-14T09:00:00+07:00");
});

test("the instructions say how time rules are built, checked, and accepted", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../agents/implementation/agent/core.md"), /KARANT_NOW/);
  assert.match(read("../harness/skills/write-system-tests/SKILL.md"), /now: "2026-12-14T09:00:00\+07:00"/);
  assert.match(read("../agents/acceptance/agent/core.md"), /time set to/);
  assert.match(read("../agents/tester/agent/core.md"), /Retest first:[^\n]*before you call `open_verified_test_pull_request`/);
});

test("with a fixed time, the product and the browser both see it", { skip: playwrightIfAvailable() ? false : "no browser in this environment" }, async () => {
  const outDir = mkdtempSync(join(tmpdir(), "verify-out-"));
  const source = new URL("../fixtures/test/verify-clock-app/", import.meta.url).pathname;
  const report = await verifyProject("verify-clock-app", { outDir, source, playwright: playwrightIfAvailable(), log: () => {} });
  assert.equal(report.status, "passed", JSON.stringify(report.results.map((result) => [result.checks, result.error])));
  assert.equal(report.results[0].now, "2026-12-14T09:00:00+07:00");
});

test("the project's installed commands are on PATH for install, build and start (lunch-poll-runner-3, 15 Dec)", async () => {
  const env = commandEnv("/work/project", { PATH: "/usr/bin:/bin", KEEP: "1" });
  assert.equal(env.PATH, "/work/project/node_modules/.bin:/usr/bin:/bin");
  assert.equal(env.KEEP, "1");
  assert.equal(commandEnv("/w", {}).PATH, "/w/node_modules/.bin");
  // A ci.json build of "next build" runs the project's own next, as Vercel does.
  const { spawnSync } = await import("node:child_process");
  const { mkdirSync, writeFileSync, chmodSync } = await import("node:fs");
  const dir = mkdtempSync(join(tmpdir(), "verify-bin-"));
  mkdirSync(join(dir, "node_modules", ".bin"), { recursive: true });
  const tool = join(dir, "node_modules", ".bin", "next");
  writeFileSync(tool, "#!/bin/sh\necho built\n");
  chmodSync(tool, 0o755);
  const run = spawnSync("bash", ["-c", "next build"], { cwd: dir, env: commandEnv(dir, process.env), encoding: "utf8" });
  assert.equal(run.status, 0);
  assert.equal(run.stdout.trim(), "built");
});

// nrct-ecert, 18 Dec 2026: the first run met a database the reset had never
// seeded, and its first scenario's sign-in failed ("wrong details").
test("every run, the first included, starts from a freshly reset database", async () => {
  const withReset = { reset: "npm run db:reset", build: "npm run build" };
  assert.deepEqual(setupBeforeRun(withReset, { first: true }), { command: "npm run db:reset", label: "reset" }, "run 1 gets the reset");
  assert.deepEqual(setupBeforeRun(withReset, { first: false }), { command: "npm run db:reset", label: "reset" });
  const buildOnly = { reset: "", build: "npm run build" };
  assert.equal(setupBeforeRun(buildOnly, { first: true }), null, "run 1 follows the build that just ran");
  assert.deepEqual(setupBeforeRun(buildOnly, { first: false }), { command: "npm run build", label: "build (fresh database)" });
  assert.equal(setupBeforeRun({ reset: "", build: "" }, { first: false }), null);
  const source = (await import("node:fs")).readFileSync(new URL("../scripts/project-verify.mjs", import.meta.url), "utf8");
  assert.match(source, /const prepare = database \? setupBeforeRun\(ci, \{ first \}\) : null;/, "verifyProject asks setupBeforeRun before every run");
  assert.doesNotMatch(source, /if \(!first && database\)/);
});
