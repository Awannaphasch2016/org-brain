export function latestGateCard(messages: readonly Record<string, any>[] | null | undefined): { pr: number; ts: string | null } | null;
export function pendingGate(client: any, messages: readonly Record<string, any>[] | null | undefined): Promise<{ pr: number; headSha: string; cardTs: string | null } | null>;
export function gateLockNotice(pending: { pr: number }): string;
