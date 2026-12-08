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
//   remove          { profiles, instructions, skills, subagents } inherited from earlier layers
// Steps are the phase ids in lib/phases.mjs; an agent that is not a phase
// (reviewer, change-control) is a step named after its agent. After a change,
// run `pnpm prepare:harness` and commit what it writes.
export default {
  all: {
    profiles: ["phase-agent"],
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
    release: { skills: ["prepare-delivery"] },
    closure: { skills: ["write-closure-report"] },
    // Not phases: they never write to the Slack thread as a phase does.
    reviewer: { remove: { profiles: ["phase-agent"] } },
    "change-control": { skills: ["review-change"], remove: { profiles: ["phase-agent"] } },
  },
  workflowSteps: {},
};
