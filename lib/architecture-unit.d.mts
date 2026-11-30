import type { UnitResult } from "./intelligent-unit.mjs";
export * from "./architecture-unit-core.mjs";
export const ARCHITECTURE_VERIFICATION_FILE: string;
export function commitArchitectureDraft(client: any, input: { projectId: string; baseBranch: string; branch: string; architecture: string; openItems?: string | null; round?: number }): Promise<{ branch: string; headSha: string; files: string[] }>;
export function readArchitectureDraft(client: any, input: { projectId: string; ref: string }): Promise<{ ok: boolean; errors: string[]; warnings?: string[]; report?: string; validation?: any; architecture?: string; openItems?: string; blocking?: string[]; material: string }>;
export function renderArchitectureVerification(input: { projectId: string; commit: string; result: UnitResult; rubricVersion: string }): string;
export function architectureVerificationNote(result: UnitResult): string;
export function openVerifiedArchitecturePullRequest(client: any, input: { projectId: string; baseBranch: string; branch: string; result: UnitResult; rubricMarkdown: string; title?: string; supersededPullNumber?: number }): Promise<any>;
export function readPreviousArchitectureDraft(client: any, input: { projectId: string; pullNumber: number }): Promise<{ pullNumber: number; branch: string; commit: string; files: Record<string, string> }>;
