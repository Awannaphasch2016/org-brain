import { defineTool } from "eve/tools";
import { z } from "zod";
import { postBuildReview } from "../../../../lib/review.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Post one evidence-only review comment on an open build pull request. It is never an approval and never requests changes. Refuses any pull request that is not this project's build.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
    review: z.string().min(1).max(20_000),
  }),
  async execute({ projectId, pullNumber, review }, ctx) {
    const client = await githubClientFromContext(ctx, projectId);
    return postBuildReview(client, { projectId, pullNumber, body: review });
  },
});
