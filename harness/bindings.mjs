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
//   responsibilities  what the step answers for under the company's standard:
//                   names from harness/responsibilities.mjs (lib/standards.mjs)
//   domain          its context, from harness/domains.mjs: requirements it adds
//   formats         the output formats it writes its documents in, from
//                   harness/formats/: each lays out the work products it covers
//   requirementsTo  who is told the requirements it answers for, once the
//                   baseline standard is approved: "agent" (the step's agent,
//                   in its instructions, and a writer its run starts) and
//                   "grader" (the graders of its documents); null: no one
//   remove          { profiles, instructions, skills, subagents, responsibilities }
//                   inherited from earlier layers
// Steps are the phase ids in lib/phases.mjs; an agent that is not a phase
// (reviewer, change-control) is a step named after its agent. After a change,
// run `pnpm prepare:harness` and commit what it writes.
//
// responsibilities, domain and formats leave the step's team as it is: they
// say which requirements of the standard in harness/baseline.mjs the step
// answers for, and where its documents meet them (harness/standards-resolved.md).
// requirementsTo tells them to the step's agent and graders, but only once
// the standard's status is "approved": while it is a draft, no agent is told
// any of it. The mapping of the ISO workflow onto ISO/IEC 29110 is a starting
// point (owner, 2026-12-09), to be checked with the catalogue.
import { ARMS, testModelId } from "../lib/model-test-arms.mjs";
import MODELS from "./models.mjs";

// The UI/UX web design specification's settings, shared by UI/UX v2 and the
// UI/UX model test's workflows.
const WEB_DESIGN_SPEC = {
  core: "web-design-spec-lead",
  profiles: ["web-team"],
  skills: ["web-design-spec"],
  subagents: ["web-design-spec-grader"],
  loop: { grader: "web-design-spec-grader" },
  domain: "web-app",
  formats: ["web-design-spec"],
  remove: { skills: ["elicit-requirements", "generate-srs", "map-tor-analysis"] },
};

// Owner, 2026-12-10: the UI/UX model test (lib/model-test.mjs). Each of its
// workflows runs UI/UX v2's two steps with one model for the step's agent
// and for every subagent either step may open (the coders of web-team and
// the step's grader), at the arm's reasoning effort.
const TEST_SUBAGENTS = ["haiku-coder", "sonnet-coder", "web-design-spec-grader", "figma-design-grader"];
function armModels(arm) {
  const model = { id: testModelId(arm), reasoning: arm.reasoning };
  return { model, subagentModels: Object.fromEntries(TEST_SUBAGENTS.map((name) => [name, { ...model }])) };
}
const MODEL_TEST_STEPS = Object.fromEntries(
  ARMS.flatMap((arm) => [
    [`${arm.workflow}/srs`, { ...WEB_DESIGN_SPEC, ...armModels(arm) }],
    [`${arm.workflow}/uiux`, armModels(arm)],
  ]),
);

// Owner, 2026-12-11: the default model of harness/models.mjs, DeepSeek V4.1
// Flash at high reasoning effort, is the model of every step's agent and of
// every subagent, after it won the UI/UX model test (#426). Steps that run
// on a Claude Code routine (execution "claude-harness") keep Claude: a
// routine runs only Claude models, so those steps set no model of their own.
const DEFAULT_MODEL = Object.freeze({ ...MODELS.default });
const SUBAGENT_NAMES = ["code-grader", "figma-design-grader", "haiku-coder", "sonnet-coder", "srs-grader", "web-design-spec-grader"];
const CLAUDE_HARNESS = { model: null, execution: { mechanism: "claude-harness", claudeHarness: { routine: "step-runner" } } };

