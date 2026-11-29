import { defineAgent } from "eve";

const model =
  process.env.PLANNING_AGENT_MODEL ??
  process.env.SPECIFICATION_AGENT_MODEL ??
  "anthropic/claude-opus-5.5";

// Phase 4b runs in the ISO Workflows thread: the gate card on the plan pull
// request is the human approval. Creating GitHub issues is a separate write
// outside the repository, so it still asks.
export default defineAgent({
  model,
  approval: ({ toolName }) => (toolName === "create_github_issues" ? "user-approval" : undefined),
});
