// Puts a gate's document in the Slack thread as a PDF (iteration 3, PR-7):
// a draft for the person's decision when the gate card is posted, and the
// approved version, naming the approver, once the gate has recorded Approve.
// The PDF is made from the Markdown at the commit being decided (or the merge
// commit), so it is always the reviewed text.
//
// This module reaches node:crypto (through document-pdf.mjs), so it is wired
// in by the Slack channel and the gate; workflow tool bodies never import it
// (F-031).
import { renderDocumentPdf } from "./document-pdf.mjs";
import { readRepoTextFile } from "./github.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { stageDocumentPath } from "./slack-gate.mjs";

// Slack's external upload: ask for an upload URL, send the bytes, then share
// the file in the thread. Returns the file's permalink.
export async function uploadToSlack({ slack, fetchImpl = fetch, channelId, threadTs, filename, title, bytes, comment }) {
  const ticket = await slack("files.getUploadURLExternal", { filename, length: bytes.length });
  if (!ticket?.ok || !ticket.upload_url || !ticket.file_id) throw new Error(`files.getUploadURLExternal failed: ${String(ticket?.error ?? "no response")}`);
  const sent = await fetchImpl(ticket.upload_url, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: bytes });
  if (!sent?.ok) throw new Error(`file upload failed: ${sent?.status ?? "no response"}`);
  const done = await slack("files.completeUploadExternal", {
    files: [{ id: ticket.file_id, title }],
    channel_id: channelId,
    ...(threadTs ? { thread_ts: threadTs } : {}),
    ...(comment ? { initial_comment: comment } : {}),
  });
  if (!done?.ok) throw new Error(`files.completeUploadExternal failed: ${String(done?.error ?? "no response")}`);
  let permalink = done.files?.find((file) => file?.id === ticket.file_id)?.permalink ?? null;
  if (!permalink) {
    const info = await slack("files.info", { file: ticket.file_id }).catch(() => null);
    permalink = info?.file?.permalink ?? null;
  }
  return { fileId: ticket.file_id, permalink };
}

// The approver as the PDF names them: their Slack name and id. decidedBy is
// "slack:<team>:<user>" (lib/slack-gate.mjs).
export async function approverName(slack, decision) {
  const id = String(decision?.decidedBy ?? "").split(":").pop() ?? "";
  if (!/^[UW][A-Z0-9]+$/.test(id)) return decision?.decidedBy ? String(decision.decidedBy) : null;
  const info = await Promise.resolve(slack("users.info", { user: id })).catch(() => null);
  const name = info?.user?.real_name || info?.user?.profile?.real_name || info?.user?.name || null;
  return name ? `${name} (${id})` : id;
}

// attach({ target: { projectId, stage, pr, headSha }, status, decision, ref })
// -> { permalink, documentId } or null when the stage has no document.
export function documentAttacher({ createClient, slack, channelId, threadTs, fetchImpl = fetch, render = renderDocumentPdf, now = () => new Date().toISOString() }) {
  return async ({ target, status = "draft", decision = null, ref = null }) => {
    const path = stageDocumentPath(target?.stage);
    if (!path || !target?.projectId) return null;
    const commit = ref ?? target.headSha;
    const client = await createClient();
    const markdown = await readRepoTextFile(client, `projects/${target.projectId}/${path}`, commit);
    if (!markdown) return null;
    const yaml = await readRepoTextFile(client, `projects/${target.projectId}/project.yaml`, commit).catch(() => null);
    let projectTitle = null;
    try {
      projectTitle = yaml ? parseSimpleYaml(yaml)?.title ?? null : null;
    } catch {
      projectTitle = null;
    }
    const approved = status === "approved";
    const pdf = await render(markdown, {
      projectId: target.projectId,
      projectTitle,
      stage: target.stage,
      status: approved ? "approved" : "draft",
      pr: target.pr,
      commit,
      path,
      generatedAt: now(),
      approvedBy: approved ? await approverName(slack, decision) : null,
      approvedAt: approved ? decision?.decidedAt ?? now() : null,
    });
    const filename = `${pdf.documentId}-${approved ? "APPROVED" : "DRAFT"}.pdf`;
    const comment = approved ? `Approved: ${pdf.title}. This is the version recorded as the baseline.` : `For your decision: ${pdf.title} (draft PDF).`;
    const uploaded = await uploadToSlack({ slack, fetchImpl, channelId, threadTs, filename, title: pdf.title, bytes: pdf.bytes, comment });
    return { permalink: uploaded.permalink, documentId: pdf.documentId, fileId: uploaded.fileId };
  };
}
