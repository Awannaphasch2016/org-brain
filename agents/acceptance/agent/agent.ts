import { defineAgent } from "eve";
import { DEFAULT_MODEL, harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/acceptance.js";

const model =
  process.env.ACCEPTANCE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  DEFAULT_MODEL.id;

// Phase 7 runs in the karant.ai thread: the gate card on the UAT pull
// request is the acceptance decision.
export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
});
