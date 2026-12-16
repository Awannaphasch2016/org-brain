// A gate's document as a PDF in the thread (iteration 3, PR-7): a draft at the
// card, the approved version after Approve. The PDF carries document control
// and the SHA-256 of the Markdown it was made from.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { approverIdentity, approverName, documentAttacher, uploadToSlack } from "../lib/document-delivery.mjs";
import { approverLine, breakableRuns, documentDefinition, documentId, documentTitle, markdownToContent, renderDocumentPdf, sha256 } from "../lib/document-pdf.mjs";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const HEAD = "6216ae5f771caf4db57265a80b271f9490d46089";
const SRS = readFileSync(new URL("../projects/task-tracker-lite-7655/docs/srs.md", import.meta.url), "utf8");

function texts(node, out = []) {
  if (node == null) return out;
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((child) => texts(child, out));
  else if (typeof node === "object") {
    for (const key of ["text", "stack", "ul", "ol", "columns", "content"]) if (key in node) texts(node[key], out);
    if (node.table?.body) texts(node.table.body, out);
  }
  return out;
}

test("the PDF opens with document control: id, status, approver, and the source's SHA-256", () => {
  const meta = { projectId: "task-tracker-lite-7655", projectTitle: "Task Tracker Lite", stage: "srs", status: "approved", pr: 163, commit: "928fb43ae5d8dff4d36be806eadd35d67a1e4242", path: "docs/srs.md", approvedBy: "Anak (U0CFRUV378D)", approvedAt: "2026-11-30T14:12:39.415Z", generatedAt: "2026-11-30T15:00:00.000Z" };
  const definition = documentDefinition(SRS, meta);
  const cover = texts(definition.content.slice(0, 7)).join("\n");
  assert.match(cover, /Document control/);
  assert.match(cover, /TASK-TRACKER-LITE-7655-SRS-PR163/);
  assert.match(cover, /Software Requirements Specification/);
  assert.match(cover, /Anak \(U0CFRUV378D\) on 2026-11-30, recorded at the karant.ai gate/);
  assert.ok(cover.includes(sha256(SRS)), "the full SHA-256 of the Markdown is on the cover");
  assert.equal(definition.watermark, undefined, "an approved document has no draft watermark");
  assert.match(definition.footer(3, 24).columns[1].text, /^Page 3 of 24$/);
  assert.match(definition.footer(3, 24).columns[0].text, new RegExp(`^Source SHA-256 ${sha256(SRS).slice(0, 16)}`));
  assert.match(definition.header(2).columns[1].text, /TASK-TRACKER-LITE-7655-SRS-PR163 · Approved/);
  assert.equal(definition.header(1), null, "the cover has no running header");
});

test("a draft says so on every page and has no approver yet", () => {
  const definition = documentDefinition("# UAT report\n\nText.", { projectId: "demo", stage: "uat", status: "draft", pr: 191, commit: HEAD, generatedAt: "2026-11-30T00:00:00.000Z" });
  assert.equal(definition.watermark.text, "DRAFT");
  assert.match(texts(definition.content.slice(0, 7)).join("\n"), /Pending: approval is the owner's decision on the gate card/);
  assert.match(definition.header(2).columns[1].text, /Draft for approval/);
});

test("Markdown becomes headings, paragraphs, lists, tables, and code; Mermaid is shown as its source", () => {
  const content = markdownToContent("# Title\n\nSome **bold** and `code` text.\n\n- one\n- two\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```mermaid\ngraph TD; A-->B\n```\n");
  assert.equal(content[0].headlineLevel, 1);
  assert.deepEqual(content[1].text.map((run) => run.text).join(""), "Some bold and code text.");
  assert.ok(content[1].text.some((run) => run.bold && run.text === "bold"));
  assert.equal(content[2].ul.length, 2);
  assert.equal(content[3].table.body.length, 2);
  assert.match(texts(content[4]).join(" "), /graph TD; A-->B/);
  assert.match(texts(content[4]).join(" "), /Diagram source \(Mermaid\)/);
  assert.equal(documentTitle("# Task Tracker Lite SRS\n", "srs"), "Task Tracker Lite SRS");
  assert.equal(documentTitle("no heading", "uat"), "User Acceptance Test Report");
  assert.equal(documentId({ projectId: "demo", stage: "release", pr: 7 }), "DEMO-REL-PR7");
});

test("the 7655 SRS renders to a PDF", async () => {
  const pdf = await renderDocumentPdf(SRS, { projectId: "task-tracker-lite-7655", stage: "srs", status: "draft", pr: 163, commit: HEAD, path: "docs/srs.md" });
  assert.equal(pdf.bytes.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.bytes.length > 50_000);
  assert.equal(pdf.sourceSha256, sha256(SRS));
  assert.ok(pdf.bytes.includes(Buffer.from(`sha256:${sha256(SRS)}`)), "the PDF's keywords carry the source hash");
});

function slackFake() {
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "files.getUploadURLExternal") return { ok: true, upload_url: "https://files.slack.com/upload/v1/abc", file_id: "F1" };
    if (method === "files.completeUploadExternal") return { ok: true, files: [{ id: "F1", title: body.files[0].title }] };
    if (method === "files.info") return { ok: true, file: { permalink: "https://example.slack.com/files/U/F1/doc.pdf" } };
    if (method === "users.info") return { ok: true, user: { real_name: "Anak Wannaphaschaiyong", profile: { title: "Project Manager" } } };
    if (method === "auth.test") return { ok: true, team: "Example Org" };
    return { ok: true };
  };
  return { calls, slack };
}

