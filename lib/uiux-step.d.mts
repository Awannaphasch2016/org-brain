export const BROWSER_DIR: string;
export function assertUiuxPath(path: string): string;
export function builderMessage(input: { projectId: string; browser: boolean; revisionReason?: string; proposedBefore?: readonly string[] }): string;
export function uiGraderMessage(input: { projectId: string; round: number; grader: number; commit: string | null; browser: boolean }): string;
export function builderRevisionMessage(input: { projectId: string; round: number; findings: string }): string;
