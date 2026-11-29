import { assertTestCommand } from "../../../../lib/implementation.mjs";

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

export async function runAllTests(sandbox: Sandbox, projectId: string) {
  const command = assertTestCommand("node --test");
  const result = await sandbox.run({ command, workingDirectory: `projects/${projectId}` });
  return { ok: result.exitCode === 0, command, exitCode: result.exitCode, stdout: result.stdout.slice(-20000), stderr: result.stderr.slice(-8000) };
}
