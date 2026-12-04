import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { parseIssues } from "../../../../lib/issues-validate.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { listRequirementIds } from "../../../../lib/srs-validate.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with its approved build, checked against the recorded hash: product code, unit tests, SRS, and feature issues. Returns the requirements every test case set must cover and the test command.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedDocument(client, {
      projectId,
      block: "implementation",
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: factoryConfig.allowedUserIds,
    });
    if (loaded.denied || loaded.stop) return { stop: true, reason: loaded.reason };
    const sandbox = await ctx.getSandbox();
    const conflict = await writeLoadedFiles(sandbox, loaded.files ?? {});
    const docs = `projects/${projectId}/docs`;
    return {
      stop: false,
      conflict,
      requirements: listRequirementIds(loaded.files?.[`${docs}/srs.md`] ?? ""),
      issues: parseIssues(loaded.files?.[`${docs}/feature-issues.md`] ?? "").map((issue) => ({ id: issue.id, title: issue.title, requirements: issue.requirements, acceptance: issue.acceptance })),
      testCommand: "node --test",
      testProjectId: projectId,
      systemTestDir: `projects/${projectId}/tests/system/`,
    };
  },
});
