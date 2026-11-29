export const TOR_FILE_LIMIT_BYTES: number;
export function torFileSha256(text: string | null | undefined): string;
type Attachment = { id: string; name?: string; url?: string; size?: number; mimeType?: string };
export function pickTorFile(attachments: readonly Attachment[] | null | undefined):
  | { status: "none" }
  | { status: "file"; file: Attachment }
  | { status: "refused"; reason: string };
export function downloadTorFile(input: {
  file: Attachment;
  token: string | null | undefined;
  fetchImpl?: typeof fetch;
}): Promise<
  | { ok: true; text: string; filename: string; mediaType: string; fileId: string; sha256: string }
  | { ok: false; reason: string }
>;
