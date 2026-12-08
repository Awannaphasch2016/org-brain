import { defineAgent } from "eve";
import { harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/release.js";

const model =
  process.env.RELEASE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 8 runs in the karant.ai thread: the gate card on the delivery pull
// request is the human approval. Nothing is deployed.
export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
});
