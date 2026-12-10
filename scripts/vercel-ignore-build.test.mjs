import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const script = new URL("./vercel-ignore-build.sh", import.meta.url).pathname;

function git(cwd, ...args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
}

function repoWith(changed) {
  const cwd = mkdtempSync(join(tmpdir(), "ignore-build-"));
  git(cwd, "init", "-q");
  git(cwd, "config", "user.email", "test@example.com");
  git(cwd, "config", "user.name", "test");
  mkdirSync(join(cwd, "projects/demo/src"), { recursive: true });
  mkdirSync(join(cwd, "lib"), { recursive: true });
  mkdirSync(join(cwd, "docs"), { recursive: true });
  mkdirSync(join(cwd, ".claude/skills/demo"), { recursive: true });
  writeFileSync(join(cwd, "lib/app.mjs"), "export const a = 1;\n");
  for (const path of ["docs/plan.md", ".claude/skills/demo/SKILL.md", "CLAUDE.md", "AGENTS.md", "README.md"]) writeFileSync(join(cwd, path), "# doc\n");
  writeFileSync(join(cwd, "projects/demo/src/index.mjs"), "export const b = 1;\n");
  git(cwd, "add", ".");
  git(cwd, "commit", "-q", "-m", "base");
  for (const path of changed) writeFileSync(join(cwd, path), "// changed\n");
  if (changed.length) {
    git(cwd, "add", ".");
    git(cwd, "commit", "-q", "-m", "change");
  }
  return cwd;
}

function run(cwd, env) {
  return spawnSync("bash", [script], { cwd, env: { PATH: process.env.PATH, ...env }, encoding: "utf8" }).status;
}

test("production skips a merge that changed only projects/", () => {
  assert.equal(run(repoWith(["projects/demo/src/index.mjs"]), { VERCEL_ENV: "production" }), 0);
});

test("production builds when anything outside projects/ changed", () => {
  assert.equal(run(repoWith(["projects/demo/src/index.mjs", "lib/app.mjs"]), { VERCEL_ENV: "production" }), 1);
});

test("a preview that changed only projects/ is skipped too, and a commit with no parent builds", () => {
  // Owner's decision, 2026-11-30 (Option 2): project pull requests no longer
  // wait for the platform's preview, so the preview is not built for them.
  const projectsOnly = repoWith(["projects/demo/src/index.mjs"]);
  assert.equal(run(projectsOnly, { VERCEL_ENV: "preview" }), 0);
  assert.equal(run(projectsOnly, {}), 0);
  assert.equal(run(repoWith(["lib/app.mjs"]), { VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: "change [preview]" }), 1);
  assert.equal(run(repoWith([]), { VERCEL_ENV: "production" }), 1, "the first commit has no parent");
});

test("a change only to docs/ or Claude Code instructions does not rebuild or redeploy the platform", () => {
  for (const env of [{ VERCEL_ENV: "production" }, { VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: "[preview] change" }]) {
    assert.equal(run(repoWith(["docs/plan.md", ".claude/skills/demo/SKILL.md", "CLAUDE.md", "AGENTS.md"]), env), 0);
    assert.equal(run(repoWith(["CLAUDE.md", "projects/demo/src/index.mjs"]), env), 0);
    // Anything the platform reads or ships still builds, the README included.
    assert.equal(run(repoWith(["CLAUDE.md", "lib/app.mjs"]), env), 1);
    assert.equal(run(repoWith(["README.md"]), env), 1);
  }
});

test("a preview of a platform change builds only when its commit message asks with [preview]", () => {
  // cost-optimizer, issue #441: previews were ~70% of Build CPU Minutes.
  const platform = repoWith(["lib/app.mjs"]);
  assert.equal(run(platform, { VERCEL_ENV: "preview" }), 0);
  assert.equal(run(platform, { VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: "Fix the gate" }), 0);
  assert.equal(run(platform, { VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: "Fix the gate [preview]" }), 1);
  // Production is unchanged: a platform change on main always builds.
  assert.equal(run(platform, { VERCEL_ENV: "production" }), 1);
  assert.equal(run(platform, { VERCEL_ENV: "production", VERCEL_GIT_COMMIT_MESSAGE: "Fix the gate" }), 1);
});
