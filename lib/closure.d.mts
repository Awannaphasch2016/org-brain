type BaselineRow = { block: string; path: string; approved: boolean; mergeCommit: string | null; sha256: string | null; matches: boolean };
type Finding = { id: string; title: string; status: string | null };
type Handover = { id: string; what: string };
type Validation = { ok: boolean; errors: string[]; baselines: BaselineRow[]; handover: Handover[]; findings: { total: number; open: string[] } };
export function parseFindings(markdown: string): Finding[];
export function closureInputs(input: { projectId: string; project: any; files: Record<string, string>; findings?: readonly { id: string; title: string; status?: string | null }[] }): { handover: Handover[]; findings: Finding[] };
export function stripRecord(report: string): string;
export function validateClosure(input: { projectId: string; project: any; files?: Record<string, string>; report?: string; findings?: readonly { id: string; title: string; status?: string | null }[] }): Validation;
export function withClosureRecord(report: string, input: { validation: Validation; stamp: string }): string;
export function closureGateSummary(validation: Validation): string;
export function assertClosurePath(projectId: string, path: string): string;
export function openClosurePullRequest(client: any, input: {
  projectId: string; baseBranch: string; stamp: string; title?: string;
  project: any; files: Record<string, string>; report: string;
  openItems?: string | null;
  findings?: readonly { id: string; title: string; status?: string | null }[];
}): Promise<any>;

export function proposedLessonErrors(text: string, findings: readonly { id: string }[]): string[];
