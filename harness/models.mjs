// Model aliases for the agent harness (harness/README.md). A binding or a
// subagent names a model by alias ("opus") or by AI Gateway id
// ("anthropic/claude-opus-5.5"). Change an alias here to move every step and
// subagent that uses it to another model at once.
export default {
  // The default model and its reasoning effort. Owner, 2026-12-11: DeepSeek
  // V4.1 Flash at high reasoning effort, as it ran in the UI/UX model test
  // (#426); Claude Opus 5.5, the default before, costs too much.
  //   - harness/bindings.mjs sets it, in its all layer, for every step's
  //     agent and every harness subagent.
  //   - lib/harness.mjs (DEFAULT_MODEL) gives it to the fixed subagents
  //     (srs-writer, srs-verifier, architecture-writer, architecture-verifier,
  //     build-reviewer) and to an agent whose step sets no model, unless an
  //     environment setting such as SPECIFICATION_AGENT_MODEL names another.
  default: { id: "deepseek", reasoning: "high" },
  aliases: {
    opus: "anthropic/claude-opus-5.5",
    sonnet: "anthropic/claude-sonnet-5.5",
    haiku: "anthropic/claude-haiku-5.5",
    // Owner, 2026-12-10: the UI/UX design step's model, chosen by the UI/UX
    // model test (#426): the best design grade at a sixth of Haiku's cost.
    deepseek: "deepseek/deepseek-v4.1-flash-1017",
  },
};
