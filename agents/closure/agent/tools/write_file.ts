import { defineTool } from "eve/tools";
import { writeFile } from "eve/tools/write_file";
import { assertClosurePath } from "../../../../lib/closure.mjs";

// The Closure Agent writes its closure report only. It never changes product
// code, tests, earlier documents, or findings.md.
export default defineTool({
  ...writeFile,
  description: "Write projects/<id>/docs/closure-report.md. Refuses everything else.",
  async execute(input, ctx) {
    const path = String(input.filePath ?? "").replace(/^\/workspace\//, "");
    const projectId = path.match(/^projects\/([a-z0-9][a-z0-9-]*)\//)?.[1] ?? "";
    assertClosurePath(projectId, path);
    return (await writeFile.execute(input, ctx)) as { existed: boolean; path: string };
  },
});
