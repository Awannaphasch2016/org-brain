type SlackApi = (method: string, body: Record<string, unknown>) => Promise<any>;
export function recentThreads(slack: SlackApi, channelId: string, now?: number): Promise<{ threadTs: string; rootUser: string | null }[]>;
export function watchThread(input: {
  slack: SlackApi;
  channelId: string;
  teamId?: string | null;
  threadTs: string;
  rootUser?: string | null;
  allowedUserIds?: readonly string[];
  readReply?: (input: Record<string, any>) => Promise<any>;
  deliver?: (input: Record<string, any>) => Promise<unknown>;
  readRegister?: ((target: { stage: string; pr: number; headSha: string; projectId: string }) => Promise<string | null>) | null;
  recordNotes?: ((input: { pr: number; text: string }) => Promise<unknown>) | null;
  documentsFor?: ((where: { channelId: string; threadTs: string | null }) => any) | null;
  findPreview?: ((target: { projectId: string; stage: string; pr: number; headSha: string }) => Promise<{ url?: string; label?: string; note?: string } | null>) | null;
}): Promise<{ status: string; ended?: boolean; nextIndex?: number }>;
export function runPhaseWatch(input: {
  slack: SlackApi;
  channelIds: readonly string[];
  teamId?: string | null;
  allowedUserIds: readonly string[];
  now?: number;
  log?: (line: string) => void;
  watch?: typeof watchThread;
  readRegister?: ((target: { stage: string; pr: number; headSha: string; projectId: string }) => Promise<string | null>) | null;
  recordNotes?: ((input: { pr: number; text: string }) => Promise<unknown>) | null;
  documentsFor?: ((where: { channelId: string; threadTs: string | null }) => any) | null;
  findPreview?: ((target: { projectId: string; stage: string; pr: number; headSha: string }) => Promise<{ url?: string; label?: string; note?: string } | null>) | null;
}): Promise<Array<{ threadTs: string; status: string }>>;
