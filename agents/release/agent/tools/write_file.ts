import { defineTool } from "eve/tools";
import { writeFile } from "eve/tools/write_file";
import { assertReleasePath } from "../../../../lib/release.mjs";

// The Release Agent writes its release notes only. The delivery record is
// written by create_release_pull_request from what it checked.
export default defineTool({
  ...writeFile,
  description: "Write projects/<id>/docs/release-notes.md. Refuses everything else.",
  async execute(input, ctx) {
    const path = String(input.filePath ?? "").replace(/^\/workspace\//, "");
    const projectId = path.match(/^projects\/([a-z0-9][a-z0-9-]*)\//)?.[1] ?? "";
    assertReleasePath(projectId, path);
    return (await writeFile.execute(input, ctx)) as { existed: boolean; path: string };
  },
});
