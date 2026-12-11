import { defineAgent } from "eve";
import { DEFAULT_MODEL, harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/specification.js";

const model = process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id;

export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
  // Omit reasoning so the gateway model keeps its provider default.
  // Claude Opus 5.5 uses adaptive thinking; do not force it off.
});
