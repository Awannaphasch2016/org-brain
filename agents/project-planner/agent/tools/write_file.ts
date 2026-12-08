import { defineTool } from "eve/tools";
import { writeFile } from "eve/tools/write_file";
import { assessAgentDraftWrite } from "../../../../lib/draft-write.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";

export default defineTool({
  ...writeFile,
  description: "Write a project draft. Refuses the raw TOR upload, a frozen TOR or approved plan, project.yaml, and knowledge.",
  async execute(input, ctx) {
    const decision = await assessAgentDraftWrite(input.filePath, {
      agent: "project-planner",
      // The project's own repository: since Setup makes one for every project
      // (CD-047), project.yaml is there, not in the platform's repository.
      createClient: (target) => githubClientFromContext(ctx, target),
    });
    if (!decision.allowed) throw new Error(decision.reason);
    return (await writeFile.execute(input, ctx)) as { existed: boolean; path: string };
  },
});
