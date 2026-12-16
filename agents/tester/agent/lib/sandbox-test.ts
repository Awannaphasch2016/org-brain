import { assertInstallCommand, assertTestCommand } from "../../../../lib/implementation.mjs";
import { buildRunCommands, sandboxCommand, withPackageNetwork } from "../../../../lib/run-config.mjs";

type Sandbox = {
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  run: (input: { command: string; workingDirectory?: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
  setNetworkPolicy?: (policy: unknown) => PromiseLike<void>;
};

export async function readOptional(sandbox: Sandbox, path: string) {
  try {
    return (await sandbox.readTextFile({ path })) ?? "";
  } catch {
    return "";
  }
}

// The project's own commands from ci.json: its install, with only the stack's
// registries open for that command (CD-028), then its test command. The first
// build has no lockfile yet: the install then creates it, and the build
// commits it, so the project check installs exactly what was tested here.
export async function runAllTests(sandbox: Sandbox, projectId: string) {
  const cwd = `projects/${projectId}`;
  const hasLockfile = Boolean((await readOptional(sandbox, `${cwd}/package-lock.json`)) || (await readOptional(sandbox, `${cwd}/pnpm-lock.yaml`)));
  const commands = buildRunCommands(await readOptional(sandbox, `${cwd}/ci.json`), { hasLockfile });
  if (!commands.ok) return { ok: false, command: "", exitCode: 1, stdout: "", stderr: commands.error };
  if (commands.install) {
    const install = await withPackageNetwork(sandbox, commands.network, () => sandbox.run({ command: sandboxCommand(assertInstallCommand(commands.install)), workingDirectory: cwd }));
    if (install.exitCode !== 0) {
      return { ok: false, command: commands.install, exitCode: install.exitCode, stdout: install.stdout.slice(-20000), stderr: install.stderr.slice(-8000) };
    }
  }
  const command = assertTestCommand(commands.test);
  const result = await sandbox.run({ command: sandboxCommand(command), workingDirectory: cwd });
  return { ok: result.exitCode === 0, command, exitCode: result.exitCode, stdout: result.stdout.slice(-20000), stderr: result.stderr.slice(-8000) };
}

// Each system test file runs on its own, so a project's test loader cannot
// leave it out (F-016). A file whose path the allowlist refuses is recorded as
// a failed run with the reason, so one file name cannot stop the test pull
// request from opening.
export async function runSystemTests(sandbox: Sandbox, files: readonly { path: string }[]) {
  const runs = [];
  for (const file of files) {
    let command: string;
    try {
      command = assertTestCommand(`node --test ${file.path}`);
    } catch (error) {
      runs.push({ file: file.path, ok: false, output: `not run: ${error instanceof Error ? error.message : String(error)}. Rename the file to letters, digits, dots, hyphens and underscores.` });
      continue;
    }
    const result = await sandbox.run({ command });
    runs.push({ file: file.path, ok: result.exitCode === 0, output: `${result.stdout}\n${result.stderr}`.slice(-8000) });
  }
  return runs;
}

export async function systemTests(sandbox: Sandbox, projectId: string) {
  // System tests, and the browser scenarios the project check runs (tests/e2e).
  const listed = await sandbox.run({ command: `find projects/${projectId}/tests/system projects/${projectId}/tests/e2e -type f -size -200k 2>/dev/null | sort | head -n 200; true` });
  const files = [];
  for (const path of listed.stdout.split("\n").map((entry) => entry.trim()).filter(Boolean)) {
    files.push({ path, content: await readOptional(sandbox, path) });
  }
  return files;
}
