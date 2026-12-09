export function latestGateCard(messages: readonly Record<string, any>[] | null | undefined): { pr: number; ts: string | null } | null;
export function pendingGate(client: any, messages: readonly Record<string, any>[] | null | undefined): Promise<{ pr: number; headSha: string; cardTs: string | null } | null>;
export function gateLockNotice(pending: { pr: number }): string;
export function waitingCard(input: { registry: import("./gate-cards.mjs").CardRegistry | null | undefined; createClient: any; channelId: string | null | undefined; threadTs: string | null | undefined }): Promise<{ pr: number; headSha: string; cardTs: string | null; projectId: string; stage: string; repo: string | null } | null>;
