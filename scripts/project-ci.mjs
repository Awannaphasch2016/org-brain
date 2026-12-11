// The per-project check (.github/workflows/project-ci.yml).
//   plan <base>      prints, for GitHub outputs, the changed projects, the
//                    runtime and version from the first one's ci.json, and
//                    the pnpm their commands need (package_manager)
//   plan-for <id>    the same for one named project
//   run <projects>   runs each project's install and test commands from a
//                    copy of its folder outside this repository
//
// projects/<id>/ci.json: { "runtime": "node" | "python", "version": "24",
//   "install": "<command or empty>", "test": "<command>" }. Without it, a
// project with a tests/ folder runs "node --test" (every *.test.* file) on
// Node 24. "node --test tests" would load tests/index.js as one module (F-016).
//
// Optional, for verification (scripts/project-verify.mjs): "build" and
// "start" commands, a "reset" command that sets up an empty database again
// (the build command is used when there is none), the "port" the started app
// listens on, "services" (["postgres"]), non-secret "env" values, and the
// "browsers" to verify in.
//
// "services": ["postgres"] also gives the project's install, test and system
// test commands the check's own empty Postgres (scripts/project-postgres.mjs),
// with DATABASE_URL and DATABASE_URL_UNPOOLED set, so tests written against a
// real database run here. Live 2026-12-11: lunch-poll-runner-1's store tests
// skipped themselves in every check ("DATABASE_URL is not set") while the card
// said all its project tests passed.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { removeWork, startPostgres } from "./project-postgres.mjs";

const root = new URL("..", import.meta.url).pathname;
const RUNTIMES = new Set(["node", "python"]);
const SERVICES = new Set(["postgres"]);
const BROWSERS = new Set(["chromium", "firefox", "webkit"]);

export function readCiConfig(projectDir) {
  const path = join(projectDir, "ci.json");
  const fallback = { runtime: "node", version: "24", install: "", test: existsSync(join(projectDir, "tests")) ? "node --test" : "", build: "", start: "", reset: "", port: 3000, services: [], browsers: ["chromium"], env: {} };
  if (!existsSync(path)) return fallback;
  const config = JSON.parse(readFileSync(path, "utf8"));
  if (!RUNTIMES.has(config.runtime)) throw new Error(`ci.json runtime must be node or python: ${config.runtime}`);
  if (!/^[0-9][0-9.x]*$/.test(String(config.version ?? ""))) throw new Error(`ci.json version is not a version: ${config.version}`);
  for (const key of ["install", "test"]) {
    if (config[key] != null && typeof config[key] !== "string") throw new Error(`ci.json ${key} must be a command string`);
  }
  for (const key of ["build", "start", "reset"]) {
    if (config[key] != null && typeof config[key] !== "string") throw new Error(`ci.json ${key} must be a command string`);
  }
  const port = config.port == null ? 3000 : Number(config.port);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error(`ci.json port must be a number from 1024 to 65535: ${config.port}`);
  const services = Array.isArray(config.services) ? config.services.map(String) : [];
  for (const service of services) if (!SERVICES.has(service)) throw new Error(`ci.json service is not one the check provides: ${service}`);
  const browsers = Array.isArray(config.browsers) && config.browsers.length ? config.browsers.map(String) : ["chromium"];
  for (const browser of browsers) if (!BROWSERS.has(browser)) throw new Error(`ci.json browser must be chromium, firefox or webkit: ${browser}`);
  const env = config.env && typeof config.env === "object" && !Array.isArray(config.env) ? Object.fromEntries(Object.entries(config.env).map(([key, value]) => [key, String(value)])) : {};
  for (const key of Object.keys(env)) if (!/^[A-Z][A-Z0-9_]*$/.test(key)) throw new Error(`ci.json env name is not valid: ${key}`);
  return { runtime: config.runtime, version: String(config.version), install: config.install ?? "", test: config.test ?? "", build: config.build ?? "", start: config.start ?? "", reset: config.reset ?? "", port, services, browsers, env };
}

