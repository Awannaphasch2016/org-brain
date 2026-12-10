import { defineAgent } from "eve";
import { routedModel } from "../../../../../lib/harness-runtime.js";

// The build's independent reviewer (T4). It runs inside the build's own run,
// before the gate card is returned, so the card carries its findings. Hidden
// from the parent model: only open_reviewed_build calls it. Evidence only: it
// never approves, never edits code, and never merges.
export default defineAgent({
  description: "Build reviewer: checks each feature issue's commit against its acceptance line, the SRS requirements, and the architecture's statements, runs the tests, and reports each issue as met, partly met, or not met.",
  model: routedModel(process.env.REVIEWER_AGENT_MODEL ?? process.env.SPECIFICATION_AGENT_MODEL ?? "anthropic/claude-opus-5.5"),
  tool: false,
});
