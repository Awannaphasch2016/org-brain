// Shared by the Phase 5 tools: read the approved plan from the sandbox, run
// the project's tests there, and collect the files a commit may contain.
import { assertInstallCommand, assertTestCommand } from "../../../../lib/implementation.mjs";
import { buildRunCommands } from "../../../../lib/run-config.mjs";

type Sandbox = {
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  run: (input: { command: string; workingDirectory?: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
};

export async function readOptional(sandbox: Sandbox, path: string) {
  try {
    return (await sandbox.readTextFile({ path })) ?? "";
  } catch {
    return "";
  }
}

// Every test file of the project, run from inside its folder (F-016). A
// project whose ci.json names another test command runs that one instead
// (runProjectTests).
export function projectTestCommand(_projectId: string) {
  return assertTestCommand("node --test");
}

// The project's own commands from ci.json: a frozen-lockfile install (the
// sandbox reaches the npm registry only, OD-8), then its test command.
export async function runProjectTests(sandbox: Sandbox, projectId: string) {
  const cwd = `projects/${projectId}`;
  const commands = buildRunCommands(await readOptional(sandbox, `${cwd}/ci.json`));
  if (!commands.ok) return { ok: false, command: "", exitCode: 1, stdout: "", stderr: commands.error };
  if (commands.install) {
    const install = await sandbox.run({ command: assertInstallCommand(commands.install), workingDirectory: cwd });
    if (install.exitCode !== 0) {
      return { ok: false, command: commands.install, exitCode: install.exitCode, stdout: install.stdout.slice(-4000), stderr: install.stderr.slice(-4000) };
    }
  }
  const command = assertTestCommand(commands.test);
  const result = await sandbox.run({ command, workingDirectory: cwd });
  return { ok: result.exitCode === 0, command, exitCode: result.exitCode, stdout: result.stdout.slice(-4000), stderr: result.stderr.slice(-4000) };
}

// Files under src/ and tests/, plus the implementation report: the only paths
// a build commit may hold (lib/implementation.mjs checks them again).
export async function buildFiles(sandbox: Sandbox, projectId: string) {
  const root = `projects/${projectId}`;
  const listed = await sandbox.run({
    command: `find ${root}/src ${root}/tests -type f -size -200k 2>/dev/null | sort | head -n 300; true`,
  });
  const paths = listed.stdout.split("\n").map((line) => line.trim()).filter(Boolean);
  const files = [];
  for (const path of paths) files.push({ path, content: await readOptional(sandbox, path) });
  for (const extra of ["docs/implementation-report.md", "ci.json", "package.json", "pnpm-lock.yaml", "package-lock.json"]) {
    const content = await readOptional(sandbox, `${root}/${extra}`);
    if (content) files.push({ path: `${root}/${extra}`, content });
  }
  return files;
}

export async function readPlan(sandbox: Sandbox, projectId: string) {
  const root = `projects/${projectId}/docs`;
  return {
    issues: await readOptional(sandbox, `${root}/feature-issues.md`),
    architecture: await readOptional(sandbox, `${root}/architecture.md`),
    srs: await readOptional(sandbox, `${root}/srs.md`),
  };
}
