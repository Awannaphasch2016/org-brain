// A project document as a PDF a client can review and sign off (iteration 3,
// PR-7): a cover with a document-control table (ISO 9001:2015 §7.5, control
// of documented information), a revision history, the document itself, and on
// every page its id, status, and page number. The footer carries the SHA-256
// of the Markdown it was made from, so a PDF can always be traced to the
// baseline in git. PDFs are made on demand and never committed (AGENTS.md).
//
// A draft (at the gate) carries a DRAFT watermark; the approved version is
// made from the merge commit after Approve and names the approver.
//
// Mermaid diagrams are shown as their source in a box, with a note that
// GitHub renders them; rendering them here would need a browser.
import { createHash } from "node:crypto";
import { marked } from "marked";
import pdfmakeModule from "pdfmake";
import { SARABUN_REGULAR, SARABUN_SEMIBOLD } from "./fonts/sarabun.mjs";
import { deliverableFor } from "./phases.mjs";

// The document's type, from the step registry (lib/phases.mjs).
export function documentType(stage) {
  const deliverable = deliverableFor(stage);
  return deliverable ? { code: deliverable.code, name: deliverable.name } : { code: String(stage ?? "DOC").toUpperCase(), name: "Project Document" };
}

export function sha256(text) {
  return createHash("sha256").update(String(text ?? ""), "utf8").digest("hex");
}

// The document's id: the project id, the document type, and the pull request
// that produced this version, so draft and approved copies of the same
// version share it.
export function documentId({ projectId, stage, pr }) {
  return `${String(projectId ?? "").toUpperCase()}-${documentType(stage).code}${pr ? `-PR${pr}` : ""}`;
}

const COLORS = { ink: "#1f2933", muted: "#616e7c", rule: "#cbd2d9", band: "#f0f4f8", accent: "#1f4e79" };

// Every ruled table of the document (control, sign-off, revisions, Markdown
// tables) has the same thin lines and cell padding.
const GRID_LAYOUT = { hLineColor: () => COLORS.rule, vLineColor: () => COLORS.rule, hLineWidth: () => 0.5, vLineWidth: () => 0.5, paddingTop: () => 3, paddingBottom: () => 3 };

// The fonts live in pdfmake's in-memory file system, from lib/fonts: a
// bundled function has no font files on disk. Sarabun covers Thai and Latin
// (client documents are in Thai). Italic text uses the upright faces, which
// keeps the embedded fonts to two.
let fontsReady = false;
function pdfmake() {
  const instance = pdfmakeModule?.default ?? pdfmakeModule;
  if (!fontsReady) {
    instance.sharedVirtualfs.writeFileSync("Sarabun-Regular.ttf", Buffer.from(SARABUN_REGULAR, "base64"));
    instance.sharedVirtualfs.writeFileSync("Sarabun-SemiBold.ttf", Buffer.from(SARABUN_SEMIBOLD, "base64"));
    instance.addFonts({
      Sarabun: { normal: "Sarabun-Regular.ttf", bold: "Sarabun-SemiBold.ttf", italics: "Sarabun-Regular.ttf", bolditalics: "Sarabun-SemiBold.ttf" },
    });
    // The document is made only from our own Markdown: no file or URL is fetched.
    instance.setUrlAccessPolicy?.(() => false);
    instance.setLocalAccessPolicy?.(() => false);
    fontsReady = true;
  }
  return instance;
}

// Thai has no spaces between words, so a line can only break where a word
// ends. Node's Thai word segmenter finds the words; between two of them goes a
// zero-width space at a near-zero size, which the line breaker treats as a
// break opportunity and which shows nothing (Sarabun has no glyph for it).
const THAI = /[\u0E00-\u0E7F]/;
const thaiWords = typeof Intl?.Segmenter === "function" ? new Intl.Segmenter("th", { granularity: "word" }) : null;
const BREAK = { text: "\u200B", fontSize: 0.1 };

