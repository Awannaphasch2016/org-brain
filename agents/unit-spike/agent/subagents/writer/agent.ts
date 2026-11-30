import { defineAgent } from "eve";

// Hidden from the parent model (tool: false): only the unit loop calls it.
export default defineAgent({
  description: "Spike writer: writes the unit's work product and revises it from the verifier's findings.",
  model: process.env.SPECIFICATION_AGENT_MODEL ?? "anthropic/claude-opus-5.5",
  tool: false,
});
