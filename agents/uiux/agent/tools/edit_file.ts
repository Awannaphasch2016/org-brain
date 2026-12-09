import { defineTool } from "eve/tools";
import { editFile } from "eve/tools/edit_file";
import { assertUiuxPath } from "../../../../lib/uiux-step.mjs";

// The builder edits the screens in ui/ and the design document only.
export default defineTool({
  ...editFile,
  description: "Edit a file under projects/<id>/ui/ or projects/<id>/docs/uiux-design.md. Refuses everything else.",
  async execute(input, ctx) {
    assertUiuxPath(String(input.path ?? ""));
    return (await editFile.execute(input, ctx)) as { path: string; replacements: number };
  },
});
