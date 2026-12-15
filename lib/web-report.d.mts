type Answer = { status: number; body: unknown };
type BusSql = { query(text: string, params?: readonly unknown[]): Promise<Record<string, any>[]> };
export const SUBAGENT_PARENTS: Readonly<Record<string, string>>;
export function parentOf(agent: string): string | null;
export function spendView(rows: Record<string, any>[]): Record<string, any>;
export function goalsView(reading: { taken_at?: unknown; goals?: unknown } | null): Record<string, any>;
export function getReport(store: any, person: any, options: { sql: BusSql | null; since?: string | null; until?: string | null; now?: Date }): Promise<Answer>;
