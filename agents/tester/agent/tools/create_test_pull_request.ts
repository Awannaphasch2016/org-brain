import { defineTool } from "eve/tools";
import { z } from "zod";
import { openTestPullRequest } from "../../../../lib/testing.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readOptional, runAllTests, runSystemTests, systemTests } from "../lib/sandbox-test.js";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";

export default defineTool({
  description:
    "Run the project's tests and every system test file on its own, write docs/test-report.md from those runs, check the test cases and defects, and open a test/<id>/<stamp> pull request with its gate card. " +
    "Refuses while a requirement has no test case, a test case's system test did not run or failed, the tests fail, or a Critical defect is open. " +
    "A revision opens the new pull request first, then closes the superseded one. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute({ projectId, title, supersededPullNumber }, ctx) {
    const sandbox = await ctx.getSandbox();
    const docs = `projects/${projectId}/docs`;
    const run = await runAllTests(sandbox, projectId);
    const files = await systemTests(sandbox, projectId);
    const systemRuns = await runSystemTests(sandbox, files.filter((file) => /\.test\.[cm]?js$/.test(file.path)));
    const client = await githubClientFromContext(ctx);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return openTestPullRequest(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      baseBranch: repository.default_branch,
      stamp,
      title,
      supersededPullNumber,
      testCases: await readOptional(sandbox, `${docs}/test-cases.md`),
      defects: await readOptional(sandbox, `${docs}/defects.md`),
      systemTests: files,
      systemRuns,
      srs: await readOptional(sandbox, `${docs}/srs.md`),
      issues: await readOptional(sandbox, `${docs}/feature-issues.md`),
      run,
    });
  },
});
