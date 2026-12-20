// How an agent loads its harness at run time (harness/README.md). Each
// agent's generated/harness/<agent>.ts holds every variant its step can run
// with (one per workflow and organisation that changes it) and the text of
// every component those variants use. Before a session's first model call a
// turn.started hook finds the project's workflow and organisation; from then
// on the agent's instructions, skills, subagents and model come from the
// variant for that workflow and organisation. A session that does not know
// them, when its agent's variants differ, does no work: the hook stops each
// of its turns before the model runs, and the thread is told why
// (owner, 2026-12-10: no default settings in place of the workflow's).
import { gateway } from "ai";
import { defineAgent, defineDynamic } from "eve";
import { defineState } from "eve/context";
import { defineHook } from "eve/hooks";
import { defineDynamic as defineDynamicInstructions, defineInstructions } from "eve/instructions";
import { defineDynamic as defineDynamicModel } from "eve/models";
import { defineDynamic as defineDynamicSkills, defineSkill } from "eve/skills";
import { DEFAULT_MODEL, harnessScopeFromText, isSlackTurn, parseSubagent, skillDescription, splitFrontMatter, variantIndex, variantInstructionText, variantKnown, type HarnessTable, type HarnessVariant, type Reasoning } from "./harness.mjs";
import { installModelRoute } from "./model-route.mjs";
import { callScope, setCallScope, setSubagentParent } from "./model-usage.mjs";
import { armOfModelId, createTestModel, isTestModelId, platformLedger } from "./model-test.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { graderFingerprint, graderModel, stepGraderNames } from "./grader-fingerprint.mjs";
import { requireCalibratedGraders } from "./grader-gate.mjs";
import { reservedModel, reservingProvider, spendLedger } from "./spend-reservation.mjs";

export type { HarnessVariant } from "./harness.mjs";

// The model of every step's agent and fixed subagent when no binding and no
// environment setting names another: harness/models.mjs default (owner,
// 2026-12-11: DeepSeek V4.1 Flash at high reasoning effort).
export { DEFAULT_MODEL };

// The platform that serves this process's model calls: AI Gateway, or
// OpenRouter when KARANT_MODEL_ROUTE is "openrouter" (lib/model-route.mjs,
// CD-048). Set here because every agent's and subagent's model comes from
// this file, so it is loaded before any model call.
installModelRoute();

// Live 2026-12-10 (issue #426): eve wants a subagent's model static, and a
// durable selection serializable, so a test subagent's model is its plain id
// ("openrouter:..."). The AI SDK resolves a string id through
// AI_SDK_DEFAULT_PROVIDER (or AI Gateway). This wraps that provider, keeping
// every other id and property as it was, and turns a test id into its capped
// OpenRouter model (resolvedModel) where the call is made.
// W2-3 (foundations plan, 19 Dec 2026): the same wrap is the one place every
// paid model call passes, so it also gives every language model it resolves a
// spend reservation (lib/spend-reservation.mjs): no call is sent without one,
// and none once the spend cap is reached.
const SPEND_LEDGER = spendLedger({ store: platform, databaseConfigured });
function installReservedModels() {
  const g = globalThis as Record<PropertyKey, unknown>;
  const base = (g.AI_SDK_DEFAULT_PROVIDER ?? gateway) as { languageModel(id: string): unknown };
  g.AI_SDK_DEFAULT_PROVIDER = reservingProvider(base, {
    ledger: SPEND_LEDGER,
    scope: callScope,
    resolve: (id: string) => (isTestModelId(id) ? testModel(id) : null),
  });
}
installReservedModels();

export type AgentHarness = {
  agent: string;
  step: string;
  // The step's own core instructions (agents/<agent>/agent/core.md).
  core: string;
  // Component text by name, imported from harness/ at build time.
  instructions: Record<string, string>;
  skills: Record<string, { source: string; files: Record<string, string> }>;
  subagents: Record<string, string>;
  variants: HarnessVariant[];
  table: HarnessTable;
};

