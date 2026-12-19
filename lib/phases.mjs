// The karant.ai phase order, in one place. The router (orchestrator.mjs),
// the gate chain (gate-chain.mjs), and the phase hop (phase-hop.mjs) all read
// it. A later phase joins the Slack thread by adding one entry here, with its
// agent, its project.yaml block, its gate stage, and the tool it calls first.
//
// Each entry: id (also the transition's completedStage), title (the step's
// name as people see it in Slack), group (the phase name the step is listed
// under, owner 2026-12-06: plan #347), deliverable (the document a person reviews
// at the step's gate: its path in the project, and its code and name in a
// document id and on the PDF), agent (Eve agent
// folder), block (project.yaml key), stage (gate stage on its card), web (the
// step's short key in the web API and org-brain-ui, StepKey), and loader (the
// tool the hopped session calls first).
export const PHASES = Object.freeze([
  Object.freeze({ id: "tor", group: "Initiation", title: "TOR", agent: "tor", block: "tor", stage: "tor", web: "tor", loader: "load_tor_workspace", deliverable: Object.freeze({ path: "docs/tor.md", code: "TOR", name: "Terms of Reference" }) }),
  Object.freeze({ id: "project-plan", group: "Initiation", title: "Project plan", agent: "project-planner", block: "projectPlan", stage: "project-plan", web: "plan", loader: "load_plan_workspace", deliverable: Object.freeze({ path: "docs/project-plan.md", code: "PLAN", name: "Project Plan" }) }),
  Object.freeze({ id: "srs", group: "Requirements", title: "Requirements (SRS)", agent: "specification", block: "srs", stage: "srs", web: "srs", loader: "load_project", deliverable: Object.freeze({ path: "docs/srs.md", code: "SRS", name: "Software Requirements Specification" }) }),
  Object.freeze({ id: "architecture", group: "Design", title: "Architecture", agent: "architecture", block: "architecture", stage: "architecture", web: "arc", loader: "load_approved_srs", deliverable: Object.freeze({ path: "docs/architecture.md", code: "ARCH", name: "Software Architecture" }) }),
  Object.freeze({ id: "planning", group: "Implementation", title: "Feature-issue plan", agent: "planning", block: "planning", stage: "planning", web: "iss", loader: "load_approved_architecture", deliverable: Object.freeze({ path: "docs/feature-issues.md", code: "ISSUES", name: "Feature-Issue Plan" }) }),
  Object.freeze({ id: "implementation", group: "Implementation", title: "Build", agent: "implementation", block: "implementation", stage: "implementation", web: "bld", loader: "load_build_workspace", deliverable: Object.freeze({ path: "docs/implementation-report.md", code: "IMPL", name: "Implementation Report" }) }),
  Object.freeze({ id: "testing", group: "Testing", title: "Testing", agent: "tester", block: "testing", stage: "testing", web: "tst", loader: "load_test_workspace", deliverable: Object.freeze({ path: "docs/test-report.md", code: "TEST", name: "Test Report" }) }),
  Object.freeze({ id: "uat", group: "Acceptance", title: "User acceptance (UAT)", agent: "acceptance", block: "uat", stage: "uat", web: "uat", loader: "load_uat_workspace", deliverable: Object.freeze({ path: "docs/uat-report.md", code: "UAT", name: "User Acceptance Test Report" }) }),
  Object.freeze({ id: "release", group: "Release", title: "Release", agent: "release", block: "release", stage: "release", web: "rel", loader: "load_release_workspace", deliverable: Object.freeze({ path: "docs/release-notes.md", code: "REL", name: "Release Notes" }) }),
  Object.freeze({ id: "closure", group: "Closure", title: "Closure", agent: "closure", block: "closure", stage: "closure", web: "cls", loader: "load_closure_workspace", deliverable: Object.freeze({ path: "docs/closure-report.md", code: "CLOSE", name: "Project Closure Report" }) }),
]);

// Steps that only other workflows run. They are steps like any other (an
// agent, a gate, a block, a document), but they are not in PHASES, which
// stays the list of the phases the ISO workflow runs.
// UI/UX design (owner, 2026-12-08): the uiux agent builds the screens as a
// working web UI from the approved web design specification (the UI/UX
// workflow's SRS). Projects that started on the first revision of the UI/UX
// workflow still have their design drawn in Figma by the designer
// (lib/workflows.mjs EARLIER_REVISIONS, lib/design-runs.mjs).
export const EXTRA_STEPS = Object.freeze([
  Object.freeze({ id: "uiux", group: "Design", title: "UI/UX design", agent: "uiux", block: "uiux", stage: "uiux", loader: "load_uiux_workspace", deliverable: Object.freeze({ path: "docs/uiux-design.md", code: "UIUX", name: "UI/UX Design" }) }),
]);

// Every step, in the order people read them: UI/UX design comes before
// Architecture, at the start of Design.
export const ALL_STEPS = Object.freeze([...PHASES.slice(0, 3), ...EXTRA_STEPS, ...PHASES.slice(3)]);

// Setup is the gate before the first phase. It has no project.yaml block.
export const SETUP_STAGE = "setup";

// Plan #347: the steps are listed under phase names, in this order. Setup is
// the first step of Initiation.
export const SETUP_GROUP = "Initiation";
export const PHASE_GROUPS = Object.freeze([...new Set([SETUP_GROUP, ...PHASES.map((phase) => phase.group)])]);

// The phase name a gate stage is listed under, or null for a stage that is
// not one of the steps.
export function groupOf(stage) {
  if (stage === SETUP_STAGE) return SETUP_GROUP;
  return ALL_STEPS.find((phase) => phase.stage === stage)?.group ?? null;
}

// [{ group, stages: [stage] }] for a list of gate stages, in the order given,
// one entry per phase name.
export function groupedStages(stages) {
  const out = [];
  for (const stage of stages ?? []) {
    const group = groupOf(stage);
    if (!group) continue;
    const last = out.at(-1);
    if (last?.group === group) last.stages.push(stage);
    else out.push({ group, stages: [stage] });
  }
  return out;
}

// The web API's step keys (org-brain-ui StepKey), by gate stage: derived from
// PHASES, never copied (plan W2-4). A step without one (UI/UX design) keeps
// its stage as its key.
export const STEP_KEYS = Object.freeze(Object.fromEntries(PHASES.map((phase) => [phase.stage, phase.web])));

export const PHASE_BLOCKS = Object.freeze(PHASES.map((phase) => phase.block));

// Every agent that runs a step, the ISO phases' first.
export const PHASE_AGENT_NAMES = Object.freeze([...new Set([...PHASES, ...EXTRA_STEPS].map((phase) => phase.agent).filter(Boolean))]);

// Any step by its gate stage, external ones included.
export function phaseForStage(stage) {
  return ALL_STEPS.find((phase) => phase.stage === stage) ?? null;
}

// Any step by its id.
export function stepById(id) {
  return ALL_STEPS.find((phase) => phase.id === id) ?? null;
}

// A step by the agent that runs it. A step without an agent is never found.
export function phaseForAgent(agent) {
  if (!agent) return null;
  return ALL_STEPS.find((phase) => phase.agent === agent) ?? null;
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

// Whether the phase agent `agent` does the step `stage`, so a question it
// asked belongs to that step (a delegate agent's answer, review of #592).
export function askedByStep(agent, stage) {
  return ALL_STEPS.some((step) => step.agent === agent && step.stage === stage);
}
