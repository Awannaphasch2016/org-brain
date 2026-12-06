export interface JobRole { readonly key: string; readonly title: string }
export interface RoleDefinition { role: string; stages: string[]; actions: string[] }
export type ChangedDefinitions = Record<string, { stages: string[]; actions: string[] }> | null | undefined;
export const JOB_ROLES: Readonly<Record<string, JobRole>>;
export const JOB_ROLE_KEYS: readonly string[];
export const ROLE_ACTIONS: Readonly<Record<string, string>>;
export const PM_ONLY_STAGES: readonly string[];
export function isJobRole(role: unknown): boolean;
export function jobRoleTitle(role: string | null | undefined): string | null;
export function jobRoleFrom(word: string | null | undefined): string | null;
export function knownStages(): string[];
export function startingDefinition(role: string): RoleDefinition | null;
export function cleanDefinition(role: string, input?: { stages?: readonly string[]; actions?: readonly string[] }): RoleDefinition;
export function definitionOf(changed: ChangedDefinitions, role: string | null | undefined): RoleDefinition | null;
export function eligibleFor(changed: ChangedDefinitions, role: string | null | undefined, stage: string): boolean;
export function roleCan(changed: ChangedDefinitions, role: string | null | undefined, action: string): boolean;
export function ineligibility(changed: ChangedDefinitions, role: string | null | undefined, stage: string): "pm-only" | "not-eligible" | "no-role" | null;
