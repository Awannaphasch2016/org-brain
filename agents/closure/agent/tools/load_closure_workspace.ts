import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { closureInputs } from "../../../../lib/closure.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { checkBaselines } from "../../../../lib/release.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with its approved delivery baseline, checked against the recorded hash. " +
    "Returns every approved baseline and whether it still matches, the items to hand over open (UAT results not fully met and open defects), and every finding in findings.md, which the report must cite as lessons.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedDocument(client, {
      projectId,
      block: "release",
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: factoryConfig.allowedUserIds,
    });
    if (loaded.denied || loaded.stop) return { stop: true, reason: loaded.reason };
    const sandbox = await ctx.getSandbox();
    const files = loaded.files ?? {};
    const conflict = await writeLoadedFiles(sandbox, files);
    const inputs = closureInputs({ projectId, project: loaded.project, files });
    return {
      stop: false,
      conflict,
      baselines: checkBaselines(loaded.project, files, projectId, "closure"),
      handover: inputs.handover,
      findings: inputs.findings,
      reportPath: `projects/${projectId}/docs/closure-report.md`,
    };
  },
});
