import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { changedProjects, readCiConfig, systemTestFiles } from "./project-ci.mjs";

// Run the check as CI does: outside this test runner, whose NODE_TEST_CONTEXT
// would make a nested "node --test" report here instead of exiting non-zero.
function runCheck(repo, projects) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return spawnSync(process.execPath, [join(repo, "scripts/project-ci.mjs"), "run", JSON.stringify(projects)], { encoding: "utf8", env });
}

test("a project declares its own runtime and commands in ci.json", () => {
  const dir = mkdtempSync(join(tmpdir(), "ci-json-"));
  mkdirSync(join(dir, "tests"));
  assert.deepEqual(readCiConfig(dir), { runtime: "node", version: "24", install: "", test: "node --test", build: "", start: "", reset: "", port: 3000, services: [], browsers: ["chromium"], env: {} });
  writeFileSync(join(dir, "ci.json"), JSON.stringify({ runtime: "python", version: "3.12", install: "pip install -r requirements.txt", test: "python -m pytest" }));
  assert.deepEqual(readCiConfig(dir), { runtime: "python", version: "3.12", install: "pip install -r requirements.txt", test: "python -m pytest", build: "", start: "", reset: "", port: 3000, services: [], browsers: ["chromium"], env: {} });
  writeFileSync(join(dir, "ci.json"), JSON.stringify({ runtime: "cobol", version: "1", test: "x" }));
  assert.throws(() => readCiConfig(dir), /runtime must be node or python/);
  assert.deepEqual(changedProjects(["projects/a/src/x.js", "projects/a/ci.json", "projects/b/docs/srs.md", "lib/x.mjs"]), ["a", "b"]);
});

test("a project's tests run from a copy outside the repository, not under its package.json", () => {
  // Live 2026-11-29 (#129): CommonJS tests failed under this repository's
  // "type": "module". Each project now runs on its own.
  const script = new URL("./project-ci.mjs", import.meta.url).pathname;
  const repo = mkdtempSync(join(tmpdir(), "repo-"));
  mkdirSync(join(repo, "scripts"), { recursive: true });
  mkdirSync(join(repo, "projects/demo/tests"), { recursive: true });
  writeFileSync(join(repo, "package.json"), JSON.stringify({ type: "module" }));
  spawnSync("cp", [script, join(repo, "scripts/project-ci.mjs")]);
  // Its Postgres helpers come with it (scripts/project-postgres.mjs).
  spawnSync("cp", [new URL("./project-postgres.mjs", import.meta.url).pathname, join(repo, "scripts/project-postgres.mjs")]);
  writeFileSync(join(repo, "projects/demo/tests/a.test.js"), "const test = require('node:test');\ntest('cjs', () => {});\n");
  const result = runCheck(repo, ["demo"]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  writeFileSync(join(repo, "projects/demo/tests/b.test.js"), "const test = require('node:test');\nconst assert = require('node:assert');\ntest('fails', () => assert.fail('x'));\n");
  assert.equal(runCheck(repo, ["demo"]).status, 1, "a failing project test fails the check");
});

test("the project's check also runs its Phase 6 system tests, even when its own test command leaves them out", () => {
  // Live 2026-11-30 (F-016): the project's test loader only ran tests/, so
  // the 25 system tests never ran in the check.
  const script = new URL("./project-ci.mjs", import.meta.url).pathname;
  const repo = mkdtempSync(join(tmpdir(), "repo-"));
  mkdirSync(join(repo, "scripts"), { recursive: true });
  mkdirSync(join(repo, "projects/demo/tests/system/flows"), { recursive: true });
  spawnSync("cp", [script, join(repo, "scripts/project-ci.mjs")]);
  // Its Postgres helpers come with it (scripts/project-postgres.mjs).
  spawnSync("cp", [new URL("./project-postgres.mjs", import.meta.url).pathname, join(repo, "scripts/project-postgres.mjs")]);
  writeFileSync(join(repo, "projects/demo/ci.json"), JSON.stringify({ runtime: "node", version: "24", test: "node --test tests/unit-only.test.mjs" }));
  writeFileSync(join(repo, "projects/demo/tests/unit-only.test.mjs"), "import test from 'node:test';\ntest('unit', () => {});\n");
  writeFileSync(join(repo, "projects/demo/tests/system/flows/sign-in.test.mjs"), "import test from 'node:test';\nimport assert from 'node:assert';\ntest('system', () => assert.fail('the system test ran'));\n");
  assert.deepEqual(systemTestFiles(join(repo, "projects/demo")), ["tests/system/flows/sign-in.test.mjs"]);
  const result = runCheck(repo, ["demo"]);
  assert.equal(result.status, 1, "the failing system test is run, so the check fails");
  assert.match(result.stdout, /# demo system tests: node --test 'tests\/system\/flows\/sign-in\.test\.mjs'/);
});
