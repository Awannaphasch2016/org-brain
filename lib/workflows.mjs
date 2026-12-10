// CD-037 (owner, 2026-12-04 and 2026-12-05): a workflow definition is a
// named, ordered sequence of phases. The phases themselves (lib/phases.mjs)
// are reusable building blocks: each has its agent, its gate, and its
// document. A project names exactly one workflow definition by its stable key:
//   workflowDefinition: prototype
// The definition owns the phase order; the project owns its progress (one
// status block per phase). The router, the gate chain, and the decision
// notice read the order from here.
//
// There is no default definition and no fallback. A project whose key is
// missing or unknown follows nothing: it is routed nowhere, and the thread
// says why (owner, 2026-12-05).
import { ARMS } from "./model-test-arms.mjs";
import { PHASES, SETUP_STAGE, stepById } from "./phases.mjs";

// key: what a project stores, never renamed. title: what people read.
// phases: phase ids from lib/phases.mjs, in the order this workflow runs them.
// revision: the definition's current revision, recorded in a new project's
// project.yaml as workflowRevision; a project keeps the revision it started
// on (EARLIER_REVISIONS). briefFirst: the first step starts from the brief,
// so it is started as soon as Setup has made the project. steps: what is
// different about a step in this definition (as in EARLIER_REVISIONS).
// threadMessageLimit (optional): how many messages of a project's thread
// karant.ai works from; DEFAULT_THREAD_MESSAGE_LIMIT when not set. A thread
// longer than that is said in the thread (lib/thread-reader.mjs).
//
// Owner, 2026-12-09: two UI/UX workflows are offered side by side, so the
// same brief can be designed both ways and the Figma designs compared:
//   uiux-v1  UI/UX v1 (Claude routine): the designer, a Claude Code
//            routine with the Figma connector, draws the screens from the
//            brief (lib/design-runs.mjs). No eve agent runs the step.
//   uiux     UI/UX v2 (Eve): eve agents write the web design specification
//            (SRS) and then design the screens, each graded by independent
//            graders; the graded screens are imported into Figma unchanged
//            (lib/design-runs.mjs, kind "import").
// Both end with the design in Figma, then Release hands it over and Closure
// closes the project.
export const WORKFLOW_DEFINITIONS = Object.freeze({
  iso: Object.freeze({ key: "iso", title: "ISO", phases: Object.freeze(PHASES.map((phase) => phase.id)) }),
  "uiux-v1": Object.freeze({
    key: "uiux-v1",
    title: "UI/UX v1 (Claude routine)",
    briefFirst: false,
    phases: Object.freeze(["uiux", "release", "closure"]),
    steps: Object.freeze({ uiux: Object.freeze({ agent: null, loader: null }) }),
  }),
  // Owner, 2026-12-08: Setup, then the SRS (a web design specification
  // written from the brief), then UI/UX design (the screens designed from the
  // approved specification), then Release and Closure. Both working steps
  // iterate with independent graders until every metric reaches 8 of 10,
  // within three rounds (harness/bindings.mjs). Owner, 2026-12-09: the
  // screens are a Figma design, not a working web UI.
  uiux: Object.freeze({ key: "uiux", title: "UI/UX v2 (Eve)", revision: 2, briefFirst: true, phases: Object.freeze(["srs", "uiux", "release", "closure"]) }),
  prototype: Object.freeze({ key: "prototype", title: "Prototype", phases: Object.freeze(["implementation", "testing"]) }),
  // Owner, 2026-12-10: the UI/UX model test (lib/model-test.mjs). Each runs
  // UI/UX v2's SRS and UI/UX design with one model in every step and
  // subagent (harness/bindings.mjs), and ends once its screens are in Figma:
  // no Release or Closure.
  ...Object.fromEntries(
    ARMS.map((arm) => [arm.workflow, Object.freeze({ key: arm.workflow, title: `UI/UX model test: ${arm.label}`, briefFirst: true, phases: Object.freeze(["srs", "uiux"]) })]),
  ),
  debug: Object.freeze({ key: "debug", title: "Debug", phases: Object.freeze(["implementation"]) }),
});

// Earlier revisions of a definition, for the projects that started on them:
// a project whose project.yaml records no workflowRevision started on
// revision 1. steps: what is different about a step in that revision.
export const EARLIER_REVISIONS = Object.freeze({
  // Owner, 2026-12-06 and 2026-12-08 (plan #347): the first UI/UX workflow
  // started at UI/UX design, drawn in Figma from the brief by the designer
  // (lib/design-runs.mjs), which no eve agent runs.
  uiux: Object.freeze({
    1: Object.freeze({ briefFirst: false, phases: Object.freeze(["uiux", "release", "closure"]), steps: Object.freeze({ uiux: Object.freeze({ agent: null, loader: null }) }) }),
  }),
});

// The revision of its definition a project follows: the one its project.yaml
// records, else 1. A definition without revisions is always revision 1.
export function revisionOf(project) {
  const recorded = Number(project?.workflowRevision);
  return Number.isInteger(recorded) && recorded >= 1 ? recorded : 1;
}

