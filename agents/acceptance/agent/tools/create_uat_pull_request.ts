import { defineTool } from "eve/tools";
import { z } from "zod";
import { openUatPullRequest } from "../../../../lib/uat.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readOptional, runAllTests } from "../lib/sandbox-test.js";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";

export default defineTool({
  description:
    "Run the approved tests once more, add that run to docs/uat-report.md, check the report, and open a uat/<id>/<stamp> pull request with its gate card. " +
    "Refuses while an in-scope TOR item or SRS acceptance criterion has no result, a result cites an unknown test case, a partly met or not met result has no note, the tests fail, or a Critical defect is open. " +
    "A revision adds a commit to the step's open pull request, so it stays the same pull request; the workflow chooses the branch and the pull request (CD-029). Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
  }),
  async execute({ projectId, title }, ctx) {
    const sandbox = await ctx.getSandbox();
    const docs = `projects/${projectId}/docs`;
    const run = await runAllTests(sandbox, projectId);
    const client = await githubClientFromContext(ctx, projectId);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return openUatPullRequest(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      baseBranch: repository.default_branch,
      stamp,
      title,
      report: await readOptional(sandbox, `${docs}/uat-report.md`),
      feedback: await readOptional(sandbox, `${docs}/uat-feedback.md`),
      tor: await readOptional(sandbox, `${docs}/tor.md`),
      srs: await readOptional(sandbox, `${docs}/srs.md`),
      testCases: await readOptional(sandbox, `${docs}/test-cases.md`),
      defects: await readOptional(sandbox, `${docs}/defects.md`),
      run,
    });
  },
});
