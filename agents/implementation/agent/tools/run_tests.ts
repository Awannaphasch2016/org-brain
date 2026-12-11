import { defineTool } from "eve/tools";
import { z } from "zod";
import { assertInstallCommand, assertTestCommand, isInstallCommand } from "../../../../lib/implementation.mjs";
import { projectInstallNetwork, sandboxCommand, withPackageNetwork } from "../../../../lib/run-config.mjs";

type Sandbox = {
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  run: (input: { command: string; workingDirectory?: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
  setNetworkPolicy?: (policy: unknown) => PromiseLike<void>;
};

// Node's runner treats "node --test <folder>" as one module (<folder>/index.js),
// so a folder argument can silently skip test files (F-016). Tests run as
// plain "node --test" from inside the project folder, where Node finds every
// *.test.* file, including tests/system/.
//
// CD-028: the sandbox has no network. An install opens only the registries of
// the project's stack (from its ci.json) for that one command, then closes.
export default defineTool({
  description:
    "Run an allowlisted test or install command inside the session sandbox, from inside projects/<projectId> when projectId is given. " +
    "Tests: \"node --test\" (no path runs every test file), \"pnpm test\", or \"npm test\", as the project's ci.json says. " +
    "Install (needs projectId): \"npm ci\", \"npm install\", \"pnpm install\" (optionally --frozen-lockfile or --offline), or \"npm install <package>\" / \"pnpm add <package>\" (add -D for a dev dependency). " +
    "Only the registries of the project's stack are reachable, and only during the install. Commit the lockfile with the issue. Refuses deploy, push, URLs, and other network commands.",
  inputSchema: z.object({
    command: z.string().default("node --test"),
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/).optional(),
  }),
  async execute({ command, projectId }, ctx) {
    const sandbox = (await ctx.getSandbox()) as unknown as Sandbox;
    const where = projectId ? { workingDirectory: `projects/${projectId}` } : {};
    let result;
    if (isInstallCommand(command)) {
      if (!projectId) throw new Error("an install runs for one project: give projectId");
      const allowed = assertInstallCommand(command);
      const ciJson = await sandbox.readTextFile({ path: `projects/${projectId}/ci.json` }).then((text) => text ?? "", () => "");
      result = await withPackageNetwork(sandbox, projectInstallNetwork(ciJson), () => sandbox.run({ command: sandboxCommand(allowed), ...where }));
    } else {
      result = await sandbox.run({ command: sandboxCommand(assertTestCommand(command)), ...where });
    }
    return {
      ok: result.exitCode === 0,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
    };
  },
});
