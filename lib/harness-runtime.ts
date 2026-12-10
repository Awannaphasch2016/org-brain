// How an agent loads its harness at run time (harness/README.md). Each
// agent's generated/harness/<agent>.ts holds every variant its step can run
// with (one per workflow and organisation that changes it) and the text of
// every component those variants use. Before a session's first model call a
// turn.started hook finds the project's workflow and organisation; from then
// on the agent's instructions, skills, subagents and model come from the
// variant for that workflow and organisation.
import { defineAgent, defineDynamic } from "eve";
import { defineState } from "eve/context";
import { defineHook } from "eve/hooks";
import { defineDynamic as defineDynamicInstructions, defineInstructions } from "eve/instructions";
import { defineDynamic as defineDynamicModel } from "eve/models";
import { defineDynamic as defineDynamicSkills, defineSkill } from "eve/skills";
import { harnessScopeFromText, parseSubagent, skillDescription, splitFrontMatter, STEP_CORE, variantIndex, type HarnessTable, type HarnessVariant } from "./harness.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";

export type { HarnessVariant } from "./harness.mjs";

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

export function variantFor(harness: AgentHarness, scope: { workflow?: string | null; organization?: string | null } | null): HarnessVariant {
  const index = variantIndex(harness.table, { workflow: scope?.workflow ?? null, organization: scope?.organization ?? null });
  return harness.variants[index] ?? harness.variants[0];
}

export function currentVariant(harness: AgentHarness): HarnessVariant {
  return variantFor(harness, scopeNow());
}

// The agent's system instructions: the core (its own, or the fragment a
// binding put in its place), then each fragment in binding order, then the
// requirements of the company's standard it answers for, when the variant
// tells its agent them (lib/standards.mjs; only once the standard is
// approved).
export function instructionText(harness: AgentHarness, variant: HarnessVariant): string {
  const core = variant.core === STEP_CORE ? harness.core : harness.instructions[variant.core];
  const told = variant.requirements?.to.includes("agent") ? variant.requirements.agent : null;
  return [core, ...variant.instructions.map((name) => harness.instructions[name]), told]
    .map((text) => splitFrontMatter(text ?? "").body.trim())
    .filter(Boolean)
    .join("\n\n");
}

export function harnessInstructions(harness: AgentHarness) {
  return defineDynamicInstructions(() => {
    const content = instructionText(harness, currentVariant(harness));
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
    const skills = skillDefinitions(harness, currentVariant(harness));
    return Object.keys(skills).length ? skills : null;
  });
}

// The step's model and reasoning effort, or the agent's own default when no
// binding sets one.
export function harnessModel(harness: AgentHarness, fallback: string) {
  return defineDynamicModel(() => {
    const model = currentVariant(harness).model;
    if (!model) return fallback;
    return model.reasoning ? { model: model.id ?? fallback, reasoning: model.reasoning } : model.id ?? fallback;
  });
}

// A subagent the harness can give this agent. It is offered only while the
// session's variant lists it. The loop's grader is not offered to the model:
// only the grade-refine loop calls it, so the loop's rules always hold.
// A grader stays available to the loop even when the session's variant does
// not list it: the step's run chooses its variant from the project itself
// (projectScope), and the session may not know the project's workflow, for
// example after a production deployment reset the session (live 2026-12-09,
// issue #404: "continue" reached a session that no longer knew its project,
// and the web design specification's loop could not open its grader). It is
// still never a tool, and takes the settings of the variant whose loop names
// it.
export function harnessSubagent(harness: AgentHarness, name: string) {
  const definition = parseSubagent(name, harness.subagents[name] ?? "");
  const graderIn = harness.variants.find((variant) => variant.loop?.grader === name && variant.subagents.includes(name)) ?? null;
  return defineDynamic((ctx) => {
    const current = currentVariant(harness);
    const variant = current.subagents.includes(name) ? current : graderIn;
    if (!variant) return null;
    const settings = variant.subagentModels[name] ?? { id: null, reasoning: null };
    return defineAgent({
      description: definition.description,
      model: settings.id ?? variant.model?.id ?? ctx.model.id,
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

// Decided once per session, from the first message that names a project
// ("Project <id>." in a phase task message, lib/phase-hop.mjs). The
// project's record wins over the message; the message's "Workflow <key>."
// is used when the platform has no record of the project.
export function harnessHook(harness: AgentHarness) {
  const varies = harness.variants.length > 1;
  return defineHook({
    events: {
      async "turn.started"(_event, ctx) {
        if (harnessScope.get().project) return;
        const found = harnessScopeFromText(textOf(ctx.turn?.input as readonly { kind: string; text?: string }[] | undefined));
        if (!found.project && !found.workflow) return;
        let scope: HarnessScope = { project: found.project, workflow: found.workflow, organization: null, source: "message" };
        if (found.project && varies) {
          try {
            const record = await ctx.memo(["karant.harness.project", found.project], () => projectScope(found.project as string));
            if (record) scope = { project: found.project, workflow: record.workflow ?? found.workflow, organization: record.organization, source: "platform" };
          } catch (error) {
            console.error(`[harness] ${harness.agent}: project ${found.project}: ${error instanceof Error ? error.message : "lookup failed"}`);
          }
        }
        harnessScope.update(() => scope);
      },
    },
  });
}
