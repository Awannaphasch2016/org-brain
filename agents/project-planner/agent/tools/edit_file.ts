import { defineTool } from "eve/tools";
import { editFile } from "eve/tools/edit_file";
import { assessAgentDraftWrite } from "../../../../lib/draft-write.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";

export default defineTool({
  ...editFile,
  description: "Edit a project draft. The same path limits as write_file apply.",
  async execute(input, ctx) {
    const decision = await assessAgentDraftWrite(input.path, {
      agent: "project-planner",
      // The project's own repository: since Setup makes one for every project
      // (CD-047), project.yaml is there, not in the platform's repository.
      createClient: (target) => githubClientFromContext(ctx, target),
    });
    if (!decision.allowed) throw new Error(decision.reason);
    return (await editFile.execute(input, ctx)) as { path: string; replacements: number };
  },
});
