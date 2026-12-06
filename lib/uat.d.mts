type Run = { ok: boolean; command: string; exitCode: number; stdout: string; stderr: string };
type Row = { item: string; result: string; evidence: string[]; note: string };
export function acceptanceCriteria(srs: string): string[];
export function parseUatResults(report: string): Row[];
export function validateUat(input: { report?: string; tor?: string; srs?: string; testCases?: string; defects?: string; run?: Run }): {
  ok: boolean; errors: string[]; results: Row[]; inScope: string[]; criteria: string[];
  summary: { isMet: number; acMet: number; open: string[] };
};
export function withUatRun(report: string, run: Run): string;
export function uatGateSummary(validation: ReturnType<typeof validateUat>, feedback?: string, options?: { openItems?: string | null }): string;
export function withUatDecisions(report: string, openItems: string | null | undefined): string;
export function reportSummary(report: string, limit?: number): string;
export function uatAttention(results: readonly { item: string; result: string; note?: string }[] | null | undefined, openItems: string | null | undefined): string[];
export function assertUatPath(projectId: string, path: string): string;
export function openUatPullRequest(client: any, input: {
  projectId: string; baseBranch: string; stamp: string; title?: string;
  report: string; feedback?: string; tor: string; srs: string; testCases: string; defects: string; run: Run;
  openItems?: string | null;
}): Promise<any>;
