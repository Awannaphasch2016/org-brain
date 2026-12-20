import type { PlatformStore } from "./platform-store.mjs";
export const RECORD_ACTIONS: readonly ["record_search", "record_get", "record_related", "record_catalogue", "record_propose"];
export type RecordActionInput = {
  action: (typeof RECORD_ACTIONS)[number];
  query?: string;
  recordId?: string;
  section?: string;
  phase?: string;
  proposalKind?: "new" | "change" | "retire";
  title?: string;
  body?: string;
  reason?: string;
};
export function ensureIndexSynced(store: PlatformStore, loadSnapshot: () => Promise<unknown>, options?: { env?: Record<string, string | undefined> }): Promise<{ built: boolean; buildId: string; records: number }>;
export function forgetIndexSync(): void;
export function recordAction(
  store: PlatformStore,
  input: RecordActionInput,
  who: { sessionId?: string; actorUserId?: string | null; proposedBy?: string; loadSnapshot: () => Promise<unknown> },
): Promise<Record<string, unknown>>;