test("the upload asks for a URL, sends the bytes, and shares the file in the thread", async () => {
  const { calls, slack } = slackFake();
  const sent = [];
  const result = await uploadToSlack({ slack, fetchImpl: async (url, init) => { sent.push({ url, init }); return { ok: true }; }, channelId: "C1", threadTs: "1.0", filename: "X.pdf", title: "X", bytes: Buffer.from("%PDF-1"), comment: "For your decision" });
  assert.deepEqual(calls.map((call) => call.method), ["files.getUploadURLExternal", "files.completeUploadExternal", "files.info"]);
  assert.equal(calls[0].body.length, 6);
  assert.equal(sent[0].url, "https://files.slack.com/upload/v1/abc");
  assert.deepEqual(calls[1].body, { files: [{ id: "F1", title: "X" }], channel_id: "C1", thread_ts: "1.0", initial_comment: "For your decision" });
  assert.equal(result.permalink, "https://example.slack.com/files/U/F1/doc.pdf");
});

test("share false uploads without sharing and posts one link line in the thread (option A)", async () => {
  const { calls, slack } = slackFake();
  const result = await uploadToSlack({ slack, fetchImpl: async () => ({ ok: true }), channelId: "C1", threadTs: "1.0", filename: "X.pdf", title: "X", bytes: Buffer.from("%PDF-1"), comment: "For your decision: X (draft PDF).", share: false });
  assert.deepEqual(calls.map((call) => call.method), ["files.getUploadURLExternal", "files.completeUploadExternal", "files.info", "chat.postMessage"]);
  assert.deepEqual(calls[1].body, { files: [{ id: "F1", title: "X" }] }, "no channel, so Slack shows no preview");
  assert.deepEqual(calls[3].body, { channel: "C1", thread_ts: "1.0", text: "For your decision: X (draft PDF). <https://example.slack.com/files/U/F1/doc.pdf|Open the PDF>", unfurl_links: false, unfurl_media: false });
  assert.equal(result.permalink, "https://example.slack.com/files/U/F1/doc.pdf");
});

test("share false with no link from Slack fails, naming the file, instead of posting a line without the PDF", async () => {
  const calls = [];
  const slack = async (method, body) => {
    calls.push(method);
    if (method === "files.getUploadURLExternal") return { ok: true, upload_url: "https://files.slack.com/upload/v1/abc", file_id: "F9" };
    if (method === "files.completeUploadExternal") return { ok: true, files: [{ id: "F9" }] };
    if (method === "files.info") return { ok: false, error: "file_not_found" };
    return { ok: true };
  };
  await assert.rejects(uploadToSlack({ slack, fetchImpl: async () => ({ ok: true }), channelId: "C1", threadTs: "1.0", filename: "X.pdf", title: "X", bytes: Buffer.from("%PDF-1"), share: false }), /F9/);
  assert.equal(calls.includes("chat.postMessage"), false);
});

test("a project with pdf_delivery: link gets the link line; others keep the shared file", async () => {
  for (const [yaml, shared] of [['id: demo\npdf_delivery: link\n', false], ['id: demo\n', true]]) {
    const { calls, slack } = slackFake();
    const client = githubClient({ [`projects/demo/docs/uat-report.md@${HEAD}`]: "# UAT report", [`projects/demo/project.yaml@${HEAD}`]: yaml });
    const attach = documentAttacher({ createClient: async () => client, slack, channelId: "C1", threadTs: "1.0", fetchImpl: async () => ({ ok: true }), render: async () => ({ bytes: Buffer.from("%PDF-"), documentId: "D", title: "T" }) });
    await attach({ target: { projectId: "demo", stage: "uat", pr: 1, headSha: HEAD } });
    assert.equal("channel_id" in calls.find((call) => call.method === "files.completeUploadExternal").body, shared);
    assert.equal(calls.some((call) => call.method === "chat.postMessage"), !shared);
  }
});

