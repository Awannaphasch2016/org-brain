import { defineAgent } from "eve";
import { harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/project-planner.js";

const model = process.env.PROJECT_PLANNER_MODEL ?? process.env.SPECIFICATION_AGENT_MODEL ?? "anthropic/claude-opus-5.5";

export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
});
