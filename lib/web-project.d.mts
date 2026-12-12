export function registerReader(options?: { fresh?: number; now?: () => number }): (client: any, projectKey: string) => Promise<{ sha: string; register: Record<string, any> | null }>;
export function projectView(input: { project: any; register: Record<string, any> | null; sha?: string; cards?: any[]; session?: any; approvers?: any[]; userId?: string | null; previews?: Record<string, string>; builds?: { buildId: string; url: string; verifiedAt: string }[] }): any;
export function cardDefects(markdown: string | null): { id: string; severity: string; title: string }[];
export function etagOf(body: unknown): string;
export function cardView(input: { card: any; repo: string; summary?: string; readiness?: any; registerText?: string | null; defectsText?: string | null; documentText?: string | null }): any;
