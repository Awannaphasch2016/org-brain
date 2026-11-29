export const SPECIFICATION_DOCS: ReadonlySet<string>;

export function toWorkspaceRelative(filePath: string):
  | { ok: true; relative: string }
  | { ok: false; reason: string };

export function assessWrite(
  filePath: string,
  options?: {
    allowedDocs?: Iterable<string>;
    allowSrc?: boolean;
    branch?: string;
    torGrant?: { agent: string; projectId: string; branchPrefix: string };
    planGrant?: { agent: string; projectId: string; branchPrefix: string };
    sandboxDraft?: boolean;
  },
):
  | { allowed: true; relative: string }
  | { allowed: false; reason: string };
