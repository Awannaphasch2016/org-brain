import { defineTool } from "eve/tools";
import { z } from "zod";
import { gateApproverIds } from "../../../../lib/gate-actions.mjs";
import { recordApprovedBaseline } from "../../../../lib/github.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

// Live review 2026-11-29: this tool took approvedBy as an input and wrote no
// approvedAt, hash, or sourceArchCommit. It now records like every other
// phase, from the verified gate decision.
export default defineTool({
  description:
    "Manual fallback only: after the gate merged the feature-issue plan pull request, open its recording pull request when the gate chain did not. approvedBy and approvedAt come from the verified gate decision. Never merges and never records a fixture.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
    fixture: z.boolean().optional(),
  }),
  async execute({ projectId, pullNumber, fixture }, ctx) {
    if (fixture) throw new Error("Refusing to record a baseline from a fixture.");
    const client = await githubClientFromContext(ctx, projectId);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return recordApprovedBaseline(client, {
      projectId,
      block: "planning",
      pullNumber,
      stamp,
      allowedUserIds: gateApproverIds(),
      signingSecret: process.env.SLACK_SIGNING_SECRET,
    });
  },
});
