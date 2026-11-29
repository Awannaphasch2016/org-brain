import { defineTool } from "eve/tools";
import { writeFile } from "eve/tools/write_file";
import { assertUatPath } from "../../../../lib/uat.mjs";

// The Acceptance Evaluator writes its UAT report and the client feedback log
// only; it never changes product code, tests, or earlier baselines.
export default defineTool({
  ...writeFile,
  description: "Write projects/<id>/docs/uat-report.md or projects/<id>/docs/uat-feedback.md. Refuses everything else.",
  async execute(input, ctx) {
    const path = String(input.filePath ?? "").replace(/^\/workspace\//, "");
    const projectId = path.match(/^projects\/([a-z0-9][a-z0-9-]*)\//)?.[1] ?? "";
    assertUatPath(projectId, path);
    return (await writeFile.execute(input, ctx)) as { existed: boolean; path: string };
  },
});
