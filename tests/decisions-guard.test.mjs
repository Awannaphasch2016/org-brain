// CD-071 step 3: the PreToolUse hook refuses direct edits of the decision
// files and names the ob command to use; everything else passes.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { decisionTarget } from "../scripts/decisions-guard.mjs";

test("an Edit or Write of a decision file is recognised", () => {
  assert.equal(decisionTarget("Edit", { file_path: "/home/user/org-brain/knowledge/decisions/CD-071.md" }), "CD-071");
  assert.equal(decisionTarget("Write", { file_path: "knowledge/decisions/CD-900.md" }), "CD-900");
  assert.equal(decisionTarget("MultiEdit", { file_path: "/x/knowledge/decisions/CD-001.md" }), "CD-001");
});

test("other files and tools pass", () => {
  assert.equal(decisionTarget("Edit", { file_path: "/home/user/org-brain/knowledge/decisions/README.md" }), null);
  assert.equal(decisionTarget("Write", { file_path: "/tmp/scratch/CD-071.md" }), null);
  assert.equal(decisionTarget("Read", { file_path: "knowledge/decisions/CD-071.md" }), null);
  assert.equal(decisionTarget("Edit", { file_path: "knowledge/engineering/ENG-001.md" }), null);
});

test("the hook exits 2 naming the ob command on a decision edit, 0 otherwise", () => {
  const run = (payload) => spawnSync(process.execPath, ["scripts/decisions-guard.mjs"], { input: JSON.stringify(payload), encoding: "utf8" });
  const blocked = run({ tool_name: "Edit", tool_input: { file_path: "knowledge/decisions/CD-071.md" } });
  assert.equal(blocked.status, 2);
  assert.match(blocked.stderr, /ob\.mjs decisions revise --file/);
  assert.equal(run({ tool_name: "Edit", tool_input: { file_path: "lib/decisions.mjs" } }).status, 0);
  assert.equal(run({}).status, 0);
});
