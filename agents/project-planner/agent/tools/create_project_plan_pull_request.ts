import { defineTool } from "eve/tools";
import { z } from "zod";
import { decidersOf } from "../../../../lib/actors.js";
import { issuePlanWriteGrant } from "../../../../lib/plan-guard.mjs";
import { openPlanDraft } from "../../../../lib/plan-draft.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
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
    "Open a project-plan/<id>/<stamp> pull request after validation passes. Commits the plan files only. A revision adds a commit to the step's open pull request, so it stays the same pull request; the workflow chooses the branch and the pull request (CD-029). Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
  }),
  async execute({ projectId, title }, ctx) {
    const sandbox = await ctx.getSandbox();
    const root = `projects/${projectId}`;
    const client = await githubClientFromContext(ctx, projectId);
    const issued = await issuePlanWriteGrant(client, projectId);
    if (!issued.ok) throw new Error(issued.reason);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return openPlanDraft(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      title,
      stamp,
      branch: `project-plan/${projectId}/${stamp}`,
      grant: issued.grant,
      baseBranch: repository.default_branch,
      approverIds: [...(await decidersOf(ctx, projectId, "project-plan"))],
      plan: await readOptional(sandbox, `${root}/docs/project-plan.md`),
      tor: await readOptional(sandbox, `${root}/docs/tor.md`),
      elicitationLog: await readOptional(sandbox, `${root}/docs/plan-elicitation-log.md`),
      feedback: await readOptional(sandbox, `${root}/docs/plan-feedback.md`),
      projectYaml: await readOptional(sandbox, `${root}/project.yaml`),
    });
  },
});
