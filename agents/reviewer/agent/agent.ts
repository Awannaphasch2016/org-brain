import { defineAgent } from "eve";
import { harnessModel } from "../../../lib/harness-runtime.js";
import { HARNESS } from "../../../generated/harness/reviewer.js";

const model =
  process.env.REVIEWER_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Evidence only: the Reviewer Agent reads a build pull request, runs its
// tests, and posts one review comment. It never approves, requests changes,
// edits code, or merges. The owner's Slack Approve is the only approval.
export default defineAgent({
  // The step's harness may set the model and reasoning effort for the project's
  // workflow (harness/bindings.mjs); otherwise this agent's default applies.
  model: harnessModel(HARNESS, model),
});
