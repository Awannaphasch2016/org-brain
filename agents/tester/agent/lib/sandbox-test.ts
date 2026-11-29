import { assertTestCommand } from "../../../../lib/implementation.mjs";

type Sandbox = {
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  run: (input: { command: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
};

export async function readOptional(sandbox: Sandbox, path: string) {
  try {
    return (await sandbox.readTextFile({ path })) ?? "";
  } catch {
    return "";
  }
}

export async function runAllTests(sandbox: Sandbox, projectId: string) {
  const command = assertTestCommand(`node --test projects/${projectId}/tests`);
  const result = await sandbox.run({ command });
  return { ok: result.exitCode === 0, command, exitCode: result.exitCode, stdout: result.stdout.slice(-20000), stderr: result.stderr.slice(-8000) };
}

export async function systemTests(sandbox: Sandbox, projectId: string) {
  const listed = await sandbox.run({ command: `find projects/${projectId}/tests/system -type f -size -200k 2>/dev/null | sort | head -n 200; true` });
  const files = [];
  for (const path of listed.stdout.split("\n").map((entry) => entry.trim()).filter(Boolean)) {
    files.push({ path, content: await readOptional(sandbox, path) });
  }
  return files;
}
