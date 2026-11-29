import { defineAgent } from "eve";

const model =
  process.env.ACCEPTANCE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 7 runs in the ISO Workflows thread: the gate card on the UAT pull
// request is the acceptance decision.
export default defineAgent({
  model,
});
