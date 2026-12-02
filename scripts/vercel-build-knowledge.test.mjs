// 2026-12-02: every platform production build failed after the company
// standards were merged. Vercel removes the paths in .vercelignore (tests/)
// before it builds, and the knowledge step refused standards whose
// enforcedBy names a test file. This test packages the knowledge the way the
// Vercel build does: from a copy of the repository without those paths.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

// .vercelignore uses gitignore patterns. The ones this repository needs: a
// bare name (with or without a trailing /) matches that file or folder at
// any depth; a pattern with a / inside matches from the repository root.
export function vercelIgnored(path, patterns) {
  const parts = path.split("/");
  return patterns.some((raw) => {
    const pattern = raw.replace(/^\//, "").replace(/\/$/, "");
    if (pattern.includes("/")) return path === pattern || path.startsWith(`${pattern}/`);
    return parts.some((part, index) => part === pattern && (index < parts.length - 1 || !raw.endsWith("/")));
  });
}

test(".vercelignore patterns match as Vercel's build log shows", () => {
  const patterns = ["tests/"];
  assert.equal(vercelIgnored("tests/gate.test.mjs", patterns), true);
  assert.equal(vercelIgnored("projects/demo/tests/a.test.js", patterns), true);
  assert.equal(vercelIgnored("scripts/knowledge.test.mjs", patterns), false);
  assert.equal(vercelIgnored("lib/tests.mjs", patterns), false);
});

test("the knowledge packages as in the Vercel build, without the paths .vercelignore removes", () => {
  const patterns = readFileSync(join(root, ".vercelignore"), "utf8").split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  const listed = spawnSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" });
  assert.equal(listed.status, 0, listed.stderr);
  const copy = mkdtempSync(join(tmpdir(), "vercel-build-"));
  try {
    for (const path of listed.stdout.split("\0").filter(Boolean)) {
      if (vercelIgnored(path, patterns) || !existsSync(join(root, path))) continue;
      mkdirSync(dirname(join(copy, path)), { recursive: true });
      copyFileSync(join(root, path), join(copy, path));
    }
    assert.equal(existsSync(join(copy, "tests")), false, "the copy has no tests/, as on Vercel");
    const run = spawnSync(process.execPath, ["scripts/prepare-knowledge.mjs"], { cwd: copy, encoding: "utf8" });
    assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});
