// The per-project check (.github/workflows/project-ci.yml).
//   plan <base>      prints, for GitHub outputs, the changed projects and the
//                    runtime and version from the first one's ci.json
//   run <projects>   runs each project's install and test commands from a
//                    copy of its folder outside this repository
//
// projects/<id>/ci.json: { "runtime": "node" | "python", "version": "24",
//   "install": "<command or empty>", "test": "<command>" }. Without it, a
// project with a tests/ folder runs "node --test tests" on Node 24.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const RUNTIMES = new Set(["node", "python"]);

export function readCiConfig(projectDir) {
  const path = join(projectDir, "ci.json");
  const fallback = { runtime: "node", version: "24", install: "", test: existsSync(join(projectDir, "tests")) ? "node --test tests" : "" };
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

function run(list) {
  let failed = false;
  for (const id of JSON.parse(list || "[]")) {
    const source = join(root, "projects", id);
    const config = readCiConfig(source);
    if (!config.test) {
      console.log(`# ${id}: no tests yet`);
      continue;
    }
    const workspace = mkdtempSync(join(tmpdir(), `project-${id}-`));
    cpSync(source, workspace, { recursive: true });
    for (const [step, command] of [["install", config.install], ["test", config.test]]) {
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
