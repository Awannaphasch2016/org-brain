// The ISO Workflows phase order, in one place. The router (orchestrator.mjs),
// the gate chain (gate-chain.mjs), and the phase hop (phase-hop.mjs) all read
// it. A later phase joins the Slack thread by adding one entry here, with its
// agent, its project.yaml block, its gate stage, and the tool it calls first.
//
// Each entry: id (also the transition's completedStage), agent (Eve agent
// folder), block (project.yaml key), stage (gate stage on its card), and
// loader (the tool the hopped session calls first).
export const PHASES = Object.freeze([
  Object.freeze({ id: "tor", agent: "tor", block: "tor", stage: "tor", loader: "load_tor_workspace" }),
  Object.freeze({ id: "project-plan", agent: "project-planner", block: "projectPlan", stage: "project-plan", loader: "load_plan_workspace" }),
  Object.freeze({ id: "srs", agent: "specification", block: "srs", stage: "srs", loader: "load_project" }),
  Object.freeze({ id: "architecture", agent: "architecture", block: "architecture", stage: "architecture", loader: "load_approved_srs" }),
  Object.freeze({ id: "planning", agent: "planning", block: "planning", stage: "planning", loader: "load_approved_architecture" }),
  Object.freeze({ id: "implementation", agent: "implementation", block: "implementation", stage: "implementation", loader: "load_build_workspace" }),
  Object.freeze({ id: "testing", agent: "tester", block: "testing", stage: "testing", loader: "load_test_workspace" }),
  Object.freeze({ id: "uat", agent: "acceptance", block: "uat", stage: "uat", loader: "load_uat_workspace" }),
  Object.freeze({ id: "release", agent: "release", block: "release", stage: "release", loader: "load_release_workspace" }),
  Object.freeze({ id: "closure", agent: "closure", block: "closure", stage: "closure", loader: "load_closure_workspace" }),
]);

// Setup is the gate before the first phase. It has no project.yaml block.
export const SETUP_STAGE = "setup";

export const PHASE_BLOCKS = Object.freeze(PHASES.map((phase) => phase.block));

export const PHASE_AGENT_NAMES = Object.freeze([...new Set(PHASES.map((phase) => phase.agent))]);

export function phaseForStage(stage) {
  return PHASES.find((phase) => phase.stage === stage) ?? null;
}

export function phaseForAgent(agent) {
  return PHASES.find((phase) => phase.agent === agent) ?? null;
}

export function blockForStage(stage) {
  return phaseForStage(stage)?.block ?? null;
}

export function loaderForAgent(agent) {
  return phaseForAgent(agent)?.loader ?? null;
}

// The agent that starts after a gate stage is approved: the first phase after
// setup, the next phase after a phase, null after the last, undefined for a
// stage that is not a phase gate.
export function nextAgentAfter(stage) {
  if (stage === SETUP_STAGE) return PHASES[0].agent;
  const index = PHASES.findIndex((phase) => phase.stage === stage);
  if (index < 0) return undefined;
  return PHASES[index + 1]?.agent ?? null;
}

export function isLastPhaseStage(stage) {
  return PHASES.at(-1).stage === stage;
}

// A project state with every phase block at "none".
export function emptyProjectState(projectId) {
  const state = { id: projectId, status: "active" };
  for (const block of PHASE_BLOCKS) state[block] = { status: "none" };
  return state;
}
