import { defineTool } from "eve/tools";
import { z } from "zod";
import { closeSetupProject, openRejectedStatusPullRequest } from "../../../../lib/project-setup.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { decidersOf } from "../../../../lib/actors.js";

export default defineTool({
  description:
    "Close an unmerged setup pull request, or open a project.yaml pull request that sets status: rejected when a gate reject decision exists. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
    setup: z.boolean().optional(),
  }),
  async execute({ projectId, pullNumber, setup }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    if (setup) return closeSetupProject(client, { projectId, pullNumber });
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return openRejectedStatusPullRequest(client, {
      projectId,
      pullNumber,
      stamp,
      allowedUserIds: await decidersOf(ctx, projectId, "setup"),
      signingSecret: process.env.SLACK_SIGNING_SECRET,
    });
  },
});
