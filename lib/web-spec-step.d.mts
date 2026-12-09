export function authorRequestMessage(input: { projectId: string; reason: string }): string;
export function authorRevisionMessage(input: { projectId: string; round: number; findings: string; first?: boolean }): string;
export function specGraderMessage(input: { projectId: string; round: number; commit: string | null; requirements?: string | null }): string;
