export const REVIEWER_AGENT: "reviewer";
export const REVIEW_MARKER: string;
export function buildCardTarget(cards: readonly { text?: string; blocks?: readonly Record<string, any>[] }[] | null | undefined): { projectId: string; pullNumber: number } | null;
export function reviewTaskMessage(input: { projectId: string; pullNumber: number }): string;
export function buildReviewSource(client: any, input: { projectId: string; pullNumber: number }): Promise<{ headRef: string; headSha: string; built: string[]; messages: string[] }>;
export function renderReview(input: { pullNumber: number; headSha?: string | null; body: string }): string;
export function cardsCarryReview(cards: readonly unknown[] | null | undefined): boolean;
export function postBuildReview(client: any, input: { projectId: string; pullNumber: number; body: string; allowMerged?: boolean }): Promise<{ posted: true; pullNumber: number; headSha: string; url: string | null }>;
export function startBuildReview(input: {
  cards: readonly Record<string, any>[] | null | undefined;
  threadTs?: string | null;
  post: (payload: { text: string; threadTs?: string | null
  recordNotes?: ((input: { pr: number; text: string }) => Promise<unknown>) | null;
}) => Promise<unknown>;
  startAgent?: (input: { agent: string; message: string }) => Promise<{ agent: string; sessionId: string }>;
  readReply?: (invoked: { agent: string; sessionId: string }) => Promise<unknown>;
  log?: (line: string) => void;
}): Promise<{ started: boolean; projectId?: string; pullNumber?: number; sessionId?: string | null }>;
