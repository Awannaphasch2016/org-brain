// Runs every project's own tests (projects/<id>/tests) with Node's built-in
// runner, so the gate's required check also covers the product code a Phase 5
// build pull request adds. Exits 0 when no project has tests yet.
//
// Each project runs from a copy of its folder outside this repository, the
// way the agents' sandbox sees it. Live 2026-11-29 (#129): the build's
// CommonJS tests passed in the sandbox but failed here, because this
// repository's package.json sets "type": "module" for everything below it.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const projects = existsSync(join(root, "projects")) ? readdirSync(join(root, "projects"), { withFileTypes: true }) : [];
let failed = false;
for (const entry of projects) {
  if (!entry.isDirectory()) continue;
  const source = join(root, "projects", entry.name);
  if (!existsSync(join(source, "tests"))) continue;
  const workspace = mkdtempSync(join(tmpdir(), "project-tests-"));
  const copy = join(workspace, "projects", entry.name);
  cpSync(source, copy, { recursive: true });
  console.log(`# project tests: projects/${entry.name}/tests`);
  const result = spawnSync(process.execPath, ["--test", join("projects", entry.name, "tests")], { cwd: workspace, stdio: "inherit" });
  rmSync(workspace, { recursive: true, force: true });
  if (result.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
