import { defineAgent } from "eve";

const model =
  process.env.RELEASE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 8 runs in the ISO Workflows thread: the gate card on the delivery pull
// request is the human approval. Nothing is deployed.
export default defineAgent({
  model,
});
