import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { changedProjects, readCiConfig } from "./project-ci.mjs";

test("a project declares its own runtime and commands in ci.json", () => {
  const dir = mkdtempSync(join(tmpdir(), "ci-json-"));
  mkdirSync(join(dir, "tests"));
  assert.deepEqual(readCiConfig(dir), { runtime: "node", version: "24", install: "", test: "node --test tests" });
  writeFileSync(join(dir, "ci.json"), JSON.stringify({ runtime: "python", version: "3.12", install: "pip install -r requirements.txt", test: "python -m pytest" }));
  assert.deepEqual(readCiConfig(dir), { runtime: "python", version: "3.12", install: "pip install -r requirements.txt", test: "python -m pytest" });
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
  writeFileSync(join(repo, "projects/demo/tests/a.test.js"), "const test = require('node:test');\ntest('cjs', () => {});\n");
  const result = spawnSync(process.execPath, [join(repo, "scripts/project-ci.mjs"), "run", JSON.stringify(["demo"])], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
});
