import { defineTool } from "eve/tools";
import { z } from "zod";
import { actorIdFromAuth } from "../../../../lib/authz.mjs";
import { workersOf } from "../../../../lib/actors.js";
import { FINDING_KINDS } from "../../../../lib/platform-schema.mjs";
import { proposeProjectFinding } from "../../../../lib/project-findings.mjs";

// CD-063 (owner, 21 Dec 2026): the Closure Agent writes a workflow finding it
// notices to the platform's database as a proposal for this project. The
// owner or a platform agent records it as a finding (F-nnn) with
// `ob findings record`; until then it is not cited as one.
export default defineTool({
  description:
    "Propose a workflow finding you noticed that is not among the project's findings: what happened, where it was found, and in which phase it should have been caught. " +
    "It is saved for the owner to record as a finding; it gets no F-number now, so do not cite it as one. Say in the thread that you proposed it.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    title: z.string().min(1).max(300),
    kind: z.enum(FINDING_KINDS as unknown as [string, ...string[]]),
    foundIn: z.string().min(1).max(500).describe("where it was seen: the phase, document or step"),
    whatHappened: z.string().min(1).max(5000),
    caughtIn: z.string().min(1).max(1000).describe("the phase or check that should have caught it"),
  }),
  async execute({ projectId, ...input }, ctx) {
    const principal = actorIdFromAuth(ctx.session.auth.current);
    if (!principal || !(await workersOf(ctx, projectId)).includes(principal)) return { recorded: false, reason: `${principal || "this session"} may not work in project ${projectId}` };
    const result = await proposeProjectFinding({ projectId, principal, input });
    return result.recorded ? { recorded: true, proposal: result.recorded.id } : { recorded: false, reason: result.refused };
  },
});
