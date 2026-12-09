// Named bundles of harness components (harness/README.md). A binding that
// names a profile gets all of its instructions, skills and subagents; a later
// binding can remove the whole profile ("remove: { profiles: [...] }") or
// any one component of it.
export default {
  // What every karant.ai phase agent shares: how to write to people in the
  // Slack thread, and the check that keeps each reply readable on its own.
  // Moved here from packages/iso-agent-shared (owner, 2026-12-08).
  "phase-agent": {
    description: "Writing to people in the Slack thread, with the self-contained message check.",
    instructions: ["slack-writing"],
    skills: ["self-contained-message"],
  },
  // The owner's team setup from uiux-workflow-experiments: an Opus lead that
  // keeps the plan and the review, routes small mechanical work to
  // haiku-coder and larger work to sonnet-coder to save tokens, and improves
  // work with graders through the grade-refine loop.
  "web-team": {
    description: "Opus lead with Haiku and Sonnet coders (token optimization) and the grade-refine loop.",
    instructions: ["team-lead", "karant-team"],
    skills: ["grade-refine-loop"],
    subagents: ["haiku-coder", "sonnet-coder"],
  },
};
