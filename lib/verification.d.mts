export const VERIFICATION_MARKER: string;
export type VerificationResult = { id: string; title: string; criteria: string[]; browser: string; size: string; ok: boolean; failed: string[]; passed: number; error: string | null; video: string | null };
export type VerificationReport = { project: string; status: "passed" | "failed" | "not-applicable"; reason: string; results: VerificationResult[]; commit: string; runUrl: string };
export function renderVerificationComment(data: any, summaryMarkdown: string): string;
export function parseVerificationComment(body: string | null | undefined): any;
export function verificationFor(comments: readonly { body?: string }[] | null | undefined, input: { projectId: string; headSha: string }): VerificationReport | null;
export function verificationNote(report: VerificationReport | null, options?: { pending?: boolean }): string;
