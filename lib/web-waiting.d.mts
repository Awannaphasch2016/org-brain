type Answer = { status: number; body: unknown };
type BusSql = { query(text: string, params?: readonly unknown[]): Promise<Record<string, any>[]> };
export const QUESTION_WINDOW_DAYS: number;
export function openQuestions<T extends { kind: string; step?: string | null; body?: unknown; author?: { kind?: string } }>(messages: T[]): T[];
export function stillOnStep<T extends { step?: string | null }>(messages: T[], open: T[]): T[];
export function getWaiting(store: any, person: any, options?: { busSql?: BusSql | null; since?: string | null; now?: Date }): Promise<Answer>;
