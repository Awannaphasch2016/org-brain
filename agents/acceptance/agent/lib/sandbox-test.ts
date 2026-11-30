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

// The project's own commands from ci.json: a frozen-lockfile install (the
// sandbox reaches the npm registry only, OD-8), then its test command.
export async function runAllTests(sandbox: Sandbox, projectId: string) {
  const cwd = `projects/${projectId}`;
  const commands = buildRunCommands(await readOptional(sandbox, `${cwd}/ci.json`));
  if (!commands.ok) return { ok: false, command: "", exitCode: 1, stdout: "", stderr: commands.error };
  if (commands.install) {
    const install = await sandbox.run({ command: assertInstallCommand(commands.install), workingDirectory: cwd });
    if (install.exitCode !== 0) {
      return { ok: false, command: commands.install, exitCode: install.exitCode, stdout: install.stdout.slice(-20000), stderr: install.stderr.slice(-8000) };
    }
  }
  const command = assertTestCommand(commands.test);
  const result = await sandbox.run({ command, workingDirectory: cwd });
  return { ok: result.exitCode === 0, command, exitCode: result.exitCode, stdout: result.stdout.slice(-20000), stderr: result.stderr.slice(-8000) };
}
