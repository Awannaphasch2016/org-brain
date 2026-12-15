import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { documentAttacher } from "../lib/document-delivery.mjs";
import { documentLink, documentResponse, isDocumentToken, keepDocumentPdf, newDocumentToken } from "../lib/document-links.mjs";
import { postRecord } from "../lib/thread-messages.mjs";

const HEAD = "a".repeat(40);
const sha256 = (text) => createHash("sha256").update(text).digest("hex");

function memoryStore() {
  const rows = new Map();
  return {
    rows,
    async saveDocumentPdf({ token, filename, title, pdfBase64 }) {
      rows.set(token, { filename, title, pdf_base64: pdfBase64 });
    },
    async documentPdf(token) {
      return rows.get(token) ?? null;
    },
  };
}

function githubClient(files) {
  return {
    request: async (_method, path) => {
      const match = path.match(/\/contents\/(.+?)\?ref=(.+)$/);
      const key = match ? `${decodeURIComponent(match[1])}@${decodeURIComponent(match[2])}` : path;
      if (!(key in files)) throw Object.assign(new Error("Not Found"), { status: 404 });
      return { content: Buffer.from(files[key]).toString("base64"), encoding: "base64" };
    },
  };
}

test("a document link is unguessable, on Karant's own address, and serves the kept PDF inline", async () => {
  const token = newDocumentToken();
  assert.ok(isDocumentToken(token));
  assert.notEqual(newDocumentToken(), token);
  assert.equal(documentLink(token, { KARANT_PUBLIC_URL: "https://karant.example/" }), `https://karant.example/eve/specification/v1/documents/${token}`);

  const store = memoryStore();
  const link = await keepDocumentPdf(store, { filename: "DEMO-ARCH-PR8-APPROVED.pdf", title: "Architecture design", bytes: Buffer.from("%PDF-1.7 demo") }, { env: { KARANT_PUBLIC_URL: "https://karant.example" }, token });
  assert.equal(link, `https://karant.example/eve/specification/v1/documents/${token}`);

  const ok = await documentResponse(store, token);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("content-type"), "application/pdf");
  assert.equal(ok.headers.get("content-disposition"), 'inline; filename="DEMO-ARCH-PR8-APPROVED.pdf"');
  assert.equal(Buffer.from(await ok.arrayBuffer()).toString(), "%PDF-1.7 demo");

  assert.equal((await documentResponse(store, newDocumentToken())).status, 404, "an unknown token");
  assert.equal((await documentResponse(store, "../etc/passwd")).status, 404, "not a token");
});

test("with a kept PDF, the draft posts nothing of its own and the approved copy is one line with the link and no preview", async () => {
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "users.info") return { ok: true, user: { real_name: "Approver", profile: { title: "PM" } } };
    if (method === "auth.test") return { ok: true, team: "Example Org" };
    return { ok: true };
  };
  const kept = [];
  const attach = documentAttacher({
    createClient: async () => githubClient({
      [`projects/demo/docs/uat-report.md@${HEAD}`]: "# Architecture",
      [`projects/demo/project.yaml@${HEAD}`]: 'id: demo\ntitle: "Demo"\n',
      ["projects/demo/docs/uat-report.md@" + "m".repeat(40)]: "# Architecture",
    }),
    slack,
    channelId: "C1",
    threadTs: "1.0",
    render: async (markdown) => ({ bytes: Buffer.from("%PDF-"), documentId: "DEMO-ARCH-PR8", title: "Architecture design: Demo <v2>", sourceSha256: sha256(markdown) }),
    keep: async (pdf) => {
      kept.push(pdf);
      return `https://karant.example/eve/specification/v1/documents/T${kept.length}`;
    },
  });

  const draft = await attach({ target: { projectId: "demo", stage: "uat", pr: 8, headSha: HEAD } });
  assert.equal(draft.permalink, "https://karant.example/eve/specification/v1/documents/T1", "the gate card carries this link");
  assert.equal(kept[0].filename, "DEMO-ARCH-PR8-DRAFT.pdf");
  assert.equal(calls.filter((c) => c.method.startsWith("files.") || c.method === "chat.postMessage").length, 0, "no upload and no message for the draft");

  await attach({ target: { projectId: "demo", stage: "uat", pr: 8, headSha: HEAD }, status: "approved", ref: "m".repeat(40), decision: { decidedBy: "slack:T1:U0CFRUV378D", decidedAt: "2026-12-15T07:00:00.000Z" } });
  const posted = calls.filter((c) => c.method === "chat.postMessage");
  assert.equal(posted.length, 1);
  assert.equal(posted[0].body.thread_ts, "1.0");
  assert.equal(posted[0].body.unfurl_links, false);
  assert.equal(posted[0].body.unfurl_media, false);
  assert.equal(posted[0].body.text, "Baseline copy of the approved <https://karant.example/eve/specification/v1/documents/T2|Architecture design: Demo &lt;v2&gt;> (PDF). It may arrive after the next step has started.");
  assert.equal(calls.filter((c) => c.method.startsWith("files.")).length, 0, "nothing uploaded to Slack");
});

test("every message karant.ai posts asks Slack for no link or file preview", async () => {
  const sent = [];
  await postRecord(async (method, body) => sent.push({ method, body }), { channelId: "C1", threadTs: "1.0" }, { text: "See https://github.com/x/y/pull/8" });
  assert.equal(sent[0].method, "chat.postMessage");
  assert.equal(sent[0].body.unfurl_links, false);
  assert.equal(sent[0].body.unfurl_media, false);
});
