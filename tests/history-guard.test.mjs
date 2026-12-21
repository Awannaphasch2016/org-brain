// CD-069: the PreToolUse hook blocks reads of old session transcripts and
// lets everything else through.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { historyTarget, soughtFor } from "../scripts/history-guard.mjs";

test("transcript reads are recognised in every tool and spelling", () => {
  assert.ok(historyTarget("Read", { file_path: "/root/.claude/projects/-home-user/abc.jsonl" }));
  assert.ok(historyTarget("Grep", { pattern: "OPENROUTER", path: "/home/user/.claude/projects" }));
  assert.ok(historyTarget("Glob", { pattern: "~/.claude/projects/**/*.jsonl" }));
  assert.ok(historyTarget("Bash", { command: "grep -r key ~/.claude/projects | head" }));
  assert.ok(historyTarget("Bash", { command: 'tail "$HOME/.claude/projects/x.jsonl"' }));
});

test("ordinary work passes", () => {
  assert.equal(historyTarget("Read", { file_path: "/home/user/org-brain/CLAUDE.md" }), null);
  assert.equal(historyTarget("Read", { file_path: "/home/user/org-brain/.claude/settings.json" }), null);
  assert.equal(historyTarget("Bash", { command: "node scripts/ob.mjs --help" }), null);
  assert.equal(historyTarget("Grep", { pattern: "projects", path: "lib" }), null);
  assert.equal(historyTarget("Write", { file_path: "/root/.claude/projects/x" }), null);
});

test("the gap records what the session was looking for", () => {
  assert.equal(soughtFor("Grep", { pattern: "OPENROUTER_API_KEY", path: "/root/.claude/projects" }), "OPENROUTER_API_KEY");
});

test("the hook exits 2 with the refusal on a transcript read, 0 otherwise", () => {
  const run = (payload) =>
    spawnSync(process.execPath, ["scripts/history-guard.mjs"], {
      input: JSON.stringify(payload),
      encoding: "utf8",
      env: { ...process.env, AGENT_BUS_DATABASE_URL: "" },
    });
  const blocked = run({ tool_name: "Read", tool_input: { file_path: "/root/.claude/projects/a.jsonl" }, session_id: "s" });
  assert.equal(blocked.status, 2);
  assert.match(blocked.stderr, /tool gap/);
  assert.equal(run({ tool_name: "Read", tool_input: { file_path: "README.md" } }).status, 0);
});
