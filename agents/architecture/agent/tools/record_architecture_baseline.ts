import { defineTool } from "eve/tools";
import { z } from "zod";
import { recordApprovedBaseline } from "../../../../lib/github.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { decidersOf } from "../../../../lib/actors.js";

export default defineTool({
  description:
    "Manual fallback only: after the gate merged the architecture pull request, open its recording pull request when the gate chain did not. approvedBy comes from the verified gate decision. Never merges and never records a fixture.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
    fixture: z.boolean().optional(),
  }),
  async execute({ projectId, pullNumber, fixture }, ctx) {
    if (fixture) throw new Error("Refusing to record a baseline from a fixture.");
    const client = await githubClientFromContext(ctx, projectId);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const opened = await recordApprovedBaseline(client, {
      projectId,
      block: "architecture",
      pullNumber,
      stamp,
      allowedUserIds: await decidersOf(ctx, projectId, "architecture"),
      signingSecret: process.env.SLACK_SIGNING_SECRET,
    });
    return { ...opened, deployed: false };
  },
});
