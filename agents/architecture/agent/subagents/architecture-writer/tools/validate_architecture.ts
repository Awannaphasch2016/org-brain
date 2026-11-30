import { defineTool } from "eve/tools";
import { z } from "zod";
import { validateArchitecture } from "../../../../../../lib/architecture-validate.mjs";

export default defineTool({
  description:
    "Check your architecture draft in structure 2 against the approved SRS: required sections, component sources, traceability, the SRS hash, and the Technology decisions table (every decision made by a person, none deferred, and an install command the build environment can run). Fix every error before you submit.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  }),
  async execute({ projectId }, ctx) {
    const sandbox = await ctx.getSandbox();
    const root = `projects/${projectId}`;
    const srs = await sandbox.readTextFile({ path: `${root}/docs/srs.md` });
    const architecture = await sandbox.readTextFile({ path: `${root}/docs/architecture.md` });
    if (!srs || !architecture) throw new Error("The SRS and the architecture draft must both be present.");
    const result = validateArchitecture({ architecture, srs, structure: 2 });
    return { ok: result.ok, errors: result.errors, warnings: result.warnings, ciConfig: result.ciConfig };
  },
});
