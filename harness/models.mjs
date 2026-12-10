// Model aliases for the agent harness (harness/README.md). A binding or a
// subagent names a model by alias ("opus") or by AI Gateway id
// ("anthropic/claude-opus-5.5"). Change an alias here to move every step and
// subagent that uses it to another model at once.
export default {
  aliases: {
    opus: "anthropic/claude-opus-5.5",
    sonnet: "anthropic/claude-sonnet-5.5",
    haiku: "anthropic/claude-haiku-5.5",
    // Owner, 2026-12-10: the UI/UX design step's model, chosen by the UI/UX
    // model test (#426): the best design grade at a sixth of Haiku's cost.
    deepseek: "deepseek/deepseek-v4.1-flash-1017",
  },
};
