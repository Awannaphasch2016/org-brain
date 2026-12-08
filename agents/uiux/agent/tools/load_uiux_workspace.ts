import { defineTool } from "eve/tools";
import { z } from "zod";
import { loadUiuxWorkspace } from "../lib/workspace.js";

export default defineTool({
  availableInSubagents: false,
  description:
    "Authorize the Slack user and load the project with its approved web design specification (the SRS approved at the SRS gate), checked against the recorded hash. " +
    "Returns stop with the reason when the person may not work on the project, the project's workflow has no UI/UX step, or the specification is not approved or does not match its approval. " +
    "Otherwise returns the specification, the brief, and where the screens and the design document go.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }, ctx) {
    const workspace = await loadUiuxWorkspace(ctx, projectId);
    if (workspace.stop) return { stop: true, reason: workspace.reason };
    return {
      stop: false,
      conflict: workspace.conflict,
      srs: workspace.srs,
      brief: workspace.brief,
      uiFolder: `projects/${projectId}/ui/`,
      designDocument: `projects/${projectId}/docs/uiux-design.md`,
      gradingRecord: `projects/${projectId}/docs/uiux-grading.md`,
    };
  },
});
