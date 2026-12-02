export function workRef(kind: string, id: string | null | undefined): string;
export type Notice = { text: string; blocks: Record<string, unknown>[] };
export type StatusHandle = { ts: string; ref: string | null; startedAt: number; update: (payload: { text: string; blocks?: readonly Record<string, unknown>[] }) => Promise<unknown> };
export function visibleText(text: string | null | undefined): string;
export function quietBlocks(text: string): Record<string, unknown>[];
export function workingNotice(ref: string, ack?: string | null): Notice;
export const FINISHED_NOTICE: Notice;
export const STALLED_NOTICE: { text: string };
export function elapsedText(ms: number): string;
export function finalNotice(input: { agent?: string | null; state: "done" | "waiting" | "failed" | "posted"; failed?: { outcome: string; message: string | null } | null; startedAt?: number | null; now?: number; ref?: string | null }): Notice;
export function statusHandle(input: { slack: unknown; channelId: string | null | undefined; ts: string | null | undefined; ref?: string | null; startedAt?: number | null }): StatusHandle | null;
export function isStalledNotice(text: string | null | undefined): boolean;
export function activeReader(messages: readonly Record<string, any>[] | null | undefined, now?: number, windowMs?: number): { ref: string; ts: string } | null;
export const READER_WINDOW_MS: number;
export const UNFINISHED_NOTICE: { text: string };
export function refsInThread(messages: readonly Record<string, any>[] | null | undefined): Set<string>;
export function runPhaseWork(input: {
  slack: { request: (method: string, body: Record<string, unknown>) => Promise<unknown> } | null | undefined;
  channelId: string | null | undefined;
  threadTs: string | null | undefined;
  ref: string;
  post: (payload: { text: string; blocks?: readonly Record<string, unknown>[] }) => Promise<unknown>;
  work: (status: StatusHandle | null) => Promise<unknown>;
  ack?: string | null;
  log?: (line: string) => void;
}): Promise<{ status: "duplicate" | "done" | "failed" }>;
export function unfinishedNotice(input: { agent?: string | null; sessionId?: string | null; nextIndex?: number | null; lastActivity?: number | null; stalled?: boolean; activity?: { tool: string; label: string | null } | null; startedAt?: number | null; now?: number; ref?: string | null }): Notice;
export function pendingResume(
  messages: readonly Record<string, any>[] | null | undefined,
  sessionId: string,
): { agent: string; sessionId: string; startIndex: number; messageTs: string | null; changedTs: string | null; stalled: boolean; ref: string | null } | null;
