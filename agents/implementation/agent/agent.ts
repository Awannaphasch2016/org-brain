import { defineAgent } from "eve";

const model =
  process.env.IMPLEMENTATION_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 5 runs in the ISO Workflows thread: the gate card on the build pull
// request is the human approval, so no tool asks a second time.
export default defineAgent({
  model,
});
