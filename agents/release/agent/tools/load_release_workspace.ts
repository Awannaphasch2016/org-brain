import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { checkBaselines, NOTES_FILE } from "../../../../lib/release.mjs";
import { parseUatResults } from "../../../../lib/uat.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with its approved UAT baseline, checked against the recorded hash. " +
    "Returns the approved baselines and whether each still matches, the UAT results that are not fully met (each must be a known limitation), the project's CI config, and the test command.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedDocument(client, {
      projectId,
      block: "uat",
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: factoryConfig.allowedUserIds,
    });
    if (loaded.denied || loaded.stop) return { stop: true, reason: loaded.reason };
    const sandbox = await ctx.getSandbox();
    const files = loaded.files ?? {};
    const conflict = await writeLoadedFiles(sandbox, files);
    const docs = `projects/${projectId}/docs`;
    return {
      stop: false,
      conflict,
      baselines: checkBaselines(loaded.project, files, projectId),
      notFullyMet: parseUatResults(files[`${docs}/uat-report.md`] ?? "").filter((row) => row.result !== "met"),
      ciConfig: files[`projects/${projectId}/ci.json`] ?? null,
      notesPath: `projects/${projectId}/${NOTES_FILE}`,
      testCommand: "node --test",
      testProjectId: projectId,
    };
  },
});
