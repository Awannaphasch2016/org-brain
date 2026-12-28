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
import { keepDocumentPdf } from "./document-links.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { postRecord } from "./thread-messages.mjs";
import { readRepoTextFile } from "./github.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { stageDocumentPath } from "./slack-gate.mjs";
import { clientFor } from "./thread-target.mjs";

// Slack's external upload: ask for an upload URL, send the bytes, then share
// the file in the thread. Returns the file's permalink.
//
// share = false (owner, 2026-12-15, option A): the file is uploaded but not
// shared into the channel, so Slack shows no large preview; one line with a
// link to it is posted in the thread instead. Whether people in the channel
// can open that link is what a test project checks first (pdf_delivery: link
// in its project.yaml) before every project changes.
export async function uploadToSlack({ slack, fetchImpl = fetch, channelId, threadTs, filename, title, bytes, comment, share = true }) {
  const ticket = await slack("files.getUploadURLExternal", { filename, length: bytes.length });
  if (!ticket?.ok || !ticket.upload_url || !ticket.file_id) throw new Error(`files.getUploadURLExternal failed: ${String(ticket?.error ?? "no response")}`);
  const sent = await fetchImpl(ticket.upload_url, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: bytes });
  if (!sent?.ok) throw new Error(`file upload failed: ${sent?.status ?? "no response"}`);
  const done = await slack("files.completeUploadExternal", share ? {
    files: [{ id: ticket.file_id, title }],
    channel_id: channelId,
    ...(threadTs ? { thread_ts: threadTs } : {}),
    ...(comment ? { initial_comment: comment } : {}),
  } : { files: [{ id: ticket.file_id, title }] });
  if (!done?.ok) throw new Error(`files.completeUploadExternal failed: ${String(done?.error ?? "no response")}`);
  let permalink = done.files?.find((file) => file?.id === ticket.file_id)?.permalink ?? null;
  if (!permalink) {
    const info = await slack("files.info", { file: ticket.file_id }).catch(() => null);
    permalink = info?.file?.permalink ?? null;
  }
  if (!share) {
    // Zane's review (#612): a line without a link would leave the PDF
    // unreachable with no error, so that case fails instead.
    if (!permalink) throw new Error(`the PDF ${ticket.file_id} was uploaded but Slack gave no link to it`);
    const lead = comment ? comment.replace(/\s+$/, "") : title;
    const posted = await postRecord(slack, { channelId, threadTs }, { text: `${lead} <${permalink}|Open the PDF>` });
    if (!posted?.ok) throw new Error(`the PDF ${ticket.file_id} was uploaded but its link line was not posted: ${String(posted?.error ?? "no response")}`);
  }
  return { fileId: ticket.file_id, permalink };
}

// The approver as the PDF names them (owner, 2026-11-30): their real name and
// job title from their Slack profile, and the organisation as the Slack
// workspace's name. decidedBy is "slack:<team>:<user>" (lib/slack-gate.mjs).
// users.info needs users:read and auth.test needs no scope; both are already
// granted. A field Slack does not have is left out, never guessed.
export async function approverIdentity(slack, decision) {
  const slackId = String(decision?.decidedBy ?? "").split(":").pop() ?? "";
  if (!/^[UW][A-Z0-9]+$/.test(slackId)) return decision?.decidedBy ? { name: String(decision.decidedBy), title: null, organisation: null, slackId: null } : null;
  const info = await Promise.resolve(slack("users.info", { user: slackId })).catch(() => null);
  const user = info?.ok === false ? null : info?.user ?? null;
  const name = user?.real_name || user?.profile?.real_name_normalized || user?.profile?.real_name || user?.profile?.display_name || user?.name || null;
  const title = user?.profile?.title?.trim() || null;
  const auth = await Promise.resolve(slack("auth.test", {})).catch(() => null);
  const organisation = auth?.ok ? auth.team ?? null : null;
  return { name, title, organisation, slackId };
}

// The older single-line form, kept for callers that print one string.
export async function approverName(slack, decision) {
  const identity = await approverIdentity(slack, decision);
  if (!identity) return null;
  if (!identity.slackId) return identity.name; // decided outside Slack: the recorded name is all there is
  return identity.name ? `${identity.name} (${identity.slackId})` : identity.slackId;
}

// Keeps a PDF in the platform database and returns its link, or null when
// the platform has no database (then the PDF is uploaded to Slack as before).
async function keepInPlatform(pdf) {
  if (!databaseConfigured()) return null;
  return keepDocumentPdf(await platform(), pdf);
}

// attach({ target: { projectId, stage, pr, headSha }, status, decision, ref })
// -> { permalink, documentId } or null when the stage has no document.
// permalink is the PDF's link: the draft card carries it as a button, and the
// approved copy is one line in the thread with the link (owner, 2026-12-15:
// a link, not an uploaded file with its preview). keep: ({ filename, title,
// bytes }) => link or null.
export function documentAttacher({ createClient, slack, channelId, threadTs, fetchImpl = fetch, render = renderDocumentPdf, now = () => new Date().toISOString(), keep = keepInPlatform }) {
  return async ({ target, status = "draft", decision = null, ref = null }) => {
    const path = stageDocumentPath(target?.stage);
    if (!path || !target?.projectId) return null;
    const commit = ref ?? target.headSha;
    const client = await clientFor(createClient, target);
    const markdown = await readRepoTextFile(client, `projects/${target.projectId}/${path}`, commit);
    if (!markdown) return null;
    const yaml = await readRepoTextFile(client, `projects/${target.projectId}/project.yaml`, commit).catch(() => null);
    let projectTitle = null;
    let share = true;
    try {
      const parsed = yaml ? parseSimpleYaml(yaml) : null;
      projectTitle = parsed?.title ?? null;
      share = String(parsed?.pdf_delivery ?? "").trim() !== "link";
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
      approver: approved ? await approverIdentity(slack, decision) : null,
      approvedAt: approved ? decision?.decidedAt ?? now() : null,
    });
    const filename = `${pdf.documentId}-${approved ? "APPROVED" : "DRAFT"}.pdf`;
    // Owner's walkthrough, 2026-12-14: this file is made after the merge, so
    // it lands under the next step's chapter. "Approved: …" there read like a
    // second approval of the new step; the line now names itself as a copy.
    const link = await keep({ filename, title: pdf.title, bytes: pdf.bytes });
    if (link) {
      // The draft's link goes on its gate card; a message of its own would repeat it.
      if (approved) {
        const posted = await postRecord(slack, { channelId, threadTs }, {
          text: `Baseline copy of the approved <${link}|${slackLinkText(pdf.title)}> (PDF). It may arrive after the next step has started.`,
        });
        if (posted?.ok === false) throw new Error(`posting the baseline link failed: ${String(posted.error ?? "no reason given")}`);
      }
      return { permalink: link, documentId: pdf.documentId, fileId: null };
    }
    const comment = approved ? `Baseline copy (PDF) of the approved ${pdf.title}. It may arrive after the next step has started.` : `For your decision: ${pdf.title} (draft PDF).`;
    const uploaded = await uploadToSlack({ slack, fetchImpl, channelId, threadTs, filename, title: pdf.title, bytes: pdf.bytes, comment, share });
    return { permalink: uploaded.permalink, documentId: pdf.documentId, fileId: uploaded.fileId };
  };
}

// Text inside a Slack link: <, > and & would end or break it.
function slackLinkText(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\|/g, "/");
}
