import { defineTool } from "eve/tools";
import { z } from "zod";
import { itemsDueAt, parseOpenItems, REGISTER_FILE } from "../../../../lib/open-items.mjs";

// The Specification agent only reads the register. The SRS unit keeps it: the
// SRS Writer adds and resolves items (its own copy of the full tool), and the
// unit records a question left after its last round before it opens the pull
// request. Live 2026-11-30: this agent added an item after the pull request
// existed and told the approver the gate was blocked; the gate never saw it.
type Sandbox = { readTextFile: (input: { path: string }) => PromiseLike<string | null> };

export default defineTool({
  description:
    "Read the project's open-items register: every item, and the items due by `stage` (a gate cannot be approved while one is open). " +
    "You cannot add or resolve items. `run_srs_unit` and the SRS Writer keep the register, and `run_srs_unit` returns what is due at the gate in `openItemsDue`.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    action: z.enum(["list"]),
    stage: z.string().optional(),
  }),
  async execute(input, ctx) {
    const sandbox = (await ctx.getSandbox()) as unknown as Sandbox;
    const path = `projects/${input.projectId}/${REGISTER_FILE}`;
    let text = "";
    try {
      text = (await sandbox.readTextFile({ path })) ?? "";
    } catch {
      text = "";
    }
    const items = parseOpenItems(text);
    return { path, items, due: input.stage ? itemsDueAt(items, input.stage) : [] };
  },
});
