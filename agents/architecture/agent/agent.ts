import { defineAgent } from "eve";
import { harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/architecture.js";

const model =
  process.env.ARCHITECTURE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 4 runs in the karant.ai thread like Phases 1–3: the gate card on
// the pull request is the human approval, so no tool asks a second time.
export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
});