function githubClient(files) {
  return {
    owner: "o",
    repo: "r",
    request: async (method, path) => {
      const match = path.match(/\/contents\/(.+?)\?ref=(.+)$/);
      const key = match ? `${decodeURIComponent(match[1])}@${decodeURIComponent(match[2])}` : path;
      if (!(key in files)) {
        const error = new Error("Not Found");
        error.status = 404;
        throw error;
      }
      return { content: Buffer.from(files[key]).toString("base64"), encoding: "base64" };
    },
  };
}

test("the attacher makes the draft from the commit being decided, and the approved version names the approver", async () => {
  const { calls, slack } = slackFake();
  const renders = [];
  const client = githubClient({
    [`projects/demo/docs/uat-report.md@${HEAD}`]: "# UAT report\n\nAll met.",
    [`projects/demo/project.yaml@${HEAD}`]: 'id: demo\ntitle: "Task Tracker Lite"\n',
    ["projects/demo/docs/uat-report.md@" + "m".repeat(40)]: "# UAT report\n\nAll met.",
  });
  const attach = documentAttacher({
    createClient: async () => client,
    slack,
    channelId: "C1",
    threadTs: "1.0",
    fetchImpl: async () => ({ ok: true }),
    render: async (markdown, meta) => {
      renders.push(meta);
      return { bytes: Buffer.from("%PDF-"), documentId: "DEMO-UAT-PR191", title: "UAT report (DEMO-UAT-PR191)", sourceSha256: sha256(markdown) };
    },
    now: () => "2026-11-30T17:00:00.000Z",
  });
  const draft = await attach({ target: { projectId: "demo", stage: "uat", pr: 191, headSha: HEAD } });
  assert.equal(draft.permalink, "https://example.slack.com/files/U/F1/doc.pdf");
  assert.equal(renders[0].status, "draft");
  assert.equal(renders[0].projectTitle, "Task Tracker Lite");
  assert.equal(renders[0].commit, HEAD);
  assert.equal(calls.find((call) => call.method === "files.getUploadURLExternal").body.filename, "DEMO-UAT-PR191-DRAFT.pdf");

  await attach({ target: { projectId: "demo", stage: "uat", pr: 191, headSha: HEAD }, status: "approved", ref: "m".repeat(40), decision: { decidedBy: "slack:T1:U0CFRUV378D", decidedAt: "2026-11-30T16:59:31.184Z" } });
  assert.equal(renders[1].status, "approved");
  assert.deepEqual(renders[1].approver, { name: "Anak Wannaphaschaiyong", title: "Project Manager", organisation: "Example Org", slackId: "U0CFRUV378D" });
  assert.equal(renders[1].approvedAt, "2026-11-30T16:59:31.184Z");
  assert.equal(renders[1].commit, "m".repeat(40));

  assert.equal(await attach({ target: { projectId: "demo", stage: "setup", pr: 1, headSha: HEAD } }), null, "setup has no document");
});

test("the approver falls back to their id when Slack cannot name them, and nothing is guessed", async () => {
  assert.equal(await approverName(async () => { throw new Error("down"); }, { decidedBy: "slack:T1:U0CFRUV378D" }), "U0CFRUV378D");
  assert.equal(await approverName(async () => ({ ok: true }), null), null);
  const noTitle = await approverIdentity(async (method) => (method === "users.info" ? { ok: true, user: { real_name: "Anak Wannaphaschaiyong", profile: {} } } : { ok: false, error: "missing_scope" }), { decidedBy: "slack:T1:U0CFRUV378D" });
  assert.deepEqual(noTitle, { name: "Anak Wannaphaschaiyong", title: null, organisation: null, slackId: "U0CFRUV378D" });
});

