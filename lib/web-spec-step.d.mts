export function authorRequestMessage(input: { projectId: string; reason: string; workflow?: string | null }): string;
export function authorRevisionMessage(input: { projectId: string; round: number; findings: string; first?: boolean; workflow?: string | null }): string;
export function specGraderMessage(input: { projectId: string; round: number; commit: string | null; requirements?: string | null; workflow?: string | null }): string;
