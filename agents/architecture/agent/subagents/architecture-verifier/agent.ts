import { defineAgent } from "eve";
import { DEFAULT_MODEL, routedModel } from "../../../../../lib/harness-runtime.js";

// The architecture unit's independent verifier. It scores the rubric and
// never rewrites the architecture. Hidden from the parent model: only the
// unit loop calls it.
export default defineAgent({
  description: "Architecture verifier: scores an architecture draft against the verification rubric, with evidence and classed findings.",
  model: routedModel(process.env.ARCHITECTURE_AGENT_MODEL ?? process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id, { subagent: "architecture-verifier", parent: "architecture" }),
  tool: false,
});
