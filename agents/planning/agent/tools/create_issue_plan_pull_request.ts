import { defineTool } from "eve/tools";
import { z } from "zod";
import { openIssuePlanDraft } from "../../../../lib/planning-draft.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";

async function readOptional(
  sandbox: { readTextFile: (input: { path: string }) => PromiseLike<string | null> },
  path: string,
) {
  try {
    return (await sandbox.readTextFile({ path })) ?? "";
  } catch {
    return "";
  }
}

export default defineTool({
  description:
    "Open a plan/<id>/<stamp> pull request for the feature-issue plan and its validation report after validation passes, and return its gate card. " +
    "A revision opens the new pull request first, then closes the superseded one; `superseded.status` in the result says whether it was closed. " +
    "If it is `failed` or `refused`, tell the user which pull request to close. Refuses fixtures and failed validation. Never merges and creates no GitHub issues.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    fixture: z.boolean().optional(),
    title: z.string().optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute({ projectId, fixture, title, supersededPullNumber }, ctx) {
    if (fixture) throw new Error("A fixture is test input; it never opens a project pull request.");
    const sandbox = await ctx.getSandbox();
    const root = `projects/${projectId}`;
    const client = await githubClientFromContext(ctx);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return openIssuePlanDraft(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      stamp,
      title,
      baseBranch: repository.default_branch,
      supersededPullNumber,
      architecture: await readOptional(sandbox, `${root}/docs/architecture.md`),
      srs: await readOptional(sandbox, `${root}/docs/srs.md`),
      issues: await readOptional(sandbox, `${root}/docs/feature-issues.md`),
    });
  },
});
