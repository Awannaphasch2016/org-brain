import { defineTool } from "eve/tools";
import { z } from "zod";
import { openTestFromSandbox } from "../lib/open-test.js";

export default defineTool({
  description:
    "Fallback without verification: run the project's tests and every system test file on its own, write docs/test-report.md from those runs, check the test cases and defects, and open a test/<id>/<stamp> pull request with its gate card. " +
    "Use open_verified_test_pull_request instead, which also waits for the project check to build, start, and walk the product through in browsers. " +
    "Refuses while a requirement has no test case, a test case's system test did not run or failed, or the tests fail. An open critical or major defect goes on the report: approving it sends the build back to fix it. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
  }),
  async execute(input, ctx) {
    return (await openTestFromSandbox(ctx, input)).opened;
  },
});