export type HarnessScope = {
  project: string | null;
  workflow: string | null;
  organization: string | null;
  // Where workflow and organisation came from: "platform" (the project's
  // record), "message" (the task message only), or "none".
  source: "platform" | "message" | "none";
};

export const harnessScope = defineState<HarnessScope>("karant.harness.scope", () => ({ project: null, workflow: null, organization: null, source: "none" }));

function scopeNow(): HarnessScope | null {
  try {
    return harnessScope.get();
  } catch {
    return null;
  }
}

// Each model call's usage record names the project, workflow and
// organisation of the session that made it (lib/model-usage.mjs, issue #465).
setCallScope(scopeNow);

// The variant a scope chooses, or null when the scope does not say enough
// to choose one (variantKnown): never the default variant in its place.
export function variantFor(harness: AgentHarness, scope: { workflow?: string | null; organization?: string | null } | null): HarnessVariant | null {
  const given = { workflow: scope?.workflow ?? null, organization: scope?.organization ?? null };
  if (!variantKnown(harness.table, given)) return null;
  return harness.variants[variantIndex(harness.table, given)] ?? null;
}

export function currentVariant(harness: AgentHarness): HarnessVariant | null {
  return variantFor(harness, scopeNow());
}

// What the model is told in a session that does not know its workflow. A
// step's session never gets this far: the hook stops its turn, and the
// router tells the thread why. A Slack message the router handed to the
// agent itself is answered this way instead, because eve posts nothing for a
// cancelled turn in Slack (owner, 2026-12-10: "Fail honestly and response to
// user in slack").
export const UNKNOWN_SCOPE_INSTRUCTIONS = [
  "This session does not know which project and workflow it is working on, so the step's instructions, skills and team are not loaded. Never guess them, and do no work: no document, no pull request, no question about the project.",
  "If the message is not meant for you (eve's guidance says when it does not mention you), call no_reply.",
  "Otherwise call no other tool and reply with exactly this text:",
  `"I stopped before doing any work: I can't tell which project and workflow this message is for, and I don't guess, because a wrong guess would run the step with another workflow's settings. Nothing was changed. Reply \`continue\` in the project's own thread, or write \`@karant.ai /help\` there to see where the project is. If you get this message again in a project's thread, karant.ai needs a fix on its side."`,
].join("\n\n");

// The agent's system instructions: the core (its own, or the fragment a
// binding put in its place), then each fragment in binding order, then the
// requirements of the company's standard it answers for, when the variant
// tells its agent them (lib/standards.mjs; only once the standard is
// approved).
export function instructionText(harness: AgentHarness, variant: HarnessVariant): string {
  return variantInstructionText(harness, variant);
}

export function harnessInstructions(harness: AgentHarness) {
  return defineDynamicInstructions(() => {
    const variant = currentVariant(harness);
    const content = variant ? instructionText(harness, variant) : UNKNOWN_SCOPE_INSTRUCTIONS;
    return content ? defineInstructions({ content }) : null;
  });
}

export function skillDefinitions(harness: AgentHarness, variant: HarnessVariant) {
  const out: Record<string, ReturnType<typeof defineSkill>> = {};
  for (const name of variant.skills) {
    const skill = harness.skills[name];
    if (!skill) continue;
    const { data, body } = splitFrontMatter(skill.source);
    out[name] = defineSkill({
      description: skillDescription(skill.source),
      content: body,
      ...(data.deferred === "true" ? { deferred: true } : {}),
      ...(Object.keys(skill.files).length ? { files: skill.files } : {}),
    });
  }
  return out;
}

export function harnessSkills(harness: AgentHarness) {
  return defineDynamicSkills(() => {
    const variant = currentVariant(harness);
    const skills = variant ? skillDefinitions(harness, variant) : {};
    return Object.keys(skills).length ? skills : null;
  });
}

