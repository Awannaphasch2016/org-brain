import { defineTool } from "eve/tools";
import { z } from "zod";
import { findBuildIssues, openBuildPullRequest, parsePlan } from "../../../../lib/build.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readPlan, runProjectTests } from "../lib/sandbox-build.js";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";

export default defineTool({
  description:
    "After every feature issue is committed on the build branch, run the tests again and open one build pull request with its gate card. " +
    "If the branch already has an open build pull request, it returns a fresh gate card for that pull request's current head instead. " +
    "A revision adds a commit to the step's open pull request, so it stays the same pull request; the workflow chooses the branch and the pull request (CD-029). Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    branch: z.string().min(1),
    title: z.string().optional(),
  }),
  async execute({ projectId, branch, title }, ctx) {
    const sandbox = await ctx.getSandbox();
    const text = await readPlan(sandbox, projectId);
    const plan = parsePlan(text.issues, text.architecture, text.srs);
    if (!plan.ok) throw new Error(`the approved plan does not validate: ${plan.errors.join("; ")}`);
    const tests = await runProjectTests(sandbox, projectId);
    if (!tests.ok) return { opened: false, tests };
    const client = await githubClientFromContext(ctx, projectId);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const issueLinks = (await findBuildIssues(client, { projectId, issues: plan.issues })).flatMap((link) => (link.number ? [{ id: link.id, number: link.number }] : []));
    return openBuildPullRequest(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      baseBranch: repository.default_branch,
      branch,
      plan,
      tests: { ok: true, command: tests.command },
      title,
      issueLinks,
    });
  },
});
