import { defineTool } from "eve/tools";
import { z } from "zod";
import { readVerification } from "../../../../lib/verification-github.mjs";
import { githubClientFromContext } from "../../../specification/agent/lib/github-token.js";

export default defineTool({
  description:
    "Read the project check's verification of a pull request's head commit: whether the product built and started, and for each scenario, browser, and screen size, which checks passed or failed, with the link to the videos. " +
    "Status `pending` means the check has not posted a result yet.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    pullNumber: z.number().int().positive(),
  }),
  async execute({ projectId, pullNumber }, ctx) {
    return readVerification(await githubClientFromContext(ctx, projectId), { projectId, pullNumber });
  },
});