// A fixed subagent's model (srs-writer, srs-verifier, architecture-writer,
// architecture-verifier, build-reviewer). It is the same id every time; it
// is dynamic so that eve loads this file, and with it the model route, in
// the process that makes the subagent's calls. eve uses a static model id
// without loading any of karant.ai's files. owner: the subagent's name and
// the agent it belongs to, so its calls' usage records are counted to the
// project that agent is working on (lib/model-usage.mjs, issue #465).
export function routedModel(id: string, owner?: { subagent: string; parent: string }) {
  if (owner) setSubagentParent(owner.subagent, owner.parent);
  return defineDynamicModel(() => defaultSelection(id));
}

// What a dynamic model returns for a model that no binding chose: the
// default model at its reasoning effort, or a model an environment setting
// names (SPECIFICATION_AGENT_MODEL and the like) at its provider's default.
export function defaultSelection(id: string) {
  return modelSelection(id, id === DEFAULT_MODEL.id ? DEFAULT_MODEL.reasoning : null);
}

// What a dynamic model returns for an id: the id itself, or for a test
// model its OpenRouter model with its context window, which eve cannot find
// in AI Gateway's catalog for a model it does not route.
export function modelSelection(id: string, reasoning: string | null = null) {
  const model = resolvedModel(id);
  const arm = armOfModelId(id);
  const extra = { ...(reasoning ? { reasoning: reasoning as Reasoning } : {}), ...(arm ? { modelContextWindowTokens: arm.contextWindow } : {}) };
  return Object.keys(extra).length ? { model, ...extra } : model;
}

// A model id as the AI SDK takes it: an id of the UI/UX model test
// ("openrouter:...", lib/model-test.mjs) becomes its OpenRouter model, which
// keeps the test's spending cap, whatever KARANT_MODEL_ROUTE says; any other
// id stays a string, served by the route (lib/model-route.mjs).
// The test model comes back with its spend reservation (W2-3), on top of the
// test's own cap.
export function resolvedModel(id: string) {
  if (!isTestModelId(id)) return id;
  return reservedModel(testModel(id), { modelId: id, ledger: SPEND_LEDGER, scope: callScope });
}

function testModel(id: string) {
  const model = createTestModel(id, { projectKey: scopeNow()?.project ?? "", ledger: platformLedger({ platform, databaseConfigured }) });
  if (!model) throw new Error(`Model "${id}" is not one of the UI/UX model test's models (lib/model-test.mjs), so no call is sent.`);
  return model;
}

// The step's model and reasoning effort, or the agent's own default when no
// binding sets one (DEFAULT_MODEL, unless an environment setting names
// another).
export function harnessModel(harness: AgentHarness, fallback: string) {
  return defineDynamicModel(() => {
    const model = currentVariant(harness)?.model;
    if (!model) return defaultSelection(fallback);
    return modelSelection(model.id ?? fallback, model.reasoning ?? null);
  });
}

// A subagent the harness can give this agent. It is offered only while the
// session's variant lists it, and never by a session that does not know its
// workflow. The loop's grader is not offered to the model: only the
// grade-refine loop calls it, so the loop's rules always hold. A workflow
// tool opens the subagents its call's turn chose (eve: ctx.agents), so a
// loop that is running keeps its grader.
// Live 2026-12-09 (issue #404): "continue" reached a session that no longer
// knew its project, which ran with the default variant, the ISO SRS, and
// its web design specification loop found no grader. The grader was then
// made available to such a session (pull request #413); the owner ruled
// (2026-12-10) that such a session stops and says why instead, so it no
// longer is.
export function harnessSubagent(harness: AgentHarness, name: string) {
  const definition = parseSubagent(name, harness.subagents[name] ?? "");
  // Its calls' usage records are counted to the project its parent agent
  // is working on (lib/model-usage.mjs, issue #465).
  setSubagentParent(name, harness.agent);
  return defineDynamic((ctx) => {
    const variant = currentVariant(harness);
    if (!variant?.subagents.includes(name)) return null;
    const settings = variant.subagentModels[name] ?? { id: null, reasoning: null };
    const id = settings.id ?? variant.model?.id ?? ctx.model.id;
    return defineAgent({
      description: definition.description,
      // A test model stays its id string, with its host's context window;
      // installReservedModels resolves it where the call is made.
      model: id,
      ...(isTestModelId(id) ? { modelContextWindowTokens: armOfModelId(id)?.contextWindow } : {}),
      ...(settings.reasoning ? { reasoning: settings.reasoning } : {}),
      ...(variant.loop?.grader === name ? { tool: false as const } : {}),
    });
  });
}

