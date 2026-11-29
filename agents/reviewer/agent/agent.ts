import { defineAgent } from "eve";

const model =
  process.env.REVIEWER_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Evidence only: the Reviewer Agent reads a build pull request, runs its
// tests, and posts one review comment. It never approves, requests changes,
// edits code, or merges. The owner's Slack Approve is the only approval.
export default defineAgent({
  model,
});
