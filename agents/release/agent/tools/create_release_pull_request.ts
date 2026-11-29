import { defineTool } from "eve/tools";
import { z } from "zod";
import { parseSimpleYaml } from "../../../../lib/project-yaml.mjs";
import { NOTES_FILE, RECORD_FILE, openReleasePullRequest } from "../../../../lib/release.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { readOptional, runAllTests } from "../lib/sandbox-test.js";
import { readRegisterFrom } from "../../../../lib/open-items.mjs";

export default defineTool({
  description:
    "Run the tests once more, check that every earlier phase is approved and its document still matches its baseline, check the release notes, write the delivery record (baselines, acceptance, test run, file manifest with hashes), and open a release/<id>/<stamp> pull request with its gate card. " +
    "Refuses while a baseline is missing or changed, the notes lack What is delivered, How to run, or Known limitations, a UAT item that is not fully met or an open defect is missing from Known limitations, a Critical defect is open, or the tests fail. " +
    "Delivers source and docs only: it never deploys and never merges. A revision opens the new pull request first, then closes the superseded one.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().optional(),
    supersededPullNumber: z.number().int().positive().optional(),
  }),
  async execute({ projectId, title, supersededPullNumber }, ctx) {
    const sandbox = await ctx.getSandbox();
    const root = `projects/${projectId}`;
    const run = await runAllTests(sandbox, projectId);
    const listed = await sandbox.run({ command: `find ${root} -type f -not -path '*/node_modules/*' -size -500k | sort | head -n 2000; true` });
    const files: Record<string, string> = {};
    for (const path of listed.stdout.split("\n").map((entry) => entry.trim()).filter(Boolean)) {
      if (path === `${root}/${RECORD_FILE}` || path === `${root}/${NOTES_FILE}`) continue;
      files[path] = await readOptional(sandbox, path);
    }
    const client = await githubClientFromContext(ctx);
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return openReleasePullRequest(client, {
      projectId,
      openItems: await readRegisterFrom(sandbox, projectId),
      baseBranch: repository.default_branch,
      stamp,
      title,
      supersededPullNumber,
      project: parseSimpleYaml(files[`${root}/project.yaml`] ?? ""),
      files,
      notes: await readOptional(sandbox, `${root}/${NOTES_FILE}`),
      run,
    });
  },
});
