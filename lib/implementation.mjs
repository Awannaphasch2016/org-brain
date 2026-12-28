import { spawnSync } from "node:child_process";
import { AGENT_INSTALL_COMMAND } from "./run-config.mjs";

const ALLOWED_TEST = /^(?:node --test(?: [\w./-]+)?|pnpm test|npm test)$/;
const REFUSED = /curl|wget|deploy|git\s+push|vercel|rm\s|sudo|ssh/i;

// Every allowed form is a fixed command or "node --test" with one path of
// word characters, dots, slashes and hyphens, so no shell command fits in it.
// A word such as "deploy" or "vercel" in a test file's name is not refused.
export function assertTestCommand(command) {
  if (typeof command !== "string" || !ALLOWED_TEST.test(command)) {
    throw new Error(`test command is not allowlisted: ${JSON.stringify(String(command ?? "").slice(0, 200))}`);
  }
  return command;
}

// What an agent may install (CD-028): the project's install, or named
// packages from the registry, never a URL, git, or local path. The tools run
// it with only the project's registries open (withPackageNetwork).
export function isInstallCommand(command) {
  return /^(?:pnpm (?:install|add)|npm (?:ci|install))\b/.test(String(command ?? ""));
}

export function assertInstallCommand(command) {
  if (typeof command !== "string" || !AGENT_INSTALL_COMMAND.test(command) || REFUSED.test(command)) {
    throw new Error('install command is not allowlisted: use "npm ci", "npm install", "pnpm install" (optionally --frozen-lockfile or --offline), or "npm install <package>" / "pnpm add <package>" with registry package names');
  }
  return command;
}

export function runLocalTests(cwd, command = "node --test") {
  assertTestCommand(command);
  const result = spawnSync(command, { cwd, shell: true, encoding: "utf8" });
  return {
    ok: result.status === 0,
    exitCode: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

// What a build may commit besides src/ and tests/: its report, and the
// project's own CI declaration, package manifest and lockfile, and Vercel
// settings, which belong to the project (owner's decisions, 2026-11-30 and
// 2026-12-02).
const COMMITTABLE_FILES = new Set(["docs/implementation-report.md", "ci.json", "package.json", "pnpm-lock.yaml", "package-lock.json", "vercel.json"]);

export function planImplementationPullRequest({ fixture, testsOk, projectId, files }) {
  if (fixture) {
    return { ok: false, error: "Refusing to open a project pull request from a fixture." };
  }
  if (!testsOk) {
    return { ok: false, error: "Refusing to open a pull request while tests are failing." };
  }
  const paths = [];
  for (const file of files) {
    const path = String(file.path).replace(/\\/g, "/");
    if (path.includes("fixtures/") || /(?:^|\/)docs\/tor\.md$/.test(path)) {
      return { ok: false, error: "Refusing to commit a fixture or the frozen TOR." };
    }
    const prefix = `projects/${projectId}/`;
    // A ".." segment would leave the project's folder behind the prefix.
    if (!path.startsWith(prefix) || path.split("/").includes("..")) return { ok: false, error: `Refusing to commit ${path}` };
    const rest = path.slice(prefix.length);
    if (!/^(?:src|tests)\/[^/].+/.test(rest) && !COMMITTABLE_FILES.has(rest)) {
      return { ok: false, error: `Refusing to commit ${path}` };
    }
    paths.push(path);
  }
  return { ok: true, paths };
}
