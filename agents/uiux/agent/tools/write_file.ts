import { defineTool } from "eve/tools";
import { writeFile } from "eve/tools/write_file";
import { assertUiuxPath } from "../../../../lib/uiux-step.mjs";

// The builder writes the screens in ui/ and the design document only. It
// never changes the specification, the brief, or another step's document.
export default defineTool({
  ...writeFile,
  description: "Write a file under projects/<id>/ui/ or projects/<id>/docs/uiux-design.md. Refuses everything else.",
  async execute(input, ctx) {
    assertUiuxPath(String(input.filePath ?? ""));
    return (await writeFile.execute(input, ctx)) as { existed: boolean; path: string };
  },
});
