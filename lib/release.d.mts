type Run = { ok: boolean; command: string; exitCode: number; stdout: string; stderr: string };
type BaselineRow = { block: string; path: string; approved: boolean; mergeCommit: string | null; sha256: string | null; matches: boolean };
type Validation = { ok: boolean; errors: string[]; baselines: BaselineRow[]; limitations: string[]; openDefects: string[]; uat: { total: number; met: number } };
type ManifestEntry = { path: string; bytes: number; sha256: string };
export const DEPLOY_DISABLED: string;
export const RECORD_FILE: string;
export const NOTES_FILE: string;
export function assertNoDeployRequest(url: string): void;
export function checkBaselines(project: any, files: Record<string, string>, projectId: string, until?: string): BaselineRow[];
export function validateDelivery(input: { projectId: string; project: any; files?: Record<string, string>; notes?: string; run?: Run }): Validation;
export function packageManifest(projectId: string, files: Record<string, string>): ManifestEntry[];
export function renderDeliveryRecord(input: { projectId: string; validation: Validation; manifest: ManifestEntry[]; run: Run }): string;
export function releaseGateSummary(input: { validation: Validation; manifest: ManifestEntry[] }): string;
export function assertReleasePath(projectId: string, path: string): string;
export function openReleasePullRequest(client: any, input: {
  projectId: string; baseBranch: string; stamp: string; title?: string; supersededPullNumber?: number;
  project: any; files: Record<string, string>; notes: string; run: Run;
  openItems?: string | null;
}): Promise<any>;