export default {
  all: {
    profiles: ["phase-agent"],
    model: { ...DEFAULT_MODEL },
    subagentModels: Object.fromEntries(SUBAGENT_NAMES.map((name) => [name, { ...DEFAULT_MODEL }])),
    // Every step's team runs as Eve agents unless a later layer says
    // otherwise.
    execution: { mechanism: "eve-agent" },
    // Every step checks its own work and records the results.
    responsibilities: ["verification"],
  },
  workflows: {},
  steps: {
    // Owner, 2026-12-10: the ISO steps that need agentic work run on the
    // Karant step runner, a Claude Code routine (docs/agent-architecture/iso-step-runner.md),
    // each once its adapter is built: the TOR, the project plan and the
    // feature-issue plan here (only the ISO workflow has them), closure under
    // workflowSteps. The others follow with phases 2b and 3.
    tor: { skills: ["analyze-tor-intake", "draft-tor", "elicit-tor", "interview-tor", "revise-tor"], responsibilities: ["statement-of-work"], ...CLAUDE_HARNESS },
    // No agent keeps progress records, meeting records or backups yet: the
    // planning step answers for them until one does, as the project
    // manager's role would in ISO/IEC 29110.
    "project-plan": { skills: ["ask-estimates", "draft-plan", "record-client-feedback", "revise-plan"], responsibilities: ["project-planning", "project-monitoring"], ...CLAUDE_HARNESS },
    // The pilot (owner, 2026-12-09): once the standard is approved, the SRS
    // agent and its graders are told the requirements it answers for, in
    // every workflow with an SRS step. Other steps follow one by one.
    srs: { skills: ["elicit-requirements", "generate-srs", "map-tor-analysis"], responsibilities: ["requirements-specification"], formats: ["iso-srs"], requirementsTo: ["agent", "grader"] },
    architecture: { skills: ["draft-architecture"], responsibilities: ["software-design"] },
    // The feature-issue plan is the company's own work product: no standard
    // asks for it.
    planning: { skills: ["draft-issues"], ...CLAUDE_HARNESS },
    implementation: { skills: ["implement-issue"], responsibilities: ["construction"] },
    testing: { skills: ["write-system-tests"], responsibilities: ["integration-and-tests"] },
    uat: { skills: ["evaluate-acceptance"], responsibilities: ["acceptance"] },
    // UI/UX design (UI/UX v2 workflow): a lead designs the screens with the
    // web-team coders, and its run grades them with three Figma design
    // graders (run_uiux_build). Owner, 2026-12-09: the screens are a Figma
    // design, so they are graded as a design, not as a working app.
    // Owner, 2026-12-10: DeepSeek V4.1 Flash at high reasoning effort runs
    // the lead, the coders and the graders, as in the UI/UX model test
    // (#426), where it beat Claude Haiku 5.5 (59/80 against 52/80) at a
    // sixth of the cost. It was Opus at high effort before; it now takes
    // the default model set under all.
    uiux: {
      profiles: ["web-team"],
      subagents: ["figma-design-grader"],
      loop: { grader: "figma-design-grader" },
    },
    release: { skills: ["prepare-delivery"], responsibilities: ["product-delivery"] },
    closure: { skills: ["write-closure-report"], responsibilities: ["project-closure"] },
    // Not phases: they never write to the Slack thread as a phase does.
    reviewer: { remove: { profiles: ["phase-agent"] } },
    "change-control": { skills: ["review-change"], responsibilities: ["change-control"], remove: { profiles: ["phase-agent"] } },
  },
  workflowSteps: {
    // The ISO workflow's closure runs on the step runner (see tor above). The
    // UI/UX workflows' closure stays with its Eve agent.
    "iso/closure": { ...CLAUDE_HARNESS },
    // The SRS of the UI/UX workflow is a web design specification written
    // from the brief, not an ISO SRS from a TOR: its own core replaces the
    // agent's, the ISO SRS skills go, and an Opus lead at high reasoning
    // effort writes it with the Haiku and Sonnet coders (web-team). Its run
    // grades it with three web design specification graders
    // (run_web_design_spec_loop). It writes the web design specification
    // format, for a web app.
    "uiux/srs": WEB_DESIGN_SPEC,
    ...MODEL_TEST_STEPS,
  },
};
