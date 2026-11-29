// Runs every project's own tests (projects/<id>/tests) with Node's built-in
// runner, so the gate's required check also covers the product code a Phase 5
// build pull request adds. Exits 0 when no project has tests yet.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const projects = existsSync(join(root, "projects")) ? readdirSync(join(root, "projects"), { withFileTypes: true }) : [];
let failed = false;
for (const entry of projects) {
  if (!entry.isDirectory()) continue;
  const tests = join("projects", entry.name, "tests");
  if (!existsSync(join(root, tests))) continue;
  console.log(`# project tests: ${tests}`);
  const result = spawnSync(process.execPath, ["--test", tests], { cwd: root, stdio: "inherit" });
  if (result.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
