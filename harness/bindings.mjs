// Which harness each workflow step runs with (harness/README.md). Layers
// apply in this order, each adding to, removing from, or replacing what the
// one before it set:
//   all -> workflows[<workflow>] -> steps[<step>] -> workflowSteps["<workflow>/<step>"]
// and then the same four layers from harness/organizations/<org-key>.mjs for
// the project's organisation. A layer may set:
//   core            an instruction fragment that replaces the step's own core
//                   instructions (agents/<agent>/agent/core.md); "@step" restores them
//   profiles        bundles from harness/profiles.mjs
//   instructions    fragments from harness/instructions/, added after the core
//   skills          skills from harness/skills/
//   subagents       subagents from harness/subagents/
//   model           { id: alias or gateway id, reasoning } for the step's agent
//   subagentModels  { <subagent>: { id, reasoning } }
//   loop            { grader, graders, threshold, maxRounds } for the grade-refine loop
//   execution       { mechanism, claudeHarness: { routine } }: how the step's team runs,
//                   "eve-agent" (Karant's Eve workflow, each subagent an Eve agent)
//                   or "claude-harness" (a routine from harness/routines.mjs runs the
//                   lead and its subagents in Claude Code). A mechanism a step's run is
//                   not built for fails the build (docs/agent-architecture/subagent-execution.md)
//   remove          { profiles, instructions, skills, subagents } inherited from earlier layers
// Steps are the phase ids in lib/phases.mjs; an agent that is not a phase
// (reviewer, change-control) is a step named after its agent. After a change,
// run `pnpm prepare:harness` and commit what it writes.
export default {
  all: {
    profiles: ["phase-agent"],
    // Every step's team runs as Eve agents unless a later layer says
    // otherwise.
    execution: { mechanism: "eve-agent" },
  },
  workflows: {},
  steps: {
    tor: { skills: ["analyze-tor-intake", "draft-tor", "elicit-tor", "interview-tor", "revise-tor"] },
    "project-plan": { skills: ["ask-estimates", "draft-plan", "record-client-feedback", "revise-plan"] },
    srs: { skills: ["elicit-requirements", "generate-srs", "map-tor-analysis"] },
    architecture: { skills: ["draft-architecture"] },
    planning: { skills: ["draft-issues"] },
    implementation: { skills: ["implement-issue"] },
    testing: { skills: ["write-system-tests"] },
    uat: { skills: ["evaluate-acceptance"] },
    // UI/UX design (UI/UX v2 workflow): an Opus lead at high reasoning
    // effort designs the screens with the Haiku and Sonnet coders
    // (web-team), and its run grades them with three Figma design graders
    // (run_uiux_build). Owner, 2026-12-09: the screens are a Figma design,
    // so they are graded as a design, not as a working app.
    uiux: {
      profiles: ["web-team"],
      subagents: ["figma-design-grader"],
      model: { id: "opus", reasoning: "high" },
      subagentModels: { "figma-design-grader": { id: "opus", reasoning: "high" } },
      loop: { grader: "figma-design-grader" },
    },
    release: { skills: ["prepare-delivery"] },
    closure: { skills: ["write-closure-report"] },
    // Not phases: they never write to the Slack thread as a phase does.
    reviewer: { remove: { profiles: ["phase-agent"] } },
    "change-control": { skills: ["review-change"], remove: { profiles: ["phase-agent"] } },
  },
  workflowSteps: {
    // The SRS of the UI/UX workflow is a web design specification written
    // from the brief, not an ISO SRS from a TOR: its own core replaces the
    // agent's, the ISO SRS skills go, and an Opus lead at high reasoning
    // effort writes it with the Haiku and Sonnet coders (web-team). Its run
    // grades it with three web design specification graders
    // (run_web_design_spec_loop).
    "uiux/srs": {
      core: "web-design-spec-lead",
      profiles: ["web-team"],
      skills: ["web-design-spec"],
      subagents: ["web-design-spec-grader"],
      model: { id: "opus", reasoning: "high" },
      subagentModels: { "web-design-spec-grader": { id: "opus", reasoning: "high" } },
      loop: { grader: "web-design-spec-grader" },
      remove: { skills: ["elicit-requirements", "generate-srs", "map-tor-analysis"] },
    },
  },
};
