export function isDesignImportRequest(text: string | null | undefined): boolean;
export function requestDesignImport(input: {
  client: any;
  store: any;
  settings: any;
  projectKey: string;
  place: { threadTs: string; channelId: string; teamId?: string | null; userId?: string | null };
  start?: (input: Record<string, any>) => Promise<Record<string, any>>;
  read?: (client: any, input: { projectKey: string; ref: string }) => Promise<{ path: string; html: string }[]>;
}): Promise<{ status: "started" | "running" | "imported" | "no-screens" | "problems"; ref?: string; run?: Record<string, any>; documents?: number; problems?: string[] }>;
export function designImportReply(outcome: { status?: string; ref?: string; documents?: number; problems?: string[] } | null | undefined): string;