// The project's workflow and organisation, from the platform's record of
// the project. null when there is no database or the key is not one project.
export async function projectScope(project: string): Promise<{ workflow: string | null; organization: string | null } | null> {
  if (!databaseConfigured()) return null;
  const store = await platform();
  const found = await store.projectsByKey(project);
  if (found.length !== 1) return null;
  const organization = await store.organizationById(found[0].org_id);
  return { workflow: found[0].workflow_definition ?? null, organization: organization?.key ?? null };
}

function textOf(input: readonly { kind: string; text?: string }[] | undefined): string {
  return (input ?? []).map((part) => (part.kind === "text" ? part.text ?? "" : "")).join("\n");
}

// The session's scope at the start of a turn: kept once it says enough to
// choose the agent's variant, else completed from the turn's message
// ("Project <id>." and "Workflow <key>.", which every message the router
// sends a phase session names: lib/phase-hop.mjs). The project's record
// wins over the message; the message's workflow is used when the platform
// has no record of the project. A message never moves the session to
// another project. known: whether the scope now chooses the variant.
export async function scopeForTurn(
  harness: AgentHarness,
  held: HarnessScope,
  text: string,
  lookup: (project: string) => Promise<{ workflow: string | null; organization: string | null } | null>,
): Promise<{ scope: HarnessScope; changed: boolean; known: boolean }> {
  const varies = harness.variants.length > 1;
  if (held.project && variantKnown(harness.table, held)) return { scope: held, changed: false, known: true };
  const found = harnessScopeFromText(text);
  const otherProject = Boolean(held.project && found.project && found.project !== held.project);
  if ((!found.project && !found.workflow) || otherProject) return { scope: held, changed: false, known: variantKnown(harness.table, held) };
  const project = held.project ?? found.project;
  let scope: HarnessScope = { project, workflow: found.workflow ?? held.workflow, organization: held.organization, source: "message" };
  if (project && varies) {
    try {
      const record = await lookup(project);
      if (record) scope = { project, workflow: record.workflow ?? scope.workflow, organization: record.organization, source: "platform" };
    } catch (error) {
      console.error(`[harness] ${harness.agent}: project ${project}: ${error instanceof Error ? error.message : "lookup failed"}`);
    }
  }
  return { scope, changed: true, known: variantKnown(harness.table, scope) };
}

// What a turn's start does once its scope is worked out: "run" when the
// scope chooses the agent's variant; otherwise "answer" for a Slack message
// the router handed to the agent itself (no step is loaded, and the person
// is told why: UNKNOWN_SCOPE_INSTRUCTIONS), and "stop" for a step's session
// (cancelled before the model runs).
export function turnAction(known: boolean, text: string): "run" | "answer" | "stop" {
  if (known) return "run";
  return isSlackTurn(text) ? "answer" : "stop";
}

// The texts of the graders one agent's step runs, by grader
// (generated/grader-texts/<agent>.ts, from lib/grader-fingerprint.mjs
// GRADER_SOURCES).
export type GraderTexts = Record<string, readonly { source: string; text: string }[]>;

