import { defineTool } from "eve/tools";
import { z } from "zod";
import { readPreviousSrsDraft } from "../../../../../../lib/srs-unit.mjs";
import { githubClientFromContext } from "../../../../../../lib/github-token.js";

export default defineTool({
  description:
    "For a revision: load the draft the approver reviewed (SRS, traceability, elicitation log, open-items register, and the verification record with its findings) from the step's open SRS pull request into your workspace. Call load_project first.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
  }),
  async execute({ projectId, pullNumber }, ctx) {
    const previous = await readPreviousSrsDraft(await githubClientFromContext(ctx, projectId), { projectId, pullNumber });
    const sandbox = await ctx.getSandbox();
    for (const [path, content] of Object.entries(previous.files)) await sandbox.writeTextFile({ path, content });
    return { pullNumber, branch: previous.branch, commit: previous.commit, files: Object.keys(previous.files) };
  },
});
