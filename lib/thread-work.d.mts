export function workRef(kind: string, id: string | null | undefined): string;
export function workingNotice(ref: string): { text: string };
export const UNFINISHED_NOTICE: { text: string };
export function refsInThread(messages: readonly Record<string, any>[] | null | undefined): Set<string>;
export function runPhaseWork(input: {
  slack: { request: (method: string, body: Record<string, unknown>) => Promise<unknown> } | null | undefined;
  channelId: string | null | undefined;
  threadTs: string | null | undefined;
  ref: string;
  post: (payload: { text: string; blocks?: readonly Record<string, unknown>[] }) => Promise<unknown>;
  work: () => Promise<unknown>;
  log?: (line: string) => void;
}): Promise<{ status: "duplicate" | "done" | "failed" }>;
export function unfinishedNotice(input: { agent?: string | null; sessionId?: string | null; nextIndex?: number | null }): { text: string };
export function pendingResume(
  messages: readonly Record<string, any>[] | null | undefined,
  sessionId: string,
): { agent: string; sessionId: string; startIndex: number; messageTs: string | null } | null;
