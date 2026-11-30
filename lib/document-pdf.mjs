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
import { ROBOTO_MEDIUM, ROBOTO_REGULAR } from "./fonts/roboto.mjs";

const STAGE_DOCUMENT_TYPE = Object.freeze({
  tor: { code: "TOR", name: "Terms of Reference" },
  "project-plan": { code: "PLAN", name: "Project Plan" },
  srs: { code: "SRS", name: "Software Requirements Specification" },
  architecture: { code: "ARCH", name: "Software Architecture" },
  planning: { code: "ISSUES", name: "Feature-Issue Plan" },
  implementation: { code: "IMPL", name: "Implementation Report" },
  testing: { code: "TEST", name: "Test Report" },
  uat: { code: "UAT", name: "User Acceptance Test Report" },
  release: { code: "REL", name: "Release Notes" },
  closure: { code: "CLOSE", name: "Project Closure Report" },
});

export function documentType(stage) {
  return STAGE_DOCUMENT_TYPE[stage] ?? { code: String(stage ?? "DOC").toUpperCase(), name: "Project Document" };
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

// The fonts live in pdfmake's in-memory file system, from lib/fonts: a
// bundled function has no font files on disk. Italic text uses the upright
// faces, which keeps the embedded fonts to two.
let fontsReady = false;
function pdfmake() {
  const instance = pdfmakeModule?.default ?? pdfmakeModule;
  if (!fontsReady) {
    instance.sharedVirtualfs.writeFileSync("Roboto-Regular.ttf", Buffer.from(ROBOTO_REGULAR, "base64"));
    instance.sharedVirtualfs.writeFileSync("Roboto-Medium.ttf", Buffer.from(ROBOTO_MEDIUM, "base64"));
    instance.addFonts({
      Roboto: { normal: "Roboto-Regular.ttf", bold: "Roboto-Medium.ttf", italics: "Roboto-Regular.ttf", bolditalics: "Roboto-Medium.ttf" },
    });
    // The document is made only from our own Markdown: no file or URL is fetched.
    instance.setUrlAccessPolicy?.(() => false);
    instance.setLocalAccessPolicy?.(() => false);
    fontsReady = true;
  }
  return instance;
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
        out.push({ text: decode(token.text), ...style, font: "Roboto", background: COLORS.band, fontSize: 9 });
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
        else out.push({ text: decode(token.text), ...style });
        break;
      case "escape":
        out.push({ text: decode(token.text), ...style });
        break;
      default:
        if (typeof token.text === "string") out.push({ text: decode(token.text), ...style });
    }
  }
  return out;
}

function decode(text) {
  return String(text ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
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
    const lead = item.task ? `${item.checked ? "☑" : "☐"} ` : "";
    if (lead && parts[0]?.text) parts[0] = { ...parts[0], text: [lead, ...[].concat(parts[0].text)] };
    return parts.length === 1 ? { ...parts[0], margin: [0, 0, 0, 2] } : { stack: parts };
  });
  return token.ordered ? { ol: items, margin: [0, 0, 0, 6], start: Number(token.start) || 1 } : { ul: items, margin: [0, 0, 0, 6] };
}

function tableBlock(token) {
  const header = token.header.map((cell) => ({ text: inline(cell.tokens), bold: true, fillColor: COLORS.band }));
  const rows = token.rows.map((row) => row.map((cell) => ({ text: inline(cell.tokens) })));
  return {
    table: { headerRows: 1, widths: header.map(() => "*"), body: [header, ...rows], dontBreakRows: true },
    layout: { hLineColor: () => COLORS.rule, vLineColor: () => COLORS.rule, hLineWidth: () => 0.5, vLineWidth: () => 0.5, paddingTop: () => 3, paddingBottom: () => 3 },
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
  return [{ text: label, bold: true, color: COLORS.muted, fillColor: COLORS.band }, { text: value ?? "—" }];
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
    { text: meta.projectTitle || meta.projectId, fontSize: 11, color: COLORS.muted, margin: [0, 60, 0, 6] },
    { text: title, fontSize: 24, bold: true, color: COLORS.accent, margin: [0, 0, 0, 4] },
    { text: type.name, fontSize: 13, color: COLORS.ink, margin: [0, 0, 0, 28] },
    { text: "Document control", fontSize: 12, bold: true, margin: [0, 0, 0, 6] },
    {
      table: {
        widths: [140, "*"],
        body: [
          controlRow("Document ID", id),
          controlRow("Document type", type.name),
          controlRow("Project", `${meta.projectTitle ? `${meta.projectTitle} ` : ""}(${meta.projectId})`),
          controlRow("Status", status),
          controlRow("Version", meta.pr ? `Pull request #${meta.pr}, commit ${String(meta.commit ?? "").slice(0, 12)}` : String(meta.commit ?? "").slice(0, 12)),
          controlRow("Prepared by", meta.preparedBy ?? "ISO Workflows"),
          controlRow("Approved by", meta.status === "approved" ? `${meta.approvedBy ?? "—"} on ${day(meta.approvedAt)}, recorded at the ISO Workflows gate` : "Pending: approval is the owner's decision on the gate card"),
          controlRow("Generated", day(meta.generatedAt)),
          controlRow("Source", `projects/${meta.projectId}/${meta.path ?? ""}`),
          controlRow("Source SHA-256", sourceSha),
        ],
      },
      layout: { hLineColor: () => COLORS.rule, vLineColor: () => COLORS.rule, hLineWidth: () => 0.5, vLineWidth: () => 0.5, paddingTop: () => 4, paddingBottom: () => 4 },
      fontSize: 9,
    },
    { text: "Revision history", fontSize: 12, bold: true, margin: [0, 18, 0, 6] },
    {
      table: {
        headerRows: 1,
        widths: [80, 70, 110, "*"],
        body: [
          ["Version", "Date", "Status", "Change"].map((text) => ({ text, bold: true, fillColor: COLORS.band })),
          ...revisions.map((revision) => [revision.version, revision.date, revision.status, revision.change]),
        ],
      },
      layout: { hLineColor: () => COLORS.rule, vLineColor: () => COLORS.rule, hLineWidth: () => 0.5, vLineWidth: () => 0.5, paddingTop: () => 4, paddingBottom: () => 4 },
      fontSize: 9,
    },
    {
      text: "This PDF is made from the Markdown document in the project's git repository. The SHA-256 above identifies that Markdown exactly; the repository is the record.",
      fontSize: 8,
      color: COLORS.muted,
      margin: [0, 18, 0, 0],
      pageBreak: "after",
    },
  ];
  return {
    info: { title: `${title} (${id})`, author: meta.preparedBy ?? "ISO Workflows", subject: type.name, keywords: `${id} ${status} sha256:${sourceSha}` },
    pageSize: "A4",
    pageMargins: [40, 56, 40, 56],
    defaultStyle: { font: "Roboto", fontSize: 9.5, lineHeight: 1.2, color: COLORS.ink },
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
