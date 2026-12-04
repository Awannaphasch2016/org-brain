// CD-037 (owner, 2026-12-04): a workflow is a named sequence of phases. The
// phases themselves (lib/phases.mjs) are building blocks: each has its agent,
// its gate, and its document. The workflow a project follows decides which
// phases run and in what order; the router, the gate chain, and the decision
// notice read the sequence from here instead of from one fixed list.
//
// A project records its workflow in project.yaml:
//   workflow:
//     name: debug
//     phases:
//       - implementation
// A project without the entry follows the ISO workflow.
import { PHASES, SETUP_STAGE } from "./phases.mjs";

const ALL = Object.freeze(PHASES.map((phase) => phase.id));

// phases: the workflow's sequence, or null when each run chooses its own.
// choices: the phases a run may choose from.
export const WORKFLOWS = Object.freeze({
  // The full sequence; every phase is mandatory.
  iso: Object.freeze({ name: "iso", title: "ISO workflow", phases: ALL, choices: ALL }),
  // Defined, not startable yet: what supplies the plan and the architecture
  // when nobody wrote them is still to be decided.
  prototype: Object.freeze({ name: "prototype", title: "Prototype workflow", phases: Object.freeze(["implementation", "testing"]), choices: Object.freeze(["implementation", "testing"]) }),
  // Selected phases, run on their own or in sequence, from the state of an
  // existing project. Only phases whose inputs are described below can be chosen.
  debug: Object.freeze({ name: "debug", title: "Debug workflow", phases: null, choices: Object.freeze(["implementation"]) }),
});

export const DEFAULT_WORKFLOW = "iso";

// What a phase reads from the phases before it: the approval its loader
// checks, and the documents it reads. A workflow that skips the phases that
// normally produce these must supply them. Described only where it has been
// verified against the phase's loader (implementation:
// agents/implementation/agent/tools/load_build_workspace.ts).
export const PHASE_INPUTS = Object.freeze({
  implementation: Object.freeze({ approved: Object.freeze(["planning"]), documents: Object.freeze(["docs/feature-issues.md", "docs/architecture.md", "docs/srs.md"]) }),
});

function inOrder(ids) {
  return PHASES.filter((phase) => ids.includes(phase.id));
}

// The phases chosen for a run of a workflow, checked. Throws with the reason.
export function chosenPhases(name, phases) {
  const workflow = WORKFLOWS[name];
  if (!workflow) throw new Error(`unknown workflow: ${name}`);
  if (workflow.phases) return [...workflow.phases];
  const ids = [...new Set((phases ?? []).map(String))];
  if (ids.length === 0) throw new Error(`the ${workflow.title} needs at least one phase`);
  for (const id of ids) {
    if (!workflow.choices.includes(id)) throw new Error(`the ${workflow.title} cannot run ${id} yet`);
    if (!PHASE_INPUTS[id]) throw new Error(`the inputs of ${id} are not described yet`);
  }
  return inOrder(ids).map((phase) => phase.id);
}

// { name, title, phases: [phase entries from lib/phases.mjs, in order] } for a
// project state (a parsed project.yaml). Anything unreadable is the ISO
// workflow, so a damaged entry can never skip a phase.
export function workflowOf(project) {
  const entry = project?.workflow;
  const name = typeof entry?.name === "string" && WORKFLOWS[entry.name] ? entry.name : DEFAULT_WORKFLOW;
  const workflow = WORKFLOWS[name];
  let ids = workflow.phases;
  if (!ids) {
    try {
      ids = chosenPhases(name, Array.isArray(entry?.phases) ? entry.phases : []);
    } catch {
      return { name: DEFAULT_WORKFLOW, title: WORKFLOWS.iso.title, phases: [...PHASES] };
    }
  }
  return { name, title: workflow.title, phases: inOrder(ids) };
}

// The agent that starts after a gate stage in the project's workflow: the
// workflow's first phase after setup, the next phase after a phase, null
// after its last, undefined for a stage that is not one of its gates.
export function nextAgentIn(project, stage) {
  const { phases } = workflowOf(project);
  if (stage === SETUP_STAGE) return phases[0]?.agent ?? null;
  const index = phases.findIndex((phase) => phase.stage === stage);
  if (index < 0) return undefined;
  return phases[index + 1]?.agent ?? null;
}

export function isLastStageIn(project, stage) {
  return workflowOf(project).phases.at(-1)?.stage === stage;
}

// The project.yaml entry for a run that chose its workflow.
export function workflowYaml({ name, phases, seededFrom = null }) {
  const lines = ["workflow:", `  name: ${name}`, "  phases:", ...chosenPhases(name, phases).map((id) => `    - ${id}`)];
  if (seededFrom) lines.push("  seededFrom:", `    project: ${seededFrom.project}`, `    commit: ${seededFrom.commit}`);
  return `${lines.join("\n")}\n`;
}
