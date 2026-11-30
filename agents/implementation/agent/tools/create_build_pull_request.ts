import { defineTool } from "eve/tools";
import { z } from "zod";
import { ensureBuildIssues, openBuildPullRequest, parsePlan } from "../../../../lib/build.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readPlan, runProjectTests } from "../lib/sandbox-build.js";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";

export default defineTool({
  description:
    "After every feature issue is committed on the build branch, run the tests again and open one build pull request with its gate card. " +
    "If the branch already has an open build pull request, it returns a fresh gate card for that pull request's current head instead. " +
    "A revision opens the new pull request first, then closes the superseded one; `superseded.status` in the result says whether it was closed. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    branch: z.string().min(1),
    title: z.string().optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute({ projectId, branch, title, supersededPullNumber }, ctx) {
    const sandbox = await ctx.getSandbox();
    const text = await readPlan(sandbox, projectId);
    const plan = parsePlan(text.issues, text.architecture, text.srs);
    if (!plan.ok) throw new Error(`the approved plan does not validate: ${plan.errors.join("; ")}`);
    const tests = await runProjectTests(sandbox, projectId);
    if (!tests.ok) return { opened: false, tests };
    const client = await githubClientFromContext(ctx);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const issueLinks = await ensureBuildIssues(client, { projectId, issues: plan.issues });
    return openBuildPullRequest(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      baseBranch: repository.default_branch,
      branch,
      plan,
      tests: { ok: true, command: tests.command },
      title,
      supersededPullNumber,
      issueLinks,
    });
  },
});
