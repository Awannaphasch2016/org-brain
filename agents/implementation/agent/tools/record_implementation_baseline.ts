import { defineTool } from "eve/tools";
import { z } from "zod";
import { recordApprovedBaseline } from "../../../../lib/github.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { decidersOf } from "../../../../lib/actors.js";

export default defineTool({
  description:
    "Manual fallback only: after the gate merged the build pull request, open its recording pull request when the gate chain did not. approvedBy and approvedAt come from the verified gate decision. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
  }),
  async execute({ projectId, pullNumber }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return recordApprovedBaseline(client, {
      projectId,
      block: "implementation",
      pullNumber,
      stamp,
      allowedUserIds: await decidersOf(ctx, projectId, "implementation"),
      signingSecret: process.env.SLACK_SIGNING_SECRET,
    });
  },
});
