import type { Notice, StatusHandle } from "./thread-messages.mjs";
export type { Notice, StatusHandle } from "./thread-messages.mjs";
export { FINISHED_NOTICE, STALLED_NOTICE, UNFINISHED_NOTICE, elapsedText, finalNotice, isStalledNotice, pendingResume, quietBlocks, statusHandle, unfinishedNotice, visibleText, workingNotice } from "./thread-messages.mjs";
export function workRef(kind: string, id: string | null | undefined): string;
export function activeReader(messages: readonly Record<string, any>[] | null | undefined, now?: number, windowMs?: number): { ref: string; ts: string } | null;
export const READER_WINDOW_MS: number;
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
