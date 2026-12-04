export const DATABASE_CATCH_UP_KIND: string;
export function codeCardProject(messages: readonly Record<string, any>[] | null | undefined): { stage: string; pr: number; headSha: string; projectId: string } | null;
export const CATCH_UP_ATTEMPTS: number;
export const NOTHING_RUNNING: string;
export function catchUpRecord(projectId: string, line: string | null, options?: { failed?: boolean; next?: string | null }): { text: string; blocks: Record<string, any>[] };
export function caughtUp(messages: readonly Record<string, any>[] | null | undefined, projectId: string): boolean;
export function databaseCatcher(input: {
  createClient: (target?: any) => Promise<any>;
  readText: (client: any, path: string, ref: string) => Promise<string | null>;
  catchUp: (input: { decision: Record<string, any>; mergeCommit: string | null; architecture?: string | null; catchUp?: boolean }) => Promise<string | null>;
  ref?: string;
  pendingDecision?: ((messages: readonly Record<string, any>[] | null) => Promise<{ pr: number; step?: string | null; url?: string | null } | null>) | null;
}): (input: { slack: (method: string, body: Record<string, unknown>) => Promise<any>; channelId: string; threadTs: string; messages: readonly Record<string, any>[] }) => Promise<{ status: string } | null>;
