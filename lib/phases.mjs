// The ISO Workflows phase order, in one place. The router (orchestrator.mjs),
// the gate chain (gate-chain.mjs), and the phase hop (phase-hop.mjs) all read
// it. A later phase joins the Slack thread by adding one entry here, with its
// agent, its project.yaml block, its gate stage, and the tool it calls first.
//
// Each entry: id (also the transition's completedStage), title (the step's
// name as people see it in Slack), deliverable (the document a person reviews
// at the step's gate: its path in the project, and its code and name in a
// document id and on the PDF), agent (Eve agent
// folder), block (project.yaml key), stage (gate stage on its card), and
// loader (the tool the hopped session calls first).
export const PHASES = Object.freeze([
  Object.freeze({ id: "tor", title: "TOR", agent: "tor", block: "tor", stage: "tor", loader: "load_tor_workspace", deliverable: Object.freeze({ path: "docs/tor.md", code: "TOR", name: "Terms of Reference" }) }),
  Object.freeze({ id: "project-plan", title: "Project plan", agent: "project-planner", block: "projectPlan", stage: "project-plan", loader: "load_plan_workspace", deliverable: Object.freeze({ path: "docs/project-plan.md", code: "PLAN", name: "Project Plan" }) }),
  Object.freeze({ id: "srs", title: "Requirements (SRS)", agent: "specification", block: "srs", stage: "srs", loader: "load_project", deliverable: Object.freeze({ path: "docs/srs.md", code: "SRS", name: "Software Requirements Specification" }) }),
  Object.freeze({ id: "architecture", title: "Architecture", agent: "architecture", block: "architecture", stage: "architecture", loader: "load_approved_srs", deliverable: Object.freeze({ path: "docs/architecture.md", code: "ARCH", name: "Software Architecture" }) }),
  Object.freeze({ id: "planning", title: "Feature-issue plan", agent: "planning", block: "planning", stage: "planning", loader: "load_approved_architecture", deliverable: Object.freeze({ path: "docs/feature-issues.md", code: "ISSUES", name: "Feature-Issue Plan" }) }),
  Object.freeze({ id: "implementation", title: "Build", agent: "implementation", block: "implementation", stage: "implementation", loader: "load_build_workspace", deliverable: Object.freeze({ path: "docs/implementation-report.md", code: "IMPL", name: "Implementation Report" }) }),
  Object.freeze({ id: "testing", title: "Testing", agent: "tester", block: "testing", stage: "testing", loader: "load_test_workspace", deliverable: Object.freeze({ path: "docs/test-report.md", code: "TEST", name: "Test Report" }) }),
  Object.freeze({ id: "uat", title: "User acceptance (UAT)", agent: "acceptance", block: "uat", stage: "uat", loader: "load_uat_workspace", deliverable: Object.freeze({ path: "docs/uat-report.md", code: "UAT", name: "User Acceptance Test Report" }) }),
  Object.freeze({ id: "release", title: "Release", agent: "release", block: "release", stage: "release", loader: "load_release_workspace", deliverable: Object.freeze({ path: "docs/release-notes.md", code: "REL", name: "Release Notes" }) }),
  Object.freeze({ id: "closure", title: "Closure", agent: "closure", block: "closure", stage: "closure", loader: "load_closure_workspace", deliverable: Object.freeze({ path: "docs/closure-report.md", code: "CLOSE", name: "Project Closure Report" }) }),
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

// The step's name for people, from its gate stage or its agent.
export function stepTitle({ stage = null, agent = null } = {}) {
  const phase = (stage && phaseForStage(stage)) || (agent && phaseForAgent(agent)) || null;
  if (phase) return phase.title;
  return stage === SETUP_STAGE || agent === "tor" ? "Project setup" : "This step";
}

// The document a person reviews at a stage's gate, or null (setup has none).
export function deliverableFor(stage) {
  return phaseForStage(stage)?.deliverable ?? null;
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
