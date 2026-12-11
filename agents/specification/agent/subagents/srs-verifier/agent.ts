import { defineAgent } from "eve";
import { DEFAULT_MODEL, routedModel } from "../../../../../lib/harness-runtime.js";

// The SRS unit's independent verifier. It scores the rubric and never
// rewrites the SRS. Hidden from the parent model: only the unit loop calls it.
export default defineAgent({
  description: "SRS verifier: scores an SRS draft against the verification rubric, with evidence and classed findings.",
  model: routedModel(process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id, { subagent: "srs-verifier", parent: "specification" }),
  tool: false,
});
