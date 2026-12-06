import { defineTool } from "eve/tools";
import { z } from "zod";
import { getPullRequestStatus } from "../../../../lib/github.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";

export default defineTool({
  description:
    "Read a pull request's review state, requested changes, comments, merge state, and merge commit SHA. Does not merge. Give the project id: the pull request is read in the repository where that project lives.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
  }),
  async execute({ projectId, pullNumber }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    return getPullRequestStatus(client, pullNumber);
  },
});
