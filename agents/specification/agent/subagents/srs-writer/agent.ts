import { defineAgent } from "eve";
import { DEFAULT_MODEL, routedModel } from "../../../../../lib/harness-runtime.js";

// The SRS unit's writer (docs/agent-architecture/srs.md). Hidden from the
// parent model: only the unit loop calls it.
export default defineAgent({
  description: "SRS writer: analyses gaps, asks the person, and drafts or revises the SRS in structure 2.",
  model: routedModel(process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id, { subagent: "srs-writer", parent: "specification" }),
  tool: false,
});
