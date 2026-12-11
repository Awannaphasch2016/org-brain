import { defineAgent } from "eve";
import { DEFAULT_MODEL, harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/uiux.js";

const model =
  process.env.UIUX_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  DEFAULT_MODEL.id;

// UI/UX design on the UI/UX workflow (owner, 2026-12-08): the screens are
// built in one go from the approved web design specification, graded until
// every metric reaches 8 of 10 within three rounds, and handed to the
// person's gate in the project's Slack thread.
export default defineAgent({
  // The step's harness sets the model and reasoning effort
  // (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
});