// CD-058: a step may only use a calibrated grader. The graders the step runs
// with this variant (stepGraderNames), each with its fingerprint at the model
// it will grade with now; then the database's answer (lib/grader-gate.mjs).
// Throws GraderNotCalibrated, before any model call of the step, when one of
// them has no passing calibration for its current fingerprint. variant: the
// session's variant, or null for a step whose graders do not depend on it.
export async function requireStepGraders(harness: AgentHarness, variant: HarnessVariant | null, texts: GraderTexts) {
  const names = stepGraderNames(harness.agent, variant);
  if (names.length === 0) return [];
  const graders = names.map((name) => {
    const model = graderModel(name, { variant, env: process.env, defaultModel: DEFAULT_MODEL });
    return { name, fingerprint: graderFingerprint({ grader: name, texts: [...(texts[name] ?? [])], model }) };
  });
  const store = databaseConfigured() ? await platform() : null;
  return requireCalibratedGraders(store, graders, { agent: harness.agent });
}

// The same check for a grading tool (run_srs_unit, run_web_design_spec_loop,
// run_uiux_build, run_architecture_unit, open_reviewed_build), before its
// first writer or grader call: the reason the step does not start, or null.
// A tool may run in a turn the hook does not check (a Slack message the
// router handed to the agent itself). Any other error is thrown.
export async function stepGraderRefusal(harness: AgentHarness, variant: HarnessVariant | null, texts: GraderTexts): Promise<string | null> {
  try {
    await requireStepGraders(harness, variant, texts);
    return null;
  } catch (error) {
    if (error instanceof Error && error.name === "GraderNotCalibrated") return error.message;
    throw error;
  }
}

// Before each turn's first model call. A turn whose session still does not
// know what its variant depends on never runs with the default settings in
// place of its workflow's. In a step's session it is cancelled before the
// model runs: it ends cancelled with cause { hook: "harness" }, and the
// router tells the thread why and that nothing was changed
// (lib/thread-messages.mjs finalNotice). A Slack message the router handed
// to the agent itself runs with no step loaded and is answered with why
// (UNKNOWN_SCOPE_INSTRUCTIONS): eve's Slack channel posts nothing for a
// cancelled turn, and the person would hear nothing.
//
// CD-058: in a step's session whose step grades its work (graders: the texts
// of its graders), the step's graders must be calibrated: requireStepGraders
// throws before the turn's first model call, so the turn fails with the
// reason, which the router shows in the thread ("stopped with an error: …").
// A Slack message the router handed to the agent itself is not a step's
// session: its grading tool checks the same before its work starts.
export function harnessHook(harness: AgentHarness, graders: GraderTexts | null = null) {
  return defineHook({
    events: {
      async "turn.started"(_event, ctx) {
        const text = textOf(ctx.turn?.input as readonly { kind: string; text?: string }[] | undefined);
        const turn = await scopeForTurn(harness, harnessScope.get(), text, (project) => ctx.memo(["karant.harness.project", project], () => projectScope(project)));
        if (turn.changed) harnessScope.update(() => turn.scope);
        const action = turnAction(turn.known, text);
        if (action === "run") {
          // Owner, 2026-12-10: a step its harness gives to a Claude Code
          // routine (execution "claude-harness") is never done by its Eve
          // agent instead, whatever path started the session
          // (docs/agent-architecture/iso-step-runner.md). A Slack message the
          // router handed to the agent itself still runs.
          const variant = variantFor(harness, turn.scope);
          if (variant?.execution?.mechanism === "claude-harness" && !isSlackTurn(text)) {
            console.error(`[harness] ${harness.agent}: the ${harness.step} step runs on the ${variant.execution.claudeHarness?.routine ?? "Claude Code"} routine; the turn is stopped, not run by the Eve agent`);
            ctx.cancel("This step runs on a Claude Code routine, not on its Eve agent.");
            return;
          }
          if (graders && !isSlackTurn(text)) await requireStepGraders(harness, variant, graders);
          return;
        }
        const what = turn.scope.project ? `project ${turn.scope.project}: its workflow is not known` : "the session does not know its project";
        if (action === "answer") {
          console.error(`[harness] ${harness.agent}: ${what}; the Slack message is answered with why, and no step runs`);
          return;
        }
        console.error(`[harness] ${harness.agent}: ${what}; the turn is stopped, not run with the default settings`);
        ctx.cancel("The session does not know its project's workflow.");
      },
    },
  });
}
