import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { loadApprovedArchitecture, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { resolveStageInput } from "../../../../lib/stage-gate.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with its approved architecture, checked against the recorded hash. A hash mismatch or an unapproved architecture stops the load. A fixture is acknowledged without becoming a baseline.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    fixtureId: z.string().optional(),
  }),
  async execute({ projectId, fixtureId }, ctx) {
    if (fixtureId) {
      const input = resolveStageInput({ fixtureId, previousBaselineApproved: false });
      return { denied: false, fetch: false, fixture: true, recordBaseline: false, root: input.root };
    }
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedArchitecture(client, {
      projectId,
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: factoryConfig.allowedUserIds,
    });
    if (loaded.denied || loaded.stop) {
      return { denied: Boolean(loaded.denied), fetch: false, stop: true, fixture: false, recordBaseline: false, reason: loaded.reason };
    }
    const sandbox = await ctx.getSandbox();
    const conflict = await writeLoadedFiles(sandbox, loaded.files ?? {});
    return {
      denied: false,
      fetch: true,
      stop: false,
      fixture: false,
      recordBaseline: true,
      architectureSha256: loaded.sha256,
      architectureBaseline: loaded.mergeCommit,
      conflict,
    };
  },
});
