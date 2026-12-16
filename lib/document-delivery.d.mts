export type SlackApi = (method: string, body: Record<string, unknown>) => Promise<any>;
export function uploadToSlack(input: { slack: SlackApi; fetchImpl?: typeof fetch; channelId: string; threadTs?: string | null; filename: string; title: string; bytes: Uint8Array; comment?: string; share?: boolean }): Promise<{ fileId: string; permalink: string | null }>;
export type Approver = { name: string | null; title: string | null; organisation: string | null; slackId: string | null };
export function approverIdentity(slack: SlackApi, decision: Record<string, any> | null | undefined): Promise<Approver | null>;
export function approverName(slack: SlackApi, decision: Record<string, any> | null | undefined): Promise<string | null>;
export function documentAttacher(input: {
  createClient: (target?: any) => Promise<any> | any;
  slack: SlackApi;
  channelId: string;
  threadTs?: string | null;
  fetchImpl?: typeof fetch;
  render?: (markdown: string, meta: Record<string, any>) => Promise<{ bytes: Uint8Array; documentId: string; title: string; sourceSha256: string }>;
  now?: () => string;
}): (input: { target: { projectId: string; stage: string; pr: number; headSha: string; repo?: string | null }; status?: "draft" | "approved"; decision?: Record<string, any> | null; ref?: string | null }) => Promise<{ permalink: string | null; documentId: string; fileId: string } | null>;
