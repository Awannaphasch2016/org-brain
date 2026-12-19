export type ControlLimits = { personOnlySteps: boolean; onlyNewProjects: boolean };
export type ControlRecord = {
  authority: { permission: string; delegable: boolean; limits: ControlLimits };
  responsibility: { personOfRecord: "grantor"; producedBy: string | null; deciderIsNotProducer: boolean };
  access: { needs: readonly string[]; routes: readonly string[]; effectTools: readonly string[] };
  execution: { by: "karant.ai"; effect: string; code: string; guard: { module: string; name: string }; precondition: string };
};
export declare const PERSON_OF_RECORD: "grantor";
export declare const EXECUTED_BY: "karant.ai";
export declare const CONTROL_RECORDS: Readonly<Record<string, ControlRecord>>;
export function recordOf(action: string): ControlRecord | null;
export function holdersOf(action: string): { scope: string; roles: string[]; roleAction: boolean; namedForStep: boolean } | null;
export declare const DELEGABLE_ACTIONS: readonly string[];
export function isNewProjectsOnly(action: string): boolean;
export function isPersonOnlyLimited(action: string): boolean;
export function isNamedForStep(action: string): boolean;
export const OCCURRENCE_CARRIES: readonly string[];
