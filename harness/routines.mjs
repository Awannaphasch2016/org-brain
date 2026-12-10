// The Claude Code routines Karant can start for a step whose harness sets
// execution.mechanism "claude-harness" (harness/bindings.mjs;
// docs/agent-architecture/subagent-execution.md). A routine is a Claude Code
// task on the owner's account that runs in Anthropic's cloud with the
// connectors the owner gave it; Karant starts it on demand and it reports
// back to Karant. A routine may set:
//   description  what it does, for the people who read this file
//   env          the prefix of its environment variables: <env>_TASK holds
//                its id and <env>_TOKEN its start token. The owner sets both
//                in Vercel; this file only names them and holds no value.
//   connectors   the connectors the routine needs on its own account
// After a change, run `pnpm prepare:harness` and commit what it writes.
export default {
  designer: {
    description: "Karant designer: draws a project's UI/UX design in Figma from its brief and reports the design to Karant (lib/design-runs.mjs).",
    env: "KARANT_DESIGNER",
    connectors: ["figma"],
  },
  "step-runner": {
    description: "Karant step runner: does one step of an ISO project from the inputs Karant gives it (the step's instructions, skills and the project's files), asks its questions through Karant, and reports the files it wrote (lib/step-runs.mjs, docs/agent-architecture/iso-step-runner.md).",
    env: "KARANT_STEP_RUNNER",
    connectors: [],
  },
};
