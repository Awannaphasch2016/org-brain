export interface PlatformDb { query(text: string, params?: readonly unknown[]): Promise<{ rows: any[] }> }
export const MIGRATIONS: readonly { id: string; statements: readonly string[] }[];
export const RUN_RECORD_TABLES: readonly string[];
export const REQUEST_TRACE_COLUMNS: readonly string[];
export function ensureSchema(db: PlatformDb): Promise<string[]>;
export const SEED_MODEL_PRICES: readonly { vendor: string; model: string; host: string | null; input: number; output: number; cacheRead: number | null; source: string; fetchedAt: string }[];
export const SEED_CALIBRATION_ITEMS: readonly { id: string; domain: string; kind: string; artifactSha256: string; description: string; authorVerdict: "pass" | "fail" }[];
export const CALIBRATION_WRITER_ROLE: string;
export const CALIBRATION_TABLES: readonly string[];
export const COMMAND_ACTIONS: readonly string[];
export const FINDINGS_READER_ROLE: string;
export const FINDING_KINDS: readonly string[];
export const JOURNAL_KINDS: readonly string[];
export const FINDING_DISPOSITIONS: readonly string[];
export const FINDING_STATUSES: readonly string[];
export const RETIREMENT_KINDS: readonly string[];
export const COMMAND_AUTHORITY_FUNCTIONS: readonly string[];
export const COMMAND_KEY_FUNCTION: string;
export const COMMAND_ACCOUNT_KEY_FUNCTION: string;
