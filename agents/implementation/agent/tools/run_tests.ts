import { defineTool } from "eve/tools";
import { z } from "zod";
import { assertInstallCommand, assertTestCommand } from "../../../../lib/implementation.mjs";

// Node's runner treats "node --test <folder>" as one module (<folder>/index.js),
// so a folder argument can silently skip test files (F-016). Tests run as
// plain "node --test" from inside the project folder, where Node finds every
// *.test.* file, including tests/system/.
export default defineTool({
  description:
    "Run an allowlisted test or install command inside the session sandbox, from inside projects/<projectId> when projectId is given. " +
    "Tests: \"node --test\" (no path runs every test file), \"pnpm test\", or \"npm test\", as the project's ci.json says. " +
    "Install: \"pnpm install --frozen-lockfile\" or \"npm ci\"; the sandbox reaches the npm registry only. Refuses deploy, push, and other network commands.",
  inputSchema: z.object({
    command: z.string().default("node --test"),
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/).optional(),
  }),
  async execute({ command, projectId }, ctx) {
    const allowed = /^(?:pnpm install|npm ci)\b/.test(command) ? assertInstallCommand(command) : assertTestCommand(command);
    const sandbox = await ctx.getSandbox();
    const result = await sandbox.run({ command: allowed, ...(projectId ? { workingDirectory: `projects/${projectId}` } : {}) });
    return {
      ok: result.exitCode === 0,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
    };
  },
});