test("an approved document names the individual with position and organisation, and has a sign-off block", () => {
  const approver = { name: "Anak Wannaphaschaiyong", title: "Project Manager", organisation: "Example Org", slackId: "U0CFRUV378D" };
  assert.equal(approverLine({ approver }), "Anak Wannaphaschaiyong, Project Manager, Example Org");
  assert.equal(approverLine({ approver: { ...approver, title: null } }), "Anak Wannaphaschaiyong, Example Org");
  const definition = documentDefinition("# SRS\n\nText.", { projectId: "demo", stage: "srs", status: "approved", pr: 163, commit: "928fb43ae5d8dff4d36be806eadd35d67a1e4242", approver, approvedAt: "2026-11-30T14:12:39.415Z", generatedAt: "2026-11-30T15:00:00.000Z" });
  const cover = texts(definition.content).join("\n");
  assert.match(cover, /Anak Wannaphaschaiyong, Project Manager, Example Org on 2026-11-30, recorded at the karant.ai gate/);
  assert.match(cover, /Approval\nName\nAnak Wannaphaschaiyong\nPosition\nProject Manager\nOrganisation\nExample Org\nDate\n2026-11-30/);
  assert.match(cover, /Pull request #163, merge commit 928fb43ae5d8, Slack user U0CFRUV378D/);
  const draft = texts(documentDefinition("# SRS", { projectId: "demo", stage: "srs", status: "draft", pr: 163, commit: "abc" }).content).join("\n");
  assert.doesNotMatch(draft, /^Approval$/m, "a draft has no sign-off block yet");
});

test("Thai text breaks only between words, with nothing visible between them", () => {
  const runs = breakableRuns("ผู้ใช้ต้องสามารถสร้างงานได้ (FR-001)", { bold: true });
  const words = runs.filter((run) => run.text !== "\u200B").map((run) => run.text);
  assert.deepEqual(words.slice(0, 4), ["ผู้", "ใช้", "ต้อง", "สามารถ"]);
  assert.equal(words.join(""), "ผู้ใช้ต้องสามารถสร้างงานได้ (FR-001)", "no character is lost or added");
  const marks = runs.filter((run) => run.text === "\u200B");
  assert.ok(marks.length >= 5);
  assert.ok(marks.every((run) => run.fontSize === 0.1), "break marks take no visible space");
  assert.ok(runs.filter((run) => run.text !== "\u200B").every((run) => run.bold === true), "style is kept on every word");
  assert.deepEqual(breakableRuns("Plain English text.", { italics: true }), [{ text: "Plain English text.", italics: true }]);
});

test("a Thai document renders with Thai glyphs", async () => {
  const thai = "# ข้อกำหนดความต้องการซอฟต์แวร์\n\n| รหัส | ความต้องการ |\n| --- | --- |\n| FR-001 | ผู้ใช้ต้องสามารถเปลี่ยนสถานะงานเป็นกำลังดำเนินการหรือเสร็จสิ้นได้ทุกเวลาโดยไม่ต้องรอผู้ดูแลระบบอนุมัติก่อน |\n";
  const pdf = await renderDocumentPdf(thai, { projectId: "demo", projectTitle: "ระบบติดตามงาน", stage: "srs", status: "draft", pr: 1, commit: "abc" });
  assert.equal(pdf.bytes.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.bytes.includes(Buffer.from("Sarabun")), "Sarabun is embedded");
});

test("the card links the draft PDF, posted just before it; a failed PDF never stops the card", async () => {
  const card = renderGateCard({ projectId: "demo", stage: "uat", repo: "o/r", pr: 191, headSha: HEAD });
  const posts = [];
  await deliverPhaseOutput({ cards: [card], post: async (payload) => posts.push(payload), review: null, attachDocument: async ({ target }) => ({ permalink: `https://slack/files/${target.pr}.pdf`, documentId: "D" }) });
  const links = posts[0].blocks.find((block) => block.block_id === "gate:links").text.text;
  // L-112: the links follow the order of a review; the file to keep is last.
  assert.match(links, /^<https:\/\/github\.com\/o\/r\/blob\/[^|]+\|View results>  ·  .*  ·  <https:\/\/slack\/files\/191\.pdf\|View draft acceptance report>$/);

  const failing = [];
  await deliverPhaseOutput({ cards: [card], post: async (payload) => failing.push(payload), review: null, attachDocument: async () => { throw new Error("upload failed"); } });
  assert.equal(failing.length, 2, "the card, then the next step");
  assert.doesNotMatch(failing[0].blocks.find((block) => block.block_id === "gate:links").text.text, /View draft/);
});

test("the renderer reads no files at run time, so it works inside a bundled function", () => {
  // A bundled Vercel function has no node_modules folder: fonts come from
  // lib/fonts/sarabun.mjs, and pdfmake is imported statically so the bundler
  // includes it (checked against eve's real build output, 2026-11-30).
  const source = readFileSync(new URL("../lib/document-pdf.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(source, /createRequire|require\.resolve|readFileSync/);
  assert.match(source, /^import pdfmakeModule from "pdfmake";$/m);
  const fonts = readFileSync(new URL("../lib/fonts/sarabun.mjs", import.meta.url), "utf8");
  assert.match(fonts, /^export const SARABUN_REGULAR = "AAEAAA/m, "a TrueType font");
  assert.ok(readFileSync(new URL("../lib/fonts/Sarabun-OFL.txt", import.meta.url), "utf8").includes("SIL Open Font License"), "the font's licence ships with it");
});
