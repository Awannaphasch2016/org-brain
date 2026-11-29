import { defineAgent } from "eve";

const model =
  process.env.TESTER_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 6 runs in the ISO Workflows thread: the gate card on the test pull
// request is the human approval.
export default defineAgent({
  model,
});
