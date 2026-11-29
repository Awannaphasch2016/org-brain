import { defineAgent } from "eve";

const model =
  process.env.ARCHITECTURE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 4 runs in the ISO Workflows thread like Phases 1–3: the gate card on
// the pull request is the human approval, so no tool asks a second time.
export default defineAgent({
  model,
});
