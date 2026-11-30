import { defineAgent } from "eve";

// Hidden from the parent model (tool: false): only the unit loop calls it.
export default defineAgent({
  description: "Spike verifier: scores a work product against the unit's rubric. It never rewrites the work.",
  model: process.env.SPECIFICATION_AGENT_MODEL ?? "anthropic/claude-opus-5.5",
  tool: false,
});
