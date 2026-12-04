export interface WorkflowDefinition { name: string; title: string; phases: readonly string[] | null; choices: readonly string[] }
export const WORKFLOWS: Readonly<Record<string, WorkflowDefinition>>;
export const DEFAULT_WORKFLOW: string;
export const PHASE_INPUTS: Readonly<Record<string, { approved: readonly string[]; documents: readonly string[] }>>;
export function chosenPhases(name: string, phases?: readonly string[] | null): string[];
export function workflowOf(project: unknown): { name: string; title: string; phases: any[] };
export function nextAgentIn(project: unknown, stage: string): string | null | undefined;
export function isLastStageIn(project: unknown, stage: string): boolean;
export function workflowYaml(input: { name: string; phases: readonly string[]; seededFrom?: { project: string; commit: string } | null }): string;
