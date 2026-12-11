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
