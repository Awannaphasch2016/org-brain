import { defineTool } from "eve/tools";
import { z } from "zod";
import { assertTestCommand } from "../../../../lib/implementation.mjs";

// Node's runner treats "node --test <folder>" as one module (<folder>/index.js),
// so a folder argument can silently skip test files (F-016). Tests run as
// plain "node --test" from inside the project folder, where Node finds every
// *.test.* file, including tests/system/.
export default defineTool({
  description:
    "Run an allowlisted node test command inside the session sandbox, from inside projects/<projectId> when projectId is given. " +
    "Use \"node --test\" with no path to run every test file of the project. Refuses deploy, push, and network commands.",
  inputSchema: z.object({
    command: z.string().default("node --test"),
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/).optional(),
  }),
  async execute({ command, projectId }, ctx) {
    const allowed = assertTestCommand(command);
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