// What a phase reads from the phases before it: the approval its loader
// checks, and the documents it reads. A definition that does not run those
// phases must be given them (a seed, or another input). Described only where
// it has been verified against the phase's loader (implementation:
// agents/implementation/agent/tools/load_build_workspace.ts).
export const PHASE_INPUTS = Object.freeze({
  implementation: Object.freeze({ approved: Object.freeze(["planning"]), documents: Object.freeze(["docs/feature-issues.md", "docs/architecture.md", "docs/srs.md"]) }),
  // agents/uiux/agent/tools/load_uiux_workspace.ts
  uiux: Object.freeze({ approved: Object.freeze(["srs"]), documents: Object.freeze(["docs/srs.md", "docs/brief.md"]) }),
});

// The five projects that were created before workflow definitions existed.
// Their definition was assigned by the owner when this list was reviewed and
// merged (owner, 2026-12-05: "record it in the pull request; my merge is the
// choice"). Each had approved steps that only the ISO definition contains.
// Their project.yaml files are left untouched; the project registry takes
// this over when it exists. No other project may be added here: a new
// project records its definition when it is created.
export const ASSIGNED_BEFORE_DEFINITIONS = Object.freeze({
  "task-tracker-lite": "iso",
  "task-tracker-lite-3": "iso",
  "task-tracker-lite-1506": "iso",
  "task-tracker-lite-1675": "iso",
  "task-tracker-lite-7655": "iso",
});

export function isDefinitionKey(key) {
  return typeof key === "string" && Object.hasOwn(WORKFLOW_DEFINITIONS, key);
}

// { key, title, revision, briefFirst, phases: [phase entries from
// lib/phases.mjs, in the order of the revision the project follows] } for a
// project state (a parsed project.yaml), or null when the project names no
// valid definition.
export function definitionOf(project) {
  const key = project?.workflowDefinition ?? ASSIGNED_BEFORE_DEFINITIONS[project?.id];
  if (!isDefinitionKey(key)) return null;
  const definition = WORKFLOW_DEFINITIONS[key];
  const current = definition.revision ?? 1;
  const revision = Math.min(revisionOf(project), current);
  const earlier = revision < current ? EARLIER_REVISIONS[key]?.[revision] ?? null : null;
  const followed = earlier ?? definition;
  const phases = followed.phases.map((id) => {
    const step = stepById(id);
    const changed = followed.steps?.[id];
    return changed && step ? Object.freeze({ ...step, ...changed }) : step;
  });
  return { key: definition.key, title: definition.title, revision, briefFirst: followed.briefFirst === true, phases, threadMessageLimit: threadMessageLimitOf(definition) };
}

// Owner, 2026-12-09: most project threads stay under 200 messages.
export const DEFAULT_THREAD_MESSAGE_LIMIT = 200;

// The thread message limit of a definition (or of its key).
export function threadMessageLimitOf(definition) {
  const found = typeof definition === "string" ? WORKFLOW_DEFINITIONS[definition] : definition;
  const limit = Number(found?.threadMessageLimit);
  return Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_THREAD_MESSAGE_LIMIT;
}

// Whether a new project of this definition starts with the designer: its
// first step is UI/UX design, which no eve agent runs (UI/UX v1). The
// designer is started as soon as Setup has made the project.
export function startsWithDesigner(key) {
  if (!isDefinitionKey(key)) return false;
  const first = definitionOf({ workflowDefinition: key, workflowRevision: WORKFLOW_DEFINITIONS[key].revision ?? 1 })?.phases[0];
  return first?.id === "uiux" && !first.agent;
}

// The agent that starts after a gate stage in the project's workflow: its
// first phase after setup, the next phase after a phase, null after its last,
// undefined for a stage that is not one of its gates or for a project without
// a definition.
export function nextAgentIn(project, stage) {
  const definition = definitionOf(project);
  if (!definition) return undefined;
  if (stage === SETUP_STAGE) return definition.phases[0]?.agent ?? null;
  const index = definition.phases.findIndex((phase) => phase.stage === stage);
  if (index < 0) return undefined;
  return definition.phases[index + 1]?.agent ?? null;
}

export function isLastStageIn(project, stage) {
  return definitionOf(project)?.phases.at(-1)?.stage === stage;
}

// What the thread says about a project that follows nothing.
export function unassignedText(projectId) {
  return `Project \`${projectId}\` names no valid workflow definition, so nothing is started for it. Its project.yaml needs a \`workflowDefinition\` entry with one of: ${Object.keys(WORKFLOW_DEFINITIONS).join(", ")}.`;
}

// The project.yaml lines that name a project's definition and the revision
// it starts on, and for a project whose earlier phases were supplied, what
// supplied them.
export function definitionYaml({ key, seed = null }) {
  if (!isDefinitionKey(key)) throw new Error(`unknown workflow definition: ${key}`);
  const lines = [`workflowDefinition: ${key}`];
  if (WORKFLOW_DEFINITIONS[key].revision) lines.push(`workflowRevision: ${WORKFLOW_DEFINITIONS[key].revision}`);
  if (seed) lines.push("seed:", `  project: ${seed.project}`, `  commit: ${seed.commit}`);
  return `${lines.join("\n")}\n`;
}

// CD-045: the gate stages of a workflow definition that a person decides:
// one per phase. Approvers are named for each of these.
// Owner, 2026-12-06 (plan #347): Setup is not one of them. It ends when the
// project is created and nobody approves it (lib/project-start.mjs). A setup
// card of a project made before that is still decided by whoever was named
// for it then.
export function approvableStages(key) {
  const definition = WORKFLOW_DEFINITIONS[key];
  if (!definition) return [];
  return definition.phases.map((id) => stepById(id)?.stage).filter(Boolean);
}
