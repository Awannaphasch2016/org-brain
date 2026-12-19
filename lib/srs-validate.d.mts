export function sha256(text: string): string;
export function listRequirementIds(markdown: string): string[];
export function isTorPath(filePath: string): boolean;
export function assessPhase3Gate(input: {
  project: Record<string, any> | null | undefined;
  torText?: string;
  planPaused?: boolean;
}): { ok: boolean; reason?: string; sha256?: string; mergeCommit?: string; sourcePlanCommit?: string; sourcePlanSha256?: string | null };

export function assessSrsGate(input: {
  project: Record<string, any> | null | undefined;
  torText?: string;
}): { ok: boolean; reason?: string; sha256?: string; mergeCommit?: string };

export function validateSrs(input: {
  srs?: string;
  torText?: string;
  expectedTorSha256?: string;
  elicitationLog?: string;
  analysis?: string;
  traceability?: string;
  changedPaths?: readonly string[];
  structure?: 1 | 2;
}): {
  ok: boolean;
  errors: string[];
  warnings: string[];
  report: string;
  torSha256: string;
};
export const ACCOUNT_TYPES: readonly string[];
export function accountProvisioningErrors(srs: string, blocks?: readonly { id: string; body: string }[]): string[];
export const REQUIRED_SECTIONS: string[];
export function parseGapRegister(analysis: string, options?: { prefix?: string }): { id: string; blocking: boolean; resolved: boolean; summary: string }[];
export function parseElicitationItems(log: string, options?: { prefix?: string }): { id: string; className: string; resolution: string }[];
