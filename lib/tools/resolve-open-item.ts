import type { WorkflowStepToolContext } from "eve/tools";
import { REGISTER_FILE, resolveOpenItem, withRegister } from "../open-items.mjs";

// Org-brain-ui #122: a person's answer to a question about an open item is
// recorded as that item's decision at once, with the person who answered, so
// an answered item never reaches the gate card still open. The register is
// the file the step's pull request commits. A failure is returned, never
// thrown: the answer stands, and the agent can still resolve the item with
// open_items.
export async function resolveAnsweredItem(ctx: WorkflowStepToolContext, item: { projectId: string; id: string }, answer: string, decider: string) {
  "use step";
  try {
    const sandbox = (await ctx.getSandbox()) as unknown as { readTextFile: (input: { path: string }) => PromiseLike<string | null>; writeTextFile: (input: { path: string; content: string }) => PromiseLike<unknown> };
    const path = `projects/${item.projectId}/${REGISTER_FILE}`;
    return await withRegister(path, async () => {
      const text = (await sandbox.readTextFile({ path })) ?? "";
      // The register keeps a decision in at most 500 characters (open_items).
      const resolved = resolveOpenItem(text, item.projectId, { id: item.id, decision: answer.slice(0, 500), decidedBy: decider, on: new Date().toISOString().slice(0, 10) });
      await sandbox.writeTextFile({ path, content: resolved.text });
      return { id: item.id, resolved: true };
    });
  } catch (error) {
    return { id: item.id, resolved: false, reason: error instanceof Error ? error.message : "it failed" };
  }
}
