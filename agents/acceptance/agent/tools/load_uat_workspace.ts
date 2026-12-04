import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { parseScopeIds } from "../../../../lib/scope-ids.mjs";
import { parseTestCases } from "../../../../lib/testing.mjs";
import { acceptanceCriteria } from "../../../../lib/uat.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with its approved test baseline, checked against the recorded hash. " +
    "Returns every item the UAT report must give a result for (TOR in-scope items and SRS acceptance criteria), the out-of-scope items, and the approved test case ids.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedDocument(client, {
      projectId,
      block: "testing",
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: factoryConfig.allowedUserIds,
    });
    if (loaded.denied || loaded.stop) return { stop: true, reason: loaded.reason };
    const sandbox = await ctx.getSandbox();
    const conflict = await writeLoadedFiles(sandbox, loaded.files ?? {});
    const docs = `projects/${projectId}/docs`;
    const scope = parseScopeIds(loaded.files?.[`${docs}/tor.md`] ?? "");
    return {
      stop: false,
      conflict,
      inScope: scope.inScope,
      outOfScope: scope.outScope,
      acceptanceCriteria: acceptanceCriteria(loaded.files?.[`${docs}/srs.md`] ?? ""),
      testCases: parseTestCases(loaded.files?.[`${docs}/test-cases.md`] ?? "").map((item) => ({ id: item.id, requirements: item.requirements, test: item.test })),
      testCommand: "node --test",
      testProjectId: projectId,
    };
  },
});
