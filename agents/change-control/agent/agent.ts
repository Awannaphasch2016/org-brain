import { defineAgent } from "eve";
import { DEFAULT_MODEL, harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/change-control.js";

const model =
  process.env.CHANGE_CONTROL_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  DEFAULT_MODEL.id;

export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
  approval: ({ toolName }) => {
    if (toolName === "create_change_pull_request" || toolName === "record_change_baseline") {
      return "user-approval";
    }
    return undefined;
  },
});
