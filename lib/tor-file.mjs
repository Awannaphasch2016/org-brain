// A TOR attached to the new-project Slack message as a .md or .txt file.
// The TOR agent runs in a hopped session with no Slack token, so the Slack
// channel downloads the file and hands the text over with its sha256;
// create_project refuses text whose hash differs.
import { createHash } from "node:crypto";
import { assessTorUpload, mediaTypeForTorFilename } from "./project-setup.mjs";

export const TOR_FILE_LIMIT_BYTES = 1_000_000;
const SLACK_FILE_HOST = /^(?:files|files-edge|files-origin)\.slack\.com$/;

export function torFileSha256(text) {
  return createHash("sha256").update(Buffer.from(String(text ?? ""), "utf8")).digest("hex");
}

// { status: "none" } when the message has no files, { status: "file", file }
// for exactly one .md/.txt file, and { status: "refused", reason } otherwise.
export function pickTorFile(attachments) {
  const files = (attachments ?? []).filter(Boolean);
  if (files.length === 0) return { status: "none" };
  const tor = files.filter((file) => mediaTypeForTorFilename(file.name));
  if (tor.length === 0) return { status: "refused", reason: "Attach the TOR as a .md or .txt file (up to 1 MB). Other file types are not read." };
  if (tor.length > 1) return { status: "refused", reason: "Attach one TOR file per new project." };
  const file = tor[0];
  if (typeof file.size === "number" && file.size > TOR_FILE_LIMIT_BYTES) return { status: "refused", reason: "The TOR file is larger than 1 MB." };
  return { status: "file", file };
}

async function readCapped(response, limit) {
  if (!response.body?.getReader) {
    const buffer = Buffer.from(await response.arrayBuffer());
    return buffer.byteLength > limit ? null : buffer;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) return null;
      chunks.push(Buffer.from(value));
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  return Buffer.concat(chunks);
}

export async function downloadTorFile({ file, token, fetchImpl = fetch }) {
  let url;
  try {
    url = new URL(String(file?.url ?? ""));
  } catch {
    return { ok: false, reason: "The TOR file has no download link." };
  }
  if (url.protocol !== "https:" || !SLACK_FILE_HOST.test(url.hostname)) return { ok: false, reason: "The TOR file is not a Slack upload." };
  if (!token) return { ok: false, reason: "ISO Workflows could not read Slack files." };
  const response = await fetchImpl(url.toString(), { headers: { authorization: `Bearer ${token}` }, redirect: "follow" });
  if (!response.ok) return { ok: false, reason: `Slack did not return the TOR file (${response.status}).` };
  const type = String(response.headers?.get?.("content-type") ?? "");
  if (type.startsWith("text/html")) return { ok: false, reason: "Slack returned a sign-in page instead of the TOR file." };
  const bytes = await readCapped(response, TOR_FILE_LIMIT_BYTES);
  if (!bytes) return { ok: false, reason: "The TOR file is larger than 1 MB." };
  const mediaType = mediaTypeForTorFilename(file.name);
  const upload = assessTorUpload({ filename: file.name, mediaType, bytes });
  if (!upload.ok) return { ok: false, reason: `The TOR file was refused: ${upload.reason}.` };
  return { ok: true, text: upload.text, filename: file.name, mediaType, fileId: file.id, sha256: torFileSha256(upload.text) };
}
