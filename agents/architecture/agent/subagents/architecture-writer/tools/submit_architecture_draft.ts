import { defineTool } from "eve/tools";
import { z } from "zod";
import { commitArchitectureDraft } from "../../../../../../lib/architecture-unit.mjs";
import { readRegisterFrom } from "../../../../../../lib/open-items.mjs";
import { githubClientFromContext } from "../../../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Hand your draft to the unit: commits docs/architecture.md and the open-items register from your workspace to the draft branch you were given, and returns the commit. " +
    "Call it when the draft is ready in every round. Return the commit's `headSha` as your `work`. It does not open a pull request and never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    branch: z.string().regex(/^arch\/[a-z0-9][a-z0-9-]*\/\d{8}T\d{6}Z$/),
    round: z.number().int().positive().optional(),
  }),
  async execute({ projectId, branch, round }, ctx) {
    const sandbox = await ctx.getSandbox();
    let architecture = "";
    try {
      architecture = (await sandbox.readTextFile({ path: `projects/${projectId}/docs/architecture.md` })) ?? "";
    } catch {
      architecture = "";
    }
    const client = await githubClientFromContext(ctx, projectId);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    return commitArchitectureDraft(client, {
      projectId,
      baseBranch: repository.default_branch,
      branch,
      architecture,
      openItems: await readRegisterFrom(sandbox, projectId),
      round,
    });
  },
});
