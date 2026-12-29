// Owner, 2026-12-10 (org-brain-ui #16): a reply to an agent can carry files,
// on every channel, as in any chatbot. Step 1 takes text files only:
// .md, .txt, .csv and .json, up to 1 MB each, at most 5 per reply. Anything
// else is refused with the file's name and why, and nothing is stored unread.
//
// A file is kept unchanged in the project's repository, under
// projects/<id>/intake/replies/<UTC stamp>-<name>, on the branch
// replies/<id>: the record of what people sent, never merged, so the
// project's main branch still changes only through approved pull requests.
// The agent receives each file's text with the reply.
import { appendCommitOnBranch } from "./github.mjs";

export const REPLY_FILE_LIMIT_BYTES = 1_000_000;
export const REPLY_FILES_PER_MESSAGE = 5;
export const REPLY_FILE_TYPES = Object.freeze({ md: "text/markdown", txt: "text/plain", csv: "text/csv", json: "application/json" });
const SLACK_FILE_HOST = /(^|\.)slack(-files)?\.com$/i;

const extensionOf = (name) => String(name ?? "").toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";

// Which of a message's files are taken, and why the others are not.
// Returns { accepted: [file], refused: [{ name, reason }] }.
export function pickReplyFiles(attachments) {
  const accepted = [];
  const refused = [];
  for (const file of (attachments ?? []).filter(Boolean)) {
    const name = String(file.name ?? "file");
    if (!REPLY_FILE_TYPES[extensionOf(name)]) refused.push({ name, reason: "only .md, .txt, .csv and .json files are read for now" });
    else if (typeof file.size === "number" && file.size > REPLY_FILE_LIMIT_BYTES) refused.push({ name, reason: "it is larger than 1 MB" });
    else if (accepted.length >= REPLY_FILES_PER_MESSAGE) refused.push({ name, reason: `at most ${REPLY_FILES_PER_MESSAGE} files are read per reply` });
    else accepted.push(file);
  }
  return { accepted, refused };
}

// Downloads one Slack file as UTF-8 text, or says why it could not be read.
export async function downloadReplyFile({ file, token, fetchImpl = fetch }) {
  const name = String(file?.name ?? "file");
  let url;
  try {
    url = new URL(String(file?.url ?? ""));
  } catch {
    return { ok: false, name, reason: "it has no download link" };
  }
  if (url.protocol !== "https:" || !SLACK_FILE_HOST.test(url.hostname)) return { ok: false, name, reason: "it is not a Slack upload" };
  if (!token) return { ok: false, name, reason: "karant.ai could not read Slack files" };
  let bytes;
  try {
    const response = await fetchImpl(url.toString(), { headers: { authorization: `Bearer ${token}` }, redirect: "follow" });
    if (!response.ok) return { ok: false, name, reason: `Slack did not return it (${response.status})` };
    if (String(response.headers?.get?.("content-type") ?? "").startsWith("text/html")) return { ok: false, name, reason: "Slack returned a sign-in page instead of the file" };
    bytes = Buffer.from(await response.arrayBuffer());
  } catch {
    // A dropped connection loses this file only, never the person's reply.
    return { ok: false, name, reason: "the download from Slack failed" };
  }
  if (bytes.byteLength > REPLY_FILE_LIMIT_BYTES) return { ok: false, name, reason: "it is larger than 1 MB" };
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, name, reason: "it is not UTF-8 text" };
  }
  if (extensionOf(name) === "json") {
    try {
      JSON.parse(text);
    } catch {
      return { ok: false, name, reason: "it is not valid JSON" };
    }
  }
  return { ok: true, name, text };
}

// A safe file name: letters, digits, dot, dash and underscore only.
export function safeFileName(name) {
  const cleaned = String(name ?? "file").normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+/, "").slice(-80);
  return cleaned || "file";
}

export function replyFilePath(projectId, name, now = new Date()) {
  return numberedPath(projectId, name, now, 1);
}

function numberedPath(projectId, name, now, number) {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  return `projects/${projectId}/intake/replies/${stamp}-${number > 1 ? `${number}-` : ""}${safeFileName(name)}`;
}

// One path per file. Two names can become the same safe name (two files
// called notes.md, or two Thai names, which both become "txt"); the later
// one gets a number, so it never replaces the earlier one in the commit.
function distinctPaths(projectId, files, now) {
  const taken = new Set();
  return files.map((file) => {
    let number = 1;
    while (taken.has(numberedPath(projectId, file.name, now, number))) number += 1;
    const path = numberedPath(projectId, file.name, now, number);
    taken.add(path);
    return path;
  });
}

// Commits the files on the project's replies branch. Returns their paths.
export async function storeReplyFiles(client, { projectId, files, by = "", baseBranch = "main", now = new Date() }) {
  const paths = distinctPaths(projectId, files, now);
  const stored = files.map((file, index) => ({ path: paths[index], name: file.name, text: file.text }));
  await appendCommitOnBranch(client, {
    baseBranch,
    branch: `replies/${projectId}`,
    message: `Files from a reply in ${projectId}${by ? ` by ${by}` : ""}: ${stored.map((file) => file.name).join(", ")}`,
    files: stored.map((file) => ({ path: file.path, content: file.text })),
  });
  return stored;
}

// The reply as the agent receives it: the typed text, then each file.
export function withReplyFiles(text, stored) {
  if (!stored?.length) return String(text ?? "");
  const files = stored.map((file) => `--- File: ${file.name} (kept at ${file.path}) ---\n${file.text}\n--- End of ${file.name} ---`);
  return [String(text ?? ""), "", `The person attached ${stored.length === 1 ? "this file" : `these ${stored.length} files`} to the reply:`, ...files].join("\n");
}

// What the person is told privately about files that were not read.
export function refusedFilesNotice(refused) {
  if (!refused?.length) return null;
  return `Not read: ${refused.map((file) => `${file.name} (${file.reason})`).join("; ")}. Nothing was stored for ${refused.length === 1 ? "it" : "them"}. Your message went on without ${refused.length === 1 ? "it" : "them"}.`;
}