export function breakableRuns(text, style = {}) {
  const value = String(text ?? "");
  if (!thaiWords || !THAI.test(value)) return [{ text: value, ...style }];
  const runs = [];
  let previous = "";
  for (const { segment } of thaiWords.segment(value)) {
    const joins = previous && !/\s$/.test(previous) && !/^\s/.test(segment) && (THAI.test(previous.slice(-1)) || THAI.test(segment[0]));
    if (joins) runs.push({ ...style, ...BREAK });
    const last = runs.at(-1);
    if (last && !joins && last.text !== BREAK.text) last.text += segment;
    else runs.push({ text: segment, ...style });
    previous = segment;
  }
  return runs;
}

// Inline Markdown tokens to pdfmake text runs.
function inline(tokens, style = {}) {
  const out = [];
  for (const token of tokens ?? []) {
    switch (token.type) {
      case "strong":
        out.push(...inline(token.tokens, { ...style, bold: true }));
        break;
      case "em":
        out.push(...inline(token.tokens, { ...style, italics: true }));
        break;
      case "del":
        out.push(...inline(token.tokens, { ...style, decoration: "lineThrough" }));
        break;
      case "codespan":
        // Code is shown as written: Markdown reads no entities inside it.
        out.push(...breakableRuns(token.text, { ...style, background: COLORS.band, fontSize: 9 }));
        break;
      case "link":
        out.push(...inline(token.tokens, { ...style, color: COLORS.accent, link: /^https?:\/\//.test(token.href) ? token.href : undefined }));
        break;
      case "br":
        out.push({ text: "\n", ...style });
        break;
      case "image":
        out.push({ text: `[image: ${token.text || token.href}]`, ...style, italics: true, color: COLORS.muted });
        break;
      case "text":
        if (token.tokens?.length) out.push(...inline(token.tokens, style));
        else out.push(...breakableRuns(decode(token.text), style));
        break;
      case "escape":
        out.push(...breakableRuns(decode(token.text), style));
        break;
      default:
        if (typeof token.text === "string") out.push(...breakableRuns(decode(token.text), style));
    }
  }
  return out;
}

// "&amp;" comes last, so "&amp;lt;" reads as the text "&lt;" and not as "<".
function decode(text) {
  return String(text ?? "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

const HEADING_SIZE = { 1: 18, 2: 14, 3: 12, 4: 11, 5: 10, 6: 10 };

function block(token) {
  switch (token.type) {
    case "heading":
      return {
        text: inline(token.tokens),
        fontSize: HEADING_SIZE[token.depth] ?? 10,
        bold: true,
        color: token.depth <= 2 ? COLORS.accent : COLORS.ink,
        margin: [0, token.depth <= 2 ? 14 : 10, 0, 4],
        headlineLevel: token.depth,
        tocItem: token.depth <= 2,
      };
    case "paragraph":
      return { text: inline(token.tokens), margin: [0, 0, 0, 6] };
    case "list":
      return listBlock(token);
    case "table":
      return tableBlock(token);
    case "code":
      return codeBlock(token);
    case "blockquote":
      return { stack: token.tokens.map(block).filter(Boolean), margin: [12, 0, 0, 6], color: COLORS.muted };
    case "hr":
      return { canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5, lineColor: COLORS.rule }], margin: [0, 6, 0, 6] };
    case "html":
      return null;
    case "space":
      return null;
    case "text":
      return { text: inline(token.tokens ?? [{ type: "text", text: token.text }]), margin: [0, 0, 0, 4] };
    default:
      return typeof token.text === "string" ? { text: decode(token.text), margin: [0, 0, 0, 6] } : null;
  }
}

function listBlock(token) {
  const items = token.items.map((item) => {
    const parts = (item.tokens ?? []).map(block).filter(Boolean);
    // Plain characters: Sarabun has no glyph for a drawn checkbox, so ticked
    // and open boxes would look the same.
    const lead = item.task ? `${item.checked ? "[x]" : "[ ]"} ` : "";
    if (lead && parts[0]?.text) parts[0] = { ...parts[0], text: [lead, ...[].concat(parts[0].text)] };
    return parts.length === 1 ? { ...parts[0], margin: [0, 0, 0, 2] } : { stack: parts };
  });
  return token.ordered ? { ol: items, margin: [0, 0, 0, 6], start: Number.isInteger(token.start) ? token.start : 1 } : { ul: items, margin: [0, 0, 0, 6] };
}

function tableBlock(token) {
  const header = token.header.map((cell) => ({ text: inline(cell.tokens), bold: true, fillColor: COLORS.band }));
  const rows = token.rows.map((row) => row.map((cell) => ({ text: inline(cell.tokens) })));
  // Short columns (ids, statuses, dates) take only the room they need; the
  // rest share the width.
  const longest = token.header.map((cell, column) => Math.max(String(cell.text ?? "").length, ...token.rows.map((row) => String(row[column]?.text ?? "").length)));
  const widths = longest.map((length) => (length <= 14 ? "auto" : "*"));
  if (!widths.includes("*")) widths[widths.length - 1] = "*";
  return {
    table: { headerRows: 1, widths, body: [header, ...rows], dontBreakRows: true },
    layout: GRID_LAYOUT,
    fontSize: 8.5,
    margin: [0, 2, 0, 8],
  };
}

function codeBlock(token) {
  const mermaid = /^mermaid\b/i.test(String(token.lang ?? ""));
  const box = {
    table: { widths: ["*"], body: [[{ text: token.text, fontSize: 8, color: COLORS.ink, preserveLeadingSpaces: true }]] },
    layout: { fillColor: () => COLORS.band, hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 4, paddingBottom: () => 4 },
    margin: [0, 2, 0, mermaid ? 2 : 8],
  };
  if (!mermaid) return box;
  return { stack: [box, { text: "Diagram source (Mermaid). The diagram is drawn in the document on GitHub.", italics: true, fontSize: 8, color: COLORS.muted, margin: [0, 0, 0, 8] }] };
}

export function markdownToContent(markdown) {
  const tokens = marked.lexer(String(markdown ?? ""), { gfm: true });
  return tokens.map(block).filter(Boolean);
}

// The document's title: its first top-level heading, else the type's name.
export function documentTitle(markdown, stage) {
  const heading = String(markdown ?? "").match(/^#\s+(.+?)\s*$/m);
  return heading ? heading[1].replace(/[*_`]/g, "") : documentType(stage).name;
}

function controlRow(label, value) {
  return [{ text: label, bold: true, color: COLORS.muted, fillColor: COLORS.band }, { text: breakableRuns(value ?? "—") }];
}

// The approver as the document names them: real name, job title, and
// organisation (owner, 2026-11-30: client sign-off names the individual).
// approver: { name, title, organisation, slackId }; approvedBy is the older
// single-string form.
export function approverLine(meta) {
  const approver = meta.approver ?? null;
  if (!approver) return meta.approvedBy ?? "—";
  return [approver.name ?? approver.slackId ?? "—", approver.title, approver.organisation].filter(Boolean).join(", ");
}

function signOff(meta) {
  const approver = meta.approver ?? {};
  const rows = [
    controlRow("Name", approver.name ?? meta.approvedBy ?? "—"),
    controlRow("Position", approver.title ?? "—"),
    controlRow("Organisation", approver.organisation ?? "—"),
    controlRow("Date", day(meta.approvedAt)),
    controlRow("Method", "Electronic approval on the karant.ai gate card in Slack; the decision is recorded on the pull request"),
    controlRow("Approval record", `Pull request #${meta.pr ?? "—"}${meta.commit ? `, merge commit ${String(meta.commit).slice(0, 12)}` : ""}${approver.slackId ? `, Slack user ${approver.slackId}` : ""}`),
  ];
  return [
    { text: "Approval", fontSize: 12, bold: true, margin: [0, 12, 0, 4] },
    {
      table: { widths: [140, "*"], body: rows },
      layout: GRID_LAYOUT,
      fontSize: 9,
    },
  ];
}

function day(iso) {
  return iso ? String(iso).slice(0, 10) : "—";
}

// meta: { projectId, projectTitle, stage, status ("draft" | "approved"), pr,
// commit, generatedAt, preparedBy, approvedBy, approvedAt, revisions }
export function documentDefinition(markdown, meta) {
  const type = documentType(meta.stage);
  const status = meta.status === "approved" ? "Approved" : "Draft for approval";
  const id = documentId(meta);
  const sourceSha = sha256(markdown);
  const title = documentTitle(markdown, meta.stage);
  const revisions = meta.revisions?.length
    ? meta.revisions
    : [{ version: meta.pr ? `PR #${meta.pr}` : "1", date: day(meta.approvedAt ?? meta.generatedAt), status, change: meta.status === "approved" ? `Approved at the ${type.name.toLowerCase()} gate` : "Submitted for approval" }];
  const cover = [
    { text: breakableRuns(meta.projectTitle || meta.projectId), fontSize: 11, color: COLORS.muted, margin: [0, 12, 0, 4] },
    { text: breakableRuns(title), fontSize: 20, bold: true, color: COLORS.accent, margin: [0, 0, 0, 2] },
    { text: type.name, fontSize: 12, color: COLORS.ink, margin: [0, 0, 0, 16] },
    { text: "Document control", fontSize: 12, bold: true, margin: [0, 0, 0, 4] },
    {
      table: {
        widths: [140, "*"],
        body: [
          controlRow("Document ID", id),
          controlRow("Document type", type.name),
          controlRow("Project", `${meta.projectTitle ? `${meta.projectTitle} ` : ""}(${meta.projectId})`),
          controlRow("Status", status),
          controlRow("Version", meta.pr ? `Pull request #${meta.pr}, commit ${String(meta.commit ?? "").slice(0, 12)}` : String(meta.commit ?? "").slice(0, 12)),
          controlRow("Prepared by", meta.preparedBy ?? "karant.ai"),
          controlRow("Approved by", meta.status === "approved" ? `${approverLine(meta)} on ${day(meta.approvedAt)}, recorded at the karant.ai gate` : "Pending: approval is the owner's decision on the gate card"),
          controlRow("Generated", day(meta.generatedAt)),
          controlRow("Source", `projects/${meta.projectId}/${meta.path ?? ""}`),
          controlRow("Source SHA-256", sourceSha),
        ],
      },
      layout: GRID_LAYOUT,
      fontSize: 9,
    },
    ...(meta.status === "approved" ? signOff(meta) : []),
    { text: "Revision history", fontSize: 12, bold: true, margin: [0, 12, 0, 4] },
    {
      table: {
        headerRows: 1,
        widths: [80, 70, 110, "*"],
        body: [
          ["Version", "Date", "Status", "Change"].map((text) => ({ text, bold: true, fillColor: COLORS.band })),
          ...revisions.map((revision) => [revision.version, revision.date, revision.status, revision.change]),
        ],
      },
      layout: GRID_LAYOUT,
      fontSize: 9,
    },
    {
      text: "This PDF is made from the Markdown document in the project's git repository. The SHA-256 above identifies that Markdown exactly; the repository is the record.",
      fontSize: 8,
      color: COLORS.muted,
      margin: [0, 10, 0, 0],
      pageBreak: "after",
    },
  ];
  return {
    info: { title: `${title} (${id})`, author: meta.preparedBy ?? "karant.ai", subject: type.name, keywords: `${id} ${status} sha256:${sourceSha}` },
    pageSize: "A4",
    pageMargins: [40, 56, 40, 56],
    defaultStyle: { font: "Sarabun", fontSize: 9.5, lineHeight: 1.2, color: COLORS.ink },
    ...(meta.status === "approved" ? {} : { watermark: { text: "DRAFT", color: "#9aa5b1", opacity: 0.12, bold: true, angle: -45 } }),
    header: (page) =>
      page === 1
        ? null
        : { columns: [{ text: title, color: COLORS.muted }, { text: `${id} · ${status}`, alignment: "right", color: COLORS.muted }], fontSize: 8, margin: [40, 24, 40, 0] },
    footer: (page, pages) => ({
      columns: [{ text: `Source SHA-256 ${sourceSha.slice(0, 16)}…`, color: COLORS.muted }, { text: `Page ${page} of ${pages}`, alignment: "right", color: COLORS.muted }],
      fontSize: 8,
      margin: [40, 16, 40, 0],
    }),
    content: [...cover, ...markdownToContent(markdown)],
  };
}

export async function renderDocumentPdf(markdown, meta) {
  const definition = documentDefinition(markdown, { generatedAt: new Date().toISOString(), ...meta });
  const buffer = await pdfmake().createPdf(definition).getBuffer();
  return { bytes: Buffer.from(buffer), sourceSha256: sha256(markdown), documentId: documentId(meta), title: definition.info.title };
}
