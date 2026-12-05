import { defineTool } from "eve/tools";
import { z } from "zod";
import { readRegisterFrom } from "../../../../../../lib/open-items.mjs";
import { commitSrsDraft } from "../../../../../../lib/srs-unit.mjs";
import { githubClientFromContext } from "../../../../../../lib/github-token.js";

async function readOptional(sandbox: { readTextFile: (input: { path: string }) => PromiseLike<string | null> }, path: string) {
  try {
    return (await sandbox.readTextFile({ path })) ?? "";
  } catch {
    return "";
  }
}

export default defineTool({
  description:
    "Hand your draft to the unit: commits docs/srs.md, docs/traceability.md, docs/elicitation-log.md, and the open-items register from your workspace to the draft branch you were given, and returns the commit. " +
    "Call it when the draft is ready in every round. Return the commit's `headSha` as your `work`. It does not open a pull request and never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    branch: z.string().regex(/^spec\/[a-z0-9][a-z0-9-]*\/srs\/\d{8}T\d{6}Z$/),
    round: z.number().int().positive().optional(),
  }),
  async execute({ projectId, branch, round }, ctx) {
    const sandbox = await ctx.getSandbox();
    const docs = `projects/${projectId}/docs`;
    const files = [];
    for (const name of ["srs.md", "traceability.md", "elicitation-log.md"]) {
      files.push({ path: `${docs}/${name}`, content: await readOptional(sandbox, `${docs}/${name}`) });
    }
    const client = await githubClientFromContext(ctx, projectId);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    return commitSrsDraft(client, {
      projectId,
      baseBranch: repository.default_branch,
      branch,
      files,
      openItems: await readRegisterFrom(sandbox, projectId),
      round,
    });
  },
});
