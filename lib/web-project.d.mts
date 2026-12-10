export function registerReader(options?: { fresh?: number; now?: () => number }): (client: any, projectKey: string) => Promise<{ sha: string; register: Record<string, any> | null }>;
export function projectView(input: { project: any; register: Record<string, any> | null; sha?: string; cards?: any[]; session?: any; approvers?: any[]; userId?: string | null; previews?: Record<string, string> }): any;
export function etagOf(body: unknown): string;
export function cardView(input: { card: any; repo: string; summary?: string; readiness?: any; registerText?: string | null }): any;
