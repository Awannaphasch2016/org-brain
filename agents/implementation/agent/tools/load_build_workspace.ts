import { defineTool } from "eve/tools";
import { z } from "zod";
import { ciConfigFromArchitecture, renderCiConfig } from "../../../../lib/run-config.mjs";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { buildRunBranch, findBuildIssues, parsePlan } from "../../../../lib/build.mjs";
import { renderVercelJson, VERCEL_JSON, vercelJsonFromArchitecture } from "../../../../lib/vercel-previews.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";
import { projectTestCommand } from "../lib/sandbox-build.js";
import { trace } from "../../../../lib/trace.mjs";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with its approved feature-issue plan, checked against the recorded hash. " +
    "Returns the build order, the GitHub issue the workflow created for each feature issue when the build run started, the build run's branch, and the test command. " +
    "The workflow chooses the branch (CD-029): the open build pull request's branch when there is one, so a revision adds commits to that same pull request.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedDocument(client, {
      projectId,
      block: "planning",
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: factoryConfig.allowedUserIds,
    });
    if (loaded.denied || loaded.stop) {
      trace({ project: projectId, step: "build-workspace", result: loaded.denied ? "denied" : "stopped" });
      return { denied: Boolean(loaded.denied), stop: true, reason: loaded.reason };
    }
    const sandbox = await ctx.getSandbox();
    const conflict = await writeLoadedFiles(sandbox, loaded.files ?? {});
    const docs = `projects/${projectId}/docs`;
    // T2: the run configuration follows from the architecture's technology
    // decisions. ci.json is written here, so the build does not choose it.
    const ciConfig = ciConfigFromArchitecture(loaded.files?.[`${docs}/architecture.md`] ?? "");
    const ciPath = `projects/${projectId}/ci.json`;
    if (ciConfig && !loaded.files?.[ciPath]) await sandbox.writeTextFile({ path: ciPath, content: renderCiConfig(ciConfig) });
    // The project's own Vercel settings, from the same architecture: Vercel
    // deploys the project only when its folder changes, with the
    // architecture's install and build commands (owner, 2026-12-02). Written
    // on every build, so an older file is brought up to date: the build gate
    // refuses a vercel.json that differs from the architecture.
    const vercelJson = vercelJsonFromArchitecture(loaded.files?.[`${docs}/architecture.md`] ?? "");
    const vercelPath = `projects/${projectId}/${VERCEL_JSON}`;
    if (vercelJson) await sandbox.writeTextFile({ path: vercelPath, content: renderVercelJson(vercelJson) });
    const plan = parsePlan(
      loaded.files?.[`${docs}/feature-issues.md`] ?? loaded.documentText ?? "",
      loaded.files?.[`${docs}/architecture.md`] ?? "",
      loaded.files?.[`${docs}/srs.md`] ?? "",
    );
    if (!plan.ok) {
      trace({ project: projectId, step: "build-workspace", result: "plan-invalid" });
      return { stop: true, reason: `the approved plan does not validate: ${plan.errors.join("; ")}` };
    }
    // CD-029: the workflow created the issues when the build run started; this
    // tool only reads their numbers.
    const issues = await findBuildIssues(client, { projectId, issues: plan.issues });
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const run = await buildRunBranch(client, { projectId, stamp });
    trace({ project: projectId, step: "build-workspace", result: "loaded", branch: run.branch, pullRequest: run.pullNumber, issues: plan.issues.length, ciJson: Boolean(ciConfig), vercelJson: Boolean(vercelJson), conflict: Boolean(conflict) });
    return {
      stop: false,
      conflict,
      order: plan.order,
      issues: plan.issues.map((issue) => ({
        id: issue.id,
        title: issue.title,
        depends: issue.depends,
        requirements: issue.requirements,
        acceptance: issue.acceptance,
        githubIssue: issues.find((item) => item.id === issue.id)?.number ?? null,
      })),
      branch: run.branch,
      pullRequest: run.pullNumber,
      testCommand: projectTestCommand(projectId),
      ciConfig,
      vercelJson,
      testProjectId: projectId,
    };
  },
});
