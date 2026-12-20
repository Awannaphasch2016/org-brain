export interface PlatformDb { query(text: string, params?: readonly unknown[]): Promise<{ rows: any[] }> }
export const MIGRATIONS: readonly { id: string; statements: readonly string[] }[];
export const RUN_RECORD_TABLES: readonly string[];
export const REQUEST_TRACE_COLUMNS: readonly string[];
export function ensureSchema(db: PlatformDb): Promise<string[]>;
