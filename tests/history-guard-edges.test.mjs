// The session history guard: folders named in two halves, near misses, bad
// input, and what is logged.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { historyTarget, soughtFor } from "../scripts/history-guard.mjs";

test("a search that names the transcript folder in two halves is recognised", () => {
  assert.equal(historyTarget("Glob", { path: "/root/.claude", pattern: "projects/**/*.jsonl" }), "/root/.claude/projects/**/*.jsonl");
  assert.equal(historyTarget("Grep", { path: "~/.claude/", pattern: "key", glob: "projects/**" }), "~/.claude/projects/**");
});

test("a projects folder inside a repository's own .claude folder is not session history", () => {
  assert.equal(historyTarget("Glob", { path: "/home/user/org-brain/.claude", pattern: "projects/*.md" }), null);
  assert.equal(historyTarget("Read", { file_path: "/home/user/org-brain/.claude/projects/a.md" }), null);
  assert.equal(historyTarget("Read", { file_path: "/root/.claude/projectsettings.json" }), null);
});

test("the text searched for may mention the folder; only where it searches counts", () => {
  assert.equal(historyTarget("Grep", { pattern: "~/.claude/projects", path: "/home/user/org-brain" }), null);
});

test("missing or non-text input is let through, not a crash", () => {
  assert.equal(historyTarget("Read"), null);
  assert.equal(historyTarget("Bash", { command: 7 }), null);
  assert.equal(historyTarget(undefined, {}), null);
});

test("what was sought is one line of at most 300 characters, from the field that says it", () => {
  assert.equal(soughtFor("Bash", { command: "grep key \\\n   ~/.claude/projects" }), "grep key \\ ~/.claude/projects");
  assert.equal(soughtFor("Glob", { pattern: "**/*.jsonl", path: "/root/.claude/projects" }), "**/*.jsonl");
  assert.equal(soughtFor("Bash", { command: "x".repeat(301) }), "x".repeat(300));
  assert.equal(soughtFor("Read"), "");
});

test("a payload that is not JSON does not block the session", () => {
  const run = spawnSync(process.execPath, [fileURLToPath(new URL("../scripts/history-guard.mjs", import.meta.url))], {
    input: "not json",
    encoding: "utf8",
    env: { ...process.env, AGENT_BUS_DATABASE_URL: "" },
  });
  assert.equal(run.status, 0);
  assert.equal(run.stderr, "");
});
