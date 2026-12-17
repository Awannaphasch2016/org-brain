type Answer = { status: number; body: unknown };
type BusSql = { query(text: string, params?: readonly unknown[]): Promise<Record<string, any>[]> };
export const EVIDENCE_TAG: string;
export const NOTE_LIMIT: number;
export const PRODUCED_SQL: string;
export function evidenceState(produced: { at: string } | null, judgment: { at: string; verdict: string } | null): string;
export function goalsView(rows: { goals?: Record<string, any>[]; evidence?: Record<string, any>[]; judgments?: Record<string, any>[]; produced?: Record<string, any>[] }): Record<string, any>;
export function getGoals(store: any, person: any, options?: { sql?: BusSql | null }): Promise<Answer>;
export function postEvidenceJudgment(store: any, person: any, options: { goalKey: string; position: string | number; body: unknown }): Promise<Answer>;
