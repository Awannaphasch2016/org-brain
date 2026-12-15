// Which phase agent does which step (stage), and back. One map for the web
// views (lib/web-api.mjs) and revision delivery (lib/revision-delivery.mjs).
export const AGENT_STAGE = Object.freeze({ tor: "tor", "project-planner": "project-plan", specification: "srs", architecture: "architecture", planning: "planning", implementation: "implementation", tester: "testing", acceptance: "uat", release: "release", closure: "closure" });

// The phase agent of a stage, or null.
export function agentOfStage(stage) {
  return Object.entries(AGENT_STAGE).find(([, value]) => value === stage)?.[0] ?? null;
}
