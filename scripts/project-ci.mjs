// The per-project check (.github/workflows/project-ci.yml).
//   plan <base>      prints, for GitHub outputs, the changed projects and the
//                    runtime and version from the first one's ci.json
//   run <projects>   runs each project's install and test commands from a
//                    copy of its folder outside this repository
//
// projects/<id>/ci.json: { "runtime": "node" | "python", "version": "24",
//   "install": "<command or empty>", "test": "<command>" }. Without it, a
// project with a tests/ folder runs "node --test" (every *.test.* file) on
// Node 24. "node --test tests" would load tests/index.js as one module (F-016).
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const RUNTIMES = new Set(["node", "python"]);

export function readCiConfig(projectDir) {
  const path = join(projectDir, "ci.json");
  const fallback = { runtime: "node", version: "24", install: "", test: existsSync(join(projectDir, "tests")) ? "node --test" : "" };
  if (!existsSync(path)) return fallback;
  const config = JSON.parse(readFileSync(path, "utf8"));
  if (!RUNTIMES.has(config.runtime)) throw new Error(`ci.json runtime must be node or python: ${config.runtime}`);
  if (!/^[0-9][0-9.x]*$/.test(String(config.version ?? ""))) throw new Error(`ci.json version is not a version: ${config.version}`);
  for (const key of ["install", "test"]) {
    if (config[key] != null && typeof config[key] !== "string") throw new Error(`ci.json ${key} must be a command string`);
  }
  return { runtime: config.runtime, version: String(config.version), install: config.install ?? "", test: config.test ?? "" };
}

export function changedProjects(paths) {
  return [...new Set(paths.map((path) => path.match(/^projects\/([a-z0-9][a-z0-9-]*)\//)?.[1]).filter(Boolean))].sort();
}

function plan(base) {
  const diff = spawnSync("git", ["diff", "--name-only", `${base}...HEAD`, "--", "projects/"], { cwd: root, encoding: "utf8" });
  const projects = changedProjects(String(diff.stdout ?? "").split("\n")).filter((id) => existsSync(join(root, "projects", id)));
  const first = projects[0] ? readCiConfig(join(root, "projects", projects[0])) : { runtime: "node", version: "24" };
  console.log(`projects=${JSON.stringify(projects)}`);
  console.log(`runtime=${first.runtime}`);
  console.log(`version=${first.version}`);
}

// Phase 6 system tests (tests/system/) are an ISO Workflows deliverable, so
// the project's check runs them whatever the project's own test command
// covers (F-016: a project's test loader skipped them).
export function systemTestFiles(projectDir) {
  const root = join(projectDir, "tests", "system");
  if (!existsSync(root)) return [];
  const found = [];
  const walk = (dir, prefix) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(join(dir, entry.name), `${prefix}${entry.name}/`);
      else if (/\.test\.[cm]?js$/.test(entry.name)) found.push(`tests/system/${prefix}${entry.name}`);
    }
  };
  walk(root, "");
  return found.sort();
}

function run(list) {
  let failed = false;
  for (const id of JSON.parse(list || "[]")) {
    const source = join(root, "projects", id);
    const config = readCiConfig(source);
    if (!config.test && systemTestFiles(source).length === 0) {
      console.log(`# ${id}: no tests yet`);
      continue;
    }
    const workspace = mkdtempSync(join(tmpdir(), `project-${id}-`));
    cpSync(source, workspace, { recursive: true });
    const system = config.runtime === "node" ? systemTestFiles(source) : [];
    const steps = [["install", config.install], ["test", config.test]];
    if (system.length) steps.push(["system tests", `node --test ${system.map((file) => `'${file}'`).join(" ")}`]);
    for (const [step, command] of steps) {
      if (!command) continue;
      console.log(`# ${id} ${step}: ${command}`);
      const result = spawnSync("bash", ["-c", command], { cwd: workspace, stdio: "inherit" });
      if (result.status !== 0) {
        failed = true;
        break;
      }
    }
    rmSync(workspace, { recursive: true, force: true });
  }
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [command, value] = process.argv.slice(2);
  if (command === "plan") plan(value);
  else if (command === "run") run(value);
  else {
    console.error("usage: project-ci.mjs plan <base> | run <projects-json>");
    process.exit(2);
  }
}
