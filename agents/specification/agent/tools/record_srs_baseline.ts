import { defineTool } from "eve/tools";
import { z } from "zod";
import { recordApprovedBaseline } from "../../../../lib/github.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { decidersOf } from "../../../../lib/actors.js";

export default defineTool({
  description:
    "Manual fallback after Gate 3. Open an SRS recording pull request only when the gate chain has not already recorded one. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
  }),
  async execute({ projectId, pullNumber }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const opened = await recordApprovedBaseline(client, {
      projectId,
      block: "srs",
      pullNumber,
      stamp,
      allowedUserIds: await decidersOf(ctx, projectId, "srs"),
      signingSecret: process.env.SLACK_SIGNING_SECRET,
    });
    return {
      ...opened,
      note: "Recording pull request opened. It records the approved SRS decision and does not ask for a second approval.",
    };
  },
});
