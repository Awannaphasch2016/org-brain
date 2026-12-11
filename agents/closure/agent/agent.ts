import { defineAgent } from "eve";
import { DEFAULT_MODEL, harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/closure.js";

const model =
  process.env.CLOSURE_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  DEFAULT_MODEL.id;

// Phase 9 runs in the karant.ai thread: the owner's Approve on the
// closure card closes the project.
export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
});
