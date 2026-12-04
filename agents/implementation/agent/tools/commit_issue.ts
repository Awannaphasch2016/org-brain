import { defineTool } from "eve/tools";
import { z } from "zod";
import { commitBuiltIssue, parsePlan } from "../../../../lib/build.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { buildFiles, readPlan, runProjectTests } from "../lib/sandbox-build.js";

export default defineTool({
  description:
    "Run the project's tests and, when they pass, commit the current src/, tests/, and implementation report as one commit for this feature issue on the build branch. " +
    "Refuses an issue whose dependencies are not built yet, an issue built before, failing tests, and any other path. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    branch: z.string().min(1),
    issueId: z.string().regex(/^ISS-\d{3}$/),
  }),
  async execute({ projectId, branch, issueId }, ctx) {
    const sandbox = await ctx.getSandbox();
    const text = await readPlan(sandbox, projectId);
    const plan = parsePlan(text.issues, text.architecture, text.srs);
    if (!plan.ok) throw new Error(`the approved plan does not validate: ${plan.errors.join("; ")}`);
    const tests = await runProjectTests(sandbox, projectId);
    if (!tests.ok) return { committed: false, tests };
    const client = await githubClientFromContext(ctx, projectId);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const committed = await commitBuiltIssue(client, {
      projectId,
      baseBranch: repository.default_branch,
      branch,
      plan,
      issueId,
      testsOk: tests.ok,
      files: await buildFiles(sandbox, projectId),
    });
    return { committed: true, ...committed, tests: { ok: true, command: tests.command } };
  },
});
