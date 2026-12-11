import { defineAgent } from "eve";
import { DEFAULT_MODEL, routedModel } from "../../../../../lib/harness-runtime.js";

// The architecture unit's writer (docs/agent-architecture/architecture.md).
// Hidden from the parent model: only the unit loop calls it.
export default defineAgent({
  description: "Architecture writer: asks the person for the technology decisions and drafts or revises the architecture in structure 2.",
  model: routedModel(process.env.ARCHITECTURE_AGENT_MODEL ?? process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id, { subagent: "architecture-writer", parent: "architecture" }),
  tool: false,
});
