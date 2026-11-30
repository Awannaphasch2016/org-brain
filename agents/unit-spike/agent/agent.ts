import { defineAgent } from "eve";

const model = process.env.SPECIFICATION_AGENT_MODEL ?? "anthropic/claude-opus-5.5";

// SPIKE (temporary): proves that one Eve agent can run a writer and an
// independent verifier as declared subagents through the shared unit loop
// (lib/intelligent-unit.mjs). Removal: delete agents/unit-spike/ once the SRS
// step runs on the loop, or the spike shows the design does not work.
export default defineAgent({
  model,
});
