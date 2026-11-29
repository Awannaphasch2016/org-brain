import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("project tests run from a copy outside the repository, as in the agents' sandbox", async () => {
  // Live 2026-11-29 (#129): CommonJS tests passed in the sandbox and failed in
  // CI under this repository's "type": "module".
  const script = await readFile(new URL("./run-project-tests.mjs", import.meta.url), "utf8");
  assert.match(script, /mkdtempSync\(join\(tmpdir\(\)/);
  assert.match(script, /cwd: workspace/);
});
