import { defineAgent } from "eve";
import { DEFAULT_MODEL, harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/planning.js";

const model =
  process.env.PLANNING_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  DEFAULT_MODEL.id;

// Phase 4b runs in the karant.ai thread: the gate card on the plan pull
// request is the human approval. Creating GitHub issues is a separate write
// outside the repository, so it still asks.
export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
  approval: ({ toolName }) => (toolName === "create_github_issues" ? "user-approval" : undefined),
});
