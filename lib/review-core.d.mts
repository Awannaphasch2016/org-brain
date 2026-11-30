export const BUILD_REVIEWER: string;
export const REVIEW_STATUSES: readonly string[];
// A JSON Schema object, in the shape eve's outputSchema accepts.
export const REVIEW_SCHEMA: any;
export type ReviewIssue = { id: string; status: "met" | "partly-met" | "not-met"; evidence: string };
export type Review = { issues: ReviewIssue[]; counts: { met: number; partlyMet: number; notMet: number }; tests: { ok: boolean; summary: string }; outOfScope: string[]; summary: string };
export function reviewMessage(input: { projectId: string; pullNumber: number }): string;
export function assessReview(issueIds: readonly string[], data: any): Review;
export function reviewGateNote(review: Review | null, reason?: string): string;
export function reviewCommentBody(review: Review): string;
export function componentStatements(architecture: string): Record<string, string>;
