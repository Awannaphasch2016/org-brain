import { defineAgent } from "eve";

const model =
  process.env.CLOSURE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 9 runs in the ISO Workflows thread: the owner's Approve on the
// closure card closes the project.
export default defineAgent({
  model,
});
