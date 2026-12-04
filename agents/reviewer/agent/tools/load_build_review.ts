import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { parsePlan } from "../../../../lib/build.mjs";
import { assertTestCommand } from "../../../../lib/implementation.mjs";
import { loadProjectFiles, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { componentStatements } from "../../../../lib/review-core.mjs";
import { buildReviewSource } from "../../../../lib/review.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Authorize the Slack user and load one open build pull request for review: its project files at the pull request head, the approved feature issues, and which issues have a commit. Returns the test command.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
  }),
  async execute({ projectId, pullNumber }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const source = await buildReviewSource(client, { projectId, pullNumber });
    const loaded = await loadProjectFiles(client, {
      projectId,
      ref: source.headSha,
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: factoryConfig.allowedUserIds,
    });
    if (loaded.denied || loaded.stop) return { stop: true, reason: loaded.reason };
    const sandbox = await ctx.getSandbox();
    await writeLoadedFiles(sandbox, loaded.files ?? {});
    const docs = `projects/${projectId}/docs`;
    const plan = parsePlan(
      loaded.files?.[`${docs}/feature-issues.md`] ?? "",
      loaded.files?.[`${docs}/architecture.md`] ?? "",
      loaded.files?.[`${docs}/srs.md`] ?? "",
    );
    // F-025: the architecture's own statement for the component each issue
    // builds, so the review checks the build against it.
    const statements = componentStatements(loaded.files?.[`${docs}/architecture.md`] ?? "");
    return {
      stop: false,
      headSha: source.headSha,
      order: plan.order,
      issues: plan.issues.map((issue) => ({
        id: issue.id,
        title: issue.title,
        source: issue.source,
        architectureStatements: (String(issue.source ?? "").match(/C-\d{3}/g) ?? []).map((id) => ({ component: id, statement: statements[id] ?? "not found in the architecture" })),
        requirements: issue.requirements,
        acceptance: issue.acceptance,
        built: source.built.includes(issue.id),
      })),
      commits: source.messages.map((message) => message.split("\n")[0]),
      testCommand: assertTestCommand("node --test"),
      testProjectId: projectId,
    };
  },
});
