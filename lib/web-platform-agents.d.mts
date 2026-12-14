type Answer = { status: number; body: unknown };
type BusSql = { query(text: string, params?: readonly unknown[]): Promise<Record<string, any>[]> };
export const AGENTS_SQL: string;
export const NEEDS_OWNER_SQL: string;
export const UNCLAIMED_SQL: string;
export function stateOf(row: Record<string, any>): "working" | "idle" | "silent" | "no_session";
export function platformAgentsView(rows: { agents?: Record<string, any>[]; needsOwner?: Record<string, any>[]; unclaimed?: Record<string, any> | null }, now?: Date): Record<string, any>;
export function getPlatformAgents(store: any, person: any, options: { sql: BusSql | null; now?: Date }): Promise<Answer>;
export function busReader(env?: Record<string, string | undefined>): Promise<BusSql | null>;
