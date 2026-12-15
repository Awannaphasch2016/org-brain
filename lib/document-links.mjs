// A gate's document PDF as a link in Slack (owner, 2026-12-15): "keep the
// Slack interface clean and compact by providing a clickable link to the PDF
// instead of displaying the attachment preview". An uploaded Slack file
// always shows a preview card, so the PDF is kept in the platform database
// and served at an unguessable link. The link is the key: Slack members open
// it without signing in to anything, as they opened the uploaded file before.
// It does not expire, because a baseline copy must stay readable.
import { randomBytes } from "node:crypto";
import { chapterBaseUrl } from "./orchestrator.mjs";

export const DOCUMENT_PATH = "/eve/v1/documents/:token";
export const DOCUMENT_PUBLIC_PATH = DOCUMENT_PATH.replace(/^\/eve\/v1\//, "/eve/specification/v1/");
// 32 random bytes, base64url: 43 characters.
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export const newDocumentToken = () => randomBytes(32).toString("base64url");
export const isDocumentToken = (token) => typeof token === "string" && TOKEN.test(token);

export function documentLink(token, env = process.env) {
  return `${chapterBaseUrl(env)}${DOCUMENT_PUBLIC_PATH.replace(":token", token)}`;
}

// Keeps the PDF and returns its link. store: the platform store.
export async function keepDocumentPdf(store, { filename, title, bytes }, { env = process.env, token = newDocumentToken() } = {}) {
  await store.saveDocumentPdf({ token, filename, title, pdfBase64: Buffer.from(bytes).toString("base64") });
  return documentLink(token, env);
}

// GET /documents/:token -> the PDF, shown in the browser, or 404.
export async function documentResponse(store, token) {
  const found = isDocumentToken(token) ? await store.documentPdf(token) : null;
  if (!found) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const filename = String(found.filename).replace(/[^A-Za-z0-9._-]/g, "_");
  return new Response(Buffer.from(found.pdf_base64, "base64"), {
    status: 200,
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${filename}"`,
      // The bytes behind a link never change.
      "cache-control": "private, max-age=31536000, immutable",
      "x-robots-tag": "noindex",
      "referrer-policy": "no-referrer",
    },
  });
}
