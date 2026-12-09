export interface WorkflowDefinition { key: string; title: string; phases: readonly string[]; threadMessageLimit?: number }
export const WORKFLOW_DEFINITIONS: Readonly<Record<string, WorkflowDefinition>>;
export const PHASE_INPUTS: Readonly<Record<string, { approved: readonly string[]; documents: readonly string[] }>>;
export function isDefinitionKey(key: unknown): boolean;
export function definitionOf(project: unknown): { key: string; title: string; phases: any[]; threadMessageLimit: number } | null;
export const DEFAULT_THREAD_MESSAGE_LIMIT: number;
export function threadMessageLimitOf(definition: string | { threadMessageLimit?: number } | null | undefined): number;
export function nextAgentIn(project: unknown, stage: string): string | null | undefined;
export function isLastStageIn(project: unknown, stage: string): boolean;
export function unassignedText(projectId: string): string;
export function definitionYaml(input: { key: string; seed?: { project: string; commit: string } | null }): string;
export const ASSIGNED_BEFORE_DEFINITIONS: Readonly<Record<string, string>>;
export function approvableStages(key: string | null | undefined): string[];
