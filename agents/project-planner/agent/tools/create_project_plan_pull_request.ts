import { defineTool } from "eve/tools";
import { z } from "zod";
import { gateApproverIds } from "../../../../lib/gate-actions.mjs";
import { issuePlanWriteGrant } from "../../../../lib/plan-guard.mjs";
import { openPlanDraft } from "../../../../lib/plan-draft.mjs";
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
    "Open a project-plan/<id>/<stamp> pull request after validation passes. Commits the plan files only. A revision opens the new pull request first, then closes the superseded one; `superseded.status` in the result says whether it was closed. If it is `failed` or `refused`, tell the user which pull request to close. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute({ projectId, title, supersededPullNumber }, ctx) {
    const sandbox = await ctx.getSandbox();
    const root = `projects/${projectId}`;
    const client = await githubClientFromContext(ctx);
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
      supersededPullNumber,
      approverIds: gateApproverIds(),
      plan: await readOptional(sandbox, `${root}/docs/project-plan.md`),
      tor: await readOptional(sandbox, `${root}/docs/tor.md`),
      elicitationLog: await readOptional(sandbox, `${root}/docs/plan-elicitation-log.md`),
      feedback: await readOptional(sandbox, `${root}/docs/plan-feedback.md`),
      projectYaml: await readOptional(sandbox, `${root}/project.yaml`),
    });
  },
});
