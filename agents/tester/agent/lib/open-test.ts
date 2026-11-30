import { openTestPullRequest } from "../../../../lib/testing.mjs";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readOptional, runAllTests, runSystemTests, systemTests } from "./sandbox-test.js";

type Context = Parameters<typeof githubClientFromContext>[0] & { getSandbox: () => Promise<any> };

// Runs the tests in the sandbox and opens the test pull request. Shared by
// create_test_pull_request and open_verified_test_pull_request.
export async function openTestFromSandbox(ctx: Context, { projectId, title, supersededPullNumber }: { projectId: string; title?: string; supersededPullNumber?: number }) {
  const sandbox = await ctx.getSandbox();
  const docs = `projects/${projectId}/docs`;
  const run = await runAllTests(sandbox, projectId);
  const files = await systemTests(sandbox, projectId);
  const systemRuns = await runSystemTests(sandbox, files.filter((file) => /\.test\.[cm]?js$/.test(file.path)));
  const client = await githubClientFromContext(ctx);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const ciJson = await readOptional(sandbox, `projects/${projectId}/ci.json`);
  let expectsVerification = false;
  try {
    expectsVerification = Boolean(JSON.parse(ciJson || "{}").start) && files.some((file) => /\/tests\/e2e\/[^/]+\.scenario\.mjs$/.test(file.path));
  } catch {
    expectsVerification = false;
  }
  const opened = await openTestPullRequest(client, {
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
  return { opened, expectsVerification };
}
