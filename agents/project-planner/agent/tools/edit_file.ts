import { defineTool } from "eve/tools";
import { editFile } from "eve/tools/edit_file";
import { assessAgentDraftWrite } from "../../../../lib/draft-write.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  ...editFile,
  description: "Edit a project draft. The same path limits as write_file apply.",
  async execute(input, ctx) {
    const decision = await assessAgentDraftWrite(input.path, {
      agent: "project-planner",
      createClient: () => githubClientFromContext(ctx, null),
    });
    if (!decision.allowed) throw new Error(decision.reason);
    return (await editFile.execute(input, ctx)) as { path: string; replacements: number };
  },
});
