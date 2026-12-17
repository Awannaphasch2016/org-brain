export const IDLE_MS: number;
export const GRACE_MS: number;
export const SNAPSHOT_USD_PER_GB_MONTH: number;
type Orphan = { name: string; session: string; reason: string };
export function orphanedSandboxes(sandboxes: Array<Record<string, unknown>>, options?: { now?: number; endedSessions?: Map<string, string | Date>; idleMs?: number; graceMs?: number }): Orphan[];
export function inventory(input?: Record<string, unknown>): Record<string, unknown>;
export function reconcileSandboxes(input: { sandboxes: Array<Record<string, unknown>>; stop: (name: string) => Promise<void>; record?: (event: Record<string, unknown>) => Promise<void> | void; now?: number; endedSessions?: Map<string, string | Date>; dryRun?: boolean }): Promise<Array<Orphan & { outcome: string; error?: string }>>;
