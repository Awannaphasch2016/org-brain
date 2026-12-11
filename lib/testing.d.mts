type Run = { ok: boolean; command: string; exitCode: number; stdout: string; stderr: string };
export function testPathOf(raw: string | null | undefined, projectId?: string | null): string | null;
export function parseTestCases(markdown: string, projectId?: string | null): { id: string; requirements: string[]; issues: string[]; test: string | null; expected: string | null }[];
export function parseDefects(markdown: string): { id: string; severity: string; status: string; issue: string | null; retest: string | null }[];
export const CODE_FIX_SEVERITIES: readonly string[];
export function codeFixDefects(markdown: string | null | undefined): ReturnType<typeof parseDefects>;
export function testCounts(output: string): { tests: number; pass: number; fail: number };
type SystemRun = { file: string; ok: boolean; output: string };
type Totals = { files: number; tests: number; pass: number; fail: number };
export function systemTotals(systemRuns?: readonly SystemRun[]): Totals;
export function proofIds(architecture: string): string[];
export function validateTesting(input: { testCases?: string; defects?: string; srs?: string; issues?: string; testFiles?: readonly string[]; run?: Run; systemRuns?: readonly SystemRun[]; architecture?: string; projectId?: string | null }): {
  ok: boolean; errors: string[]; cases: ReturnType<typeof parseTestCases>; defects: ReturnType<typeof parseDefects>; requirements: string[]; covered: string[]; system: Totals;
};
export function renderTestReport(input: { projectId: string; run: Run; validation: ReturnType<typeof validateTesting>; systemRuns?: readonly SystemRun[] }): string;
export function testingGateSummary(input: { run: Run; validation: ReturnType<typeof validateTesting> }): string;
export function assertTestingPath(projectId: string, path: string): string;
export function openTestPullRequest(client: any, input: {
  projectId: string; baseBranch: string; stamp: string; title?: string;
  testCases: string; defects: string; systemTests: { path: string; content: string }[]; srs: string; issues: string; run: Run; systemRuns?: readonly SystemRun[];
  openItems?: string | null;
}): Promise<any>;
