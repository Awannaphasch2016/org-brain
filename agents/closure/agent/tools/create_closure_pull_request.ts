import { defineTool } from "eve/tools";
import { z } from "zod";
import { openClosurePullRequest } from "../../../../lib/closure.mjs";
import { parseSimpleYaml } from "../../../../lib/project-yaml.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";

type Sandbox = {
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  run: (input: { command: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
};

async function readOptional(sandbox: Sandbox, path: string) {
  try {
    return (await sandbox.readTextFile({ path })) ?? "";
  } catch {
    return "";
  }
}

export default defineTool({
  description:
    "Check docs/closure-report.md against the record and open a closure/<id>/<stamp> pull request with its gate card. " +
    "Refuses while an earlier phase is not approved or its document changed, the report lacks Outcome, Open items handed over, or Lessons learned, an item that is not fully met or an open defect is not handed over with an Owner, or a finding is not cited. " +
    "Adds a Record section with the baselines. A revision opens the new pull request first, then closes the superseded one. Never merges.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute({ projectId, title, supersededPullNumber }, ctx) {
    const sandbox = (await ctx.getSandbox()) as unknown as Sandbox;
    const root = `projects/${projectId}`;
    const listed = await sandbox.run({ command: `find ${root} -type f -not -path '*/node_modules/*' -size -500k | sort | head -n 2000; true` });
    const files: Record<string, string> = {};
    for (const path of listed.stdout.split("\n").map((entry) => entry.trim()).filter(Boolean)) {
      if (path === `${root}/docs/closure-report.md`) continue;
      files[path] = await readOptional(sandbox, path);
    }
    const client = await githubClientFromContext(ctx);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return openClosurePullRequest(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      baseBranch: repository.default_branch,
      stamp,
      title,
      supersededPullNumber,
      project: parseSimpleYaml(files[`${root}/project.yaml`] ?? ""),
      files,
      report: await readOptional(sandbox, `${root}/docs/closure-report.md`),
    });
  },
});
