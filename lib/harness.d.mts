export type Reasoning = "provider-default" | "none" | "minimal" | "low" | "medium" | "high" | "xhigh";
export type ModelSettings = { id: string | null; reasoning: Reasoning | null };
export type LoopSettings = { grader: string; graders: number; threshold: number; maxRounds: number };
export type Mechanism = "eve-agent" | "claude-harness";
export type ExecutionSettings = { mechanism: Mechanism; claudeHarness: { routine: string } | null };
export type HarnessVariant = {
  core: string;
  instructions: string[];
  skills: string[];
  subagents: string[];
  model: ModelSettings | null;
  subagentModels: Record<string, ModelSettings>;
  loop: LoopSettings | null;
  execution: ExecutionSettings;
  layers: string[];
  // Set by pnpm prepare:harness: "sha256:" and 16 hex digits.
  fingerprint?: string;
  // Set by pnpm prepare:harness once the baseline standard is approved, for a
  // step whose requirementsTo names someone (lib/standards.mjs requirementsFor).
  requirements?: ToldRequirements;
};
export type Recipient = "agent" | "grader";
export type ToldRequirements = { to: Recipient[]; agent: string | null; document: string | null };
export type HarnessTable = Record<string, Record<string, number>>;
export type Subagent = { name: string; description: string; model: string; reasoning: string | null; tools: string[]; skills: string[]; body: string };
export const STEP_CORE: "@step";
export const STANDARD_LAYER_KEYS: readonly ("responsibilities" | "domain" | "formats" | "requirementsTo")[];
export const REASONING_LEVELS: readonly Reasoning[];
export const LOOP_DEFAULTS: { graders: number; threshold: number; maxRounds: number };
export const MECHANISMS: readonly Mechanism[];
export const EXECUTION_DEFAULTS: Readonly<ExecutionSettings>;
export const MECHANISM_STEPS: Readonly<Record<Mechanism, readonly string[] | null>>;
export function fingerprintInput(variant: HarnessVariant, texts: Record<string, string>): string;
export function toldDocument(variant: HarnessVariant | null | undefined, recipient: Recipient): string | null;
export const HARNESS_HEADER: string;
export const CLAUDE_TOOLS: Record<string, string>;
export const EVE_DEFAULT_TOOLS: readonly string[];
export const EVE_OPT_IN_TOOLS: readonly string[];
export function splitFrontMatter(text: string): { data: Record<string, string | string[]>; body: string };
export function parseSubagent(name: string, text: string): Subagent;
export function skillDescription(text: string): string;
export function withSkillTexts(body: string, skills: Record<string, string>): string;
export function subagentTools(subagent: Subagent): { enabled: string[]; disabled: string[]; optIn: string[]; ignored: string[] };
export function modelId(value: string | null | undefined, models: { aliases?: Record<string, string> } | undefined): string | null;
export function layersFor(registry: any, scope: { step: string; workflow?: string | null; organization?: string | null }): { label: string; layer: any }[];
export function resolveHarness(registry: any, scope: { step: string; workflow?: string | null; organization?: string | null }): HarnessVariant;
export function validateRegistry(registry: any, known: { steps: string[]; workflows: string[] }): string[];
export function harnessScopeFromText(text: string): { project: string | null; workflow: string | null };
export function variantIndex(table: HarnessTable, scope?: { workflow?: string | null; organization?: string | null }): number;
