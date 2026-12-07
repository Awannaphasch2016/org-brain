import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { figmaAtDelivery } from "../../../../lib/design-runs.mjs";
import { checkBaselines, isDesignHandover, noteSectionsFor, NOTES_FILE, releaseSourceBlock } from "../../../../lib/release.mjs";
import { parseUatResults } from "../../../../lib/uat.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { workersOf } from "../../../../lib/actors.js";

export default defineTool({
  description:
    "Authorize the Slack user and load the project with the approved baseline of the step before Release (UAT, or the UI/UX design on a UI/UX project), checked against the recorded hash. " +
    "Returns the approved baselines and whether each still matches, the sections the release notes need, and either the UAT results that are not fully met (each must be a known limitation), the project's CI config and the test command, " +
    "or, for a UI/UX design hand-over, the Figma file read again with the pages that changed since the design was approved (no tests to run).",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    const loaded = await loadApprovedDocument(client, {
      projectId,
      block: releaseSourceBlock,
      userId: slackUserIdFromAuth(ctx.session.auth.current),
      allowedUserIds: await workersOf(ctx, projectId),
    });
    if (loaded.denied || loaded.stop) return { stop: true, reason: loaded.reason };
    const sandbox = await ctx.getSandbox();
    const files = loaded.files ?? {};
    const conflict = await writeLoadedFiles(sandbox, files);
    const docs = `projects/${projectId}/docs`;
    // Plan #347: a UI/UX project hands over its approved design.
    if (isDesignHandover(loaded.project)) {
      const figma = await figmaAtDelivery({ projectId, files, token: process.env.FIGMA_TOKEN ?? null });
      return {
        stop: false,
        conflict,
        handover: "design",
        baselines: checkBaselines(loaded.project, files, projectId),
        noteSections: noteSectionsFor(loaded.project),
        figma,
        notesPath: `projects/${projectId}/${NOTES_FILE}`,
      };
    }
    return {
      stop: false,
      conflict,
      baselines: checkBaselines(loaded.project, files, projectId),
      noteSections: noteSectionsFor(loaded.project),
      notFullyMet: parseUatResults(files[`${docs}/uat-report.md`] ?? "").filter((row) => row.result !== "met"),
      ciConfig: files[`projects/${projectId}/ci.json`] ?? null,
      notesPath: `projects/${projectId}/${NOTES_FILE}`,
      testCommand: "node --test",
      testProjectId: projectId,
    };
  },
});
