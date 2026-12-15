import { defineTool } from "eve/tools";
import { z } from "zod";
import { addOpenItem, itemsDueAt, parseOpenItems, REGISTER_FILE, renderOpenItems, resolveOpenItem, withRegister } from "../open-items.mjs";
import { actorIdFromAuth } from "../authz.mjs";
import { workersOf } from "../actors.js";

// The project's open-items register (projects/<id>/open-items.md). Every phase
// agent re-exports this file from its tools/open_items.ts (tests/open-items.test.mjs).
// An item names the phase that needs it; the gate for that phase
// cannot be approved while it is open. Only a person resolves an item.
type Sandbox = {
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  writeTextFile: (input: { path: string; content: string }) => PromiseLike<unknown>;
};

async function read(sandbox: Sandbox, path: string) {
  try {
    return (await sandbox.readTextFile({ path })) ?? "";
  } catch {
    return "";
  }
}

export default defineTool({
  description:
    "Read or change the project's open-items register. " +
    "list: every item, and the items due by `stage` (a gate cannot be approved while one is open). " +
    "add: record a question or decision that is still open, with the phase that needs it (`neededBy`) and any default you propose. Use it for every gap you cannot close now, instead of calling it non-blocking. " +
    "resolve: record a person's decision. `decidedBy` is the Slack user id ask_question returned as `responder`, and it must be the person whose answer or reply this turn acts on (their decision is logged); never resolve an item yourself or from a default the person has not confirmed. " +
    "The register is committed with your phase's pull request.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    action: z.enum(["list", "add", "resolve"]),
    stage: z.string().optional(),
    neededBy: z.string().optional(),
    summary: z.string().max(300).optional(),
    proposed: z.string().max(300).optional(),
    raisedIn: z.string().optional(),
    id: z.string().regex(/^OI-\d{3}$/).optional(),
    decision: z.string().max(500).optional(),
    // A Slack id, or an Org Brain user's web id (ask_question's decider).
    decidedBy: z.string().regex(/^(?:U[A-Z0-9]{6,}|web:[0-9a-f-]{36}:[0-9a-f-]{36})$/).optional(),
  }),
  async execute(input, ctx) {
    const sandbox = (await ctx.getSandbox()) as unknown as Sandbox;
    const path = `projects/${input.projectId}/${REGISTER_FILE}`;
    if (input.action === "resolve") {
      // CD-045: an allowed person is someone who may work in this project.
      if (!input.decidedBy || !(await workersOf(ctx, input.projectId)).includes(input.decidedBy)) {
        throw new Error("an item is resolved only by an allowed person: decidedBy must be the Slack user id ask_question returned as responder");
      }
      // CD-031: the decider is the person whose logged decision started this
      // turn (their answer or reply, forwarded as the session's principal), not
      // a name the agent chose.
      const decider = actorIdFromAuth(ctx.session.auth.current);
      if (decider !== input.decidedBy) {
        throw new Error(`an item is resolved only by the person whose answer this turn acts on (${decider ?? "no person"}), not ${input.decidedBy}`);
      }
    }
    // Calls made together run one after another, each on the register the
    // one before it wrote (withRegister, lib/open-items.mjs).
    return withRegister(path, async () => {
      const text = await read(sandbox, path);
      if (input.action === "list") {
        const items = parseOpenItems(text);
        return { path, items, due: input.stage ? itemsDueAt(items, input.stage) : [] };
      }
      if (input.action === "add") {
        const added = addOpenItem(text || renderOpenItems(input.projectId, []), input.projectId, {
          neededBy: String(input.neededBy ?? ""),
          summary: String(input.summary ?? ""),
          proposed: input.proposed ?? null,
          raisedIn: input.raisedIn,
        });
        await sandbox.writeTextFile({ path, content: added.text });
        return { path, item: added.item };
      }
      const resolved = resolveOpenItem(text, input.projectId, {
        id: String(input.id ?? ""),
        decision: String(input.decision ?? ""),
        decidedBy: String(input.decidedBy),
        on: new Date().toISOString().slice(0, 10),
      });
      await sandbox.writeTextFile({ path, content: resolved.text });
      return { path, item: resolved.item };
    });
  },
});
