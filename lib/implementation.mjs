import { spawnSync } from "node:child_process";

const ALLOWED_TEST = /^(?:node --test(?: [\w./-]+)?|pnpm test|npm test)$/;
const ALLOWED_INSTALL = /^(?:pnpm install --frozen-lockfile|npm ci)$/;
const REFUSED = /curl|wget|deploy|git\s+push|vercel|rm\s|sudo|ssh/i;

export function assertTestCommand(command) {
  if (typeof command !== "string" || !ALLOWED_TEST.test(command)) {
    throw new Error("test command is not allowlisted");
  }
  if (REFUSED.test(command)) {
    throw new Error("test command is not allowlisted");
  }
  return command;
}

// The build installs a project's packages only from its lockfile; the
// sandbox reaches the npm registry and nothing else (OD-8).
export function assertInstallCommand(command) {
  if (typeof command !== "string" || !ALLOWED_INSTALL.test(command) || REFUSED.test(command)) {
    throw new Error('install command is not allowlisted: use "pnpm install --frozen-lockfile" or "npm ci"');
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
    if (!path.startsWith(prefix)) return { ok: false, error: `Refusing to commit ${path}` };
    const rest = path.slice(prefix.length);
    // The project's own CI declaration and package manifest belong to the
    // project (owner's decision, 2026-11-30).
    if (!/^(?:src|tests)\/[^/].+/.test(rest) && !["docs/implementation-report.md", "ci.json", "package.json", "pnpm-lock.yaml", "package-lock.json"].includes(rest)) {
      return { ok: false, error: `Refusing to commit ${path}` };
    }
    paths.push(path);
  }
  return { ok: true, paths };
}