// The pnpm a project's commands run, for the workflow to install after Node:
// setup-node brings only npm, so a "pnpm install --frozen-lockfile" project
// failed its check with "pnpm: command not found" (issue #435). The version
// is the one the project's package.json names ("packageManager", without its
// hash), else the platform's own. Empty for a project that runs no pnpm.
const PNPM_COMMAND = /(?:^|[\s;&|(])pnpm(?:\s|$)/;
const PNPM_DECLARED = /^pnpm@(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)(?:\+[0-9A-Za-z.]+)?$/;

export function packageManagerFor(projectDir, config = readCiConfig(projectDir)) {
  const commands = [config.install, config.test, config.build, config.start, config.reset];
  if (!commands.some((command) => PNPM_COMMAND.test(String(command ?? "")))) return "";
  return `pnpm@${declaredPnpm(join(projectDir, "package.json")) ?? declaredPnpm(join(root, "package.json"))}`;
}

function declaredPnpm(packageJsonPath) {
  try {
    return String(JSON.parse(readFileSync(packageJsonPath, "utf8"))?.packageManager ?? "").match(PNPM_DECLARED)?.[1] ?? null;
  } catch {
    return null;
  }
}

export function changedProjects(paths) {
  return [...new Set(paths.map((path) => path.match(/^projects\/([a-z0-9][a-z0-9-]*)\//)?.[1]).filter(Boolean))].sort();
}

function plan(base) {
  const diff = spawnSync("git", ["diff", "--name-only", `${base}...HEAD`, "--", "projects/"], { cwd: root, encoding: "utf8" });
  planFor(changedProjects(String(diff.stdout ?? "").split("\n")).filter((id) => existsSync(join(root, "projects", id))));
}

// CD-036: a project in its own repository is checked whole, whatever the
// commit changed (.github/workflows/project-repo-ci.yml).
function planOne(id) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(String(id ?? "")) || !existsSync(join(root, "projects", id))) {
    console.error(`project not found: ${id}`);
    process.exit(2);
  }
  planFor([id]);
}

function planFor(projects) {
  for (const line of planLines(projects)) console.log(line);
}

// The GitHub outputs of a plan, one "name=value" line each.
export function planLines(projects, projectsRoot = join(root, "projects")) {
  const config = (id) => readCiConfig(join(projectsRoot, id));
  const first = projects[0] ? config(projects[0]) : { runtime: "node", version: "24" };
  const lines = [
    `projects=${JSON.stringify(projects)}`,
    `runtime=${first.runtime}`,
    `version=${first.version}`,
    `package_manager=${projects.map((id) => packageManagerFor(join(projectsRoot, id))).find(Boolean) ?? ""}`,
  ];
  // Verification (scripts/project-verify.mjs) runs when a changed project has
  // a start command and scenarios; these are the browsers to install for it.
  const verified = projects.filter((id) => config(id).start && existsSync(join(projectsRoot, id, "tests", "e2e")));
  const browsers = [...new Set(verified.flatMap((id) => config(id).browsers))];
  lines.push(`verify=${verified.length > 0}`, `verified=${JSON.stringify(verified)}`, `browsers=${browsers.join(" ")}`);
  lines.push(`postgres=${verified.some((id) => config(id).services.includes("postgres"))}`);
  // The project job installs PostgreSQL when a project it tests declares one.
  lines.push(`project_postgres=${projects.some((id) => config(id).services.includes("postgres"))}`);
  return lines;
}

// Phase 6 system tests (tests/system/) are an karant.ai deliverable, so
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

// Runs each project's install, test and system test commands from a copy of
// its folder outside this repository. Returns true when one failed.
export function runProjects(ids, { projectsRoot = join(root, "projects"), startDatabase = startPostgres, log = console.log } = {}) {
  let failed = false;
  for (const id of ids) {
    const source = join(projectsRoot, id);
    const config = readCiConfig(source);
    if (!config.test && systemTestFiles(source).length === 0) {
      log(`# ${id}: no tests yet`);
      continue;
    }
    const workspace = mkdtempSync(join(tmpdir(), `project-${id}-`));
    // The database lives outside the project's copy: its folder belongs to
    // the postgres user, and a test runner that walks the project would trip
    // over it.
    const databaseDir = config.services.includes("postgres") ? mkdtempSync(join(tmpdir(), `project-db-${id}-`)) : null;
    let database = null;
    try {
      cpSync(source, workspace, { recursive: true });
      if (databaseDir) {
        try {
          database = startDatabase(databaseDir);
        } catch (error) {
          // The project needs a database and did not get one: a failure of
          // the check, never a pass with its database tests skipped.
          log(`# ${id}: the check could not start the Postgres that ci.json declares: ${String(error?.message ?? error).split("\n")[0]}`);
          failed = true;
          continue;
        }
        log(`# ${id}: the check's Postgres is running; DATABASE_URL and DATABASE_URL_UNPOOLED point at an empty database`);
      }
      const env = { ...process.env, ...(database?.env ?? {}) };
      const system = config.runtime === "node" ? systemTestFiles(source) : [];
      const steps = [["install", config.install], ["test", config.test]];
      if (system.length) steps.push(["system tests", `node --test ${system.map((file) => `'${file}'`).join(" ")}`]);
      for (const [step, command] of steps) {
        if (!command) continue;
        log(`# ${id} ${step}: ${command}`);
        const result = spawnSync("bash", ["-c", command], { cwd: workspace, env, stdio: "inherit" });
        if (result.status !== 0) {
          failed = true;
          break;
        }
      }
    } finally {
      database?.stop();
      if (databaseDir) removeWork(databaseDir);
      rmSync(workspace, { recursive: true, force: true });
    }
  }
  return failed;
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [command, value] = process.argv.slice(2);
  if (command === "plan") plan(value);
  else if (command === "plan-for") planOne(value);
  else if (command === "run") process.exit(runProjects(JSON.parse(value || "[]")) ? 1 : 0);
  else {
    console.error("usage: project-ci.mjs plan <base> | plan-for <id> | run <projects-json>");
    process.exit(2);
  }
}
