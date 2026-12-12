import { defineTool } from "eve/tools";
import { z } from "zod";
import { deploymentFacts } from "../deployment-facts.mjs";
import { neonClient, neonConfig } from "../neon-projects.mjs";
import { vercelClient, vercelConfig } from "../vercel-previews.mjs";

// karant.ai checks the project's hosting and database itself (read-only), so
// the UAT and Release steps record these as its own check instead of asking
// the approver to vouch for them. Re-exported by those agents' tools.
export default defineTool({
  description:
    "Check the project's Vercel hosting and Neon database yourself, read-only: whether previews are behind Vercel's deployment protection, " +
    "whether the database variables are set separately for production and previews, whether the preview's plain http address redirects to https, " +
    "which Neon branches exist, and the restore window and snapshots. Returns `lines` to record as karant.ai's own check (with `checkedAt`) " +
    "and `notChecked` for what could not be read. Ask the person only about what `notChecked` lists or what a line shows is not as proposed.",
  inputSchema: z.object({ projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/) }),
  async execute({ projectId }) {
    const vercelSettings = vercelConfig();
    const neonSettings = neonConfig();
    const facts = await deploymentFacts({
      projectId,
      vercel: vercelSettings ? vercelClient(vercelSettings) : null,
      neon: neonSettings ? neonClient({ apiKey: neonSettings.apiKey }) : null,
      neonOrgId: neonSettings?.orgId ?? null,
    });
    return { checkedAt: facts.checkedAt, lines: facts.lines, notChecked: facts.notChecked };
  },
});
