import { defineTool } from "eve/tools";
import { z } from "zod";
import { actorIdFromAuth } from "../../../../lib/authz.mjs";
import { closureInputs } from "../../../../lib/closure.mjs";
import { projectFindingsOrUndefined } from "../../../../lib/project-findings.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { checkBaselines } from "../../../../lib/release.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { workersOf } from "../../../../lib/actors.js";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with its approved delivery baseline, checked against the recorded hash. " +
    "Returns every approved baseline and whether it still matches, the items to hand over open (UAT results not fully met and open defects), and every workflow finding recorded for this project in the platform's database, which the report must cite as lessons.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedDocument(client, {
      projectId,
      block: "release",
      userId: actorIdFromAuth(ctx.session.auth.current),
      allowedUserIds: await workersOf(ctx, projectId),
    });
    if (loaded.denied || loaded.stop) return { stop: true, reason: loaded.reason };
    const sandbox = await ctx.getSandbox();
    const files = loaded.files ?? {};
    const conflict = await writeLoadedFiles(sandbox, files);
    const inputs = closureInputs({ projectId, project: loaded.project, files, findings: await projectFindingsOrUndefined(projectId) });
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
