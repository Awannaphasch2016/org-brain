// CD-040: an organisation's knowledge sources. Agents can find, read, and
// cite documents, read-only, and only for the organisation of the project
// they work on, although one Google account can see both organisations'
// folders and one person belongs to both.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { readOnlyDrive, refusalReason, serviceAccountFrom } from "../lib/google-drive.mjs";
import { knowledge } from "../lib/knowledge.mjs";
import { platformFixture } from "./platform-harness.mjs";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const ENV = { GOOGLE_SERVICE_ACCOUNT_KEY: JSON.stringify({ client_email: "reader@example.iam.gserviceaccount.com", private_key: privateKey }) };
const DOC = "application/vnd.google-apps.document";
const FOLDER = "application/vnd.google-apps.folder";

// One Google account that can see two organisations' folders.
function google({ internalRoot, clientRoot }) {
  const files = [
    { id: "i-readme", name: "readme", mimeType: DOC, parents: [internalRoot], text: "Internal readme. Our pricing rules are here.", version: "7" },
    { id: "i-sub", name: "playbooks", mimeType: FOLDER, parents: [internalRoot] },
    { id: "i-deploy", name: "deploy.md", mimeType: "text/markdown", parents: ["i-sub"], text: "# Deploy\nUse the staging project first.", headRevisionId: "rev-9" },
    { id: "i-logo", name: "logo.png", mimeType: "image/png", parents: [internalRoot], text: "" },
    { id: "c-readme", name: "readme", mimeType: DOC, parents: [clientRoot], text: "Client readme. Brand colours and tone.", version: "3" },
    { id: "c-contract", name: "contract", mimeType: DOC, parents: [clientRoot], text: "Contract. Agreed pricing per sprint.", version: "12" },
  ];
  const requests = [];
  const json = (body, status = 200) => ({ ok: status < 300, status, json: async () => body, text: async () => JSON.stringify(body) });
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const parsed = new URL(url);
    requests.push({ method, host: parsed.host, path: parsed.pathname });
    if (parsed.host === "oauth2.googleapis.com") {
      const scope = JSON.parse(Buffer.from(new URLSearchParams(init.body).get("assertion").split(".")[1], "base64url").toString()).scope;
      requests.at(-1).scope = scope;
      return json({ access_token: "token" });
    }
    if (method !== "GET") return json({ error: "a Viewer cannot change anything" }, 403);
    const view = (file) => ({ id: file.id, name: file.name, mimeType: file.mimeType, parents: file.parents, modifiedTime: "2026-12-05T07:34:00.000Z", version: file.version, headRevisionId: file.headRevisionId, webViewLink: `https://docs.google.com/document/d/${file.id}` });
    if (parsed.pathname === "/drive/v3/files") {
      const q = parsed.searchParams.get("q");
      const parent = q.match(/^'([^']+)' in parents/);
      if (parent) return json({ files: files.filter((file) => file.parents.includes(parent[1])).map(view) });
      const text = q.match(/^fullText contains '(.*)' and/);
      if (text) return json({ files: files.filter((file) => (file.text ?? "").toLowerCase().includes(text[1].toLowerCase())).map((file) => ({ id: file.id })) });
    }
    const one = parsed.pathname.match(/^\/drive\/v3\/files\/([^/]+)(\/export)?$/);
    const file = one && files.find((entry) => entry.id === one[1]);
    if (file) return { ok: true, status: 200, json: async () => view(file), text: async () => file.text };
    return json({ error: "not found" }, 404);
  };
  return { fetchImpl, requests };
}

async function world() {
  const fixture = await platformFixture();
  const { store, internal, client } = fixture;
  const internalRoot = (await store.knowledgeSources(internal.id))[0].address;
  const clientRoot = (await store.knowledgeSources(client.id))[0].address;
  await store.createProject({ orgId: internal.id, key: "internal-tool", workflowDefinition: "prototype", repository: "internal-org/internal-tool" });
  const fake = google({ internalRoot, clientRoot });
  const drive = readOnlyDrive(serviceAccountFrom(ENV, "GOOGLE_SERVICE_ACCOUNT_KEY"), { fetchImpl: fake.fetchImpl });
  return { ...fixture, ...fake, kb: knowledge(store, { env: ENV, drive }) };
}
const CLIENT_PROJECT = "task-tracker-lite-1675";
const ANAK = { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" };

test("an agent finds and reads its organisation's documents, with what it needs to cite them", async () => {
  const { kb, db } = await world();
  assert.deepEqual((await kb.sources({ projectKey: "internal-tool" })).map((source) => source.access), ["read_only"]);
  const listed = await kb.search({ projectKey: "internal-tool" });
  // Nested folders are followed; every type is listed.
  assert.deepEqual(listed.documents.map((document) => document.path).sort(), ["logo.png", "playbooks/deploy.md", "readme"]);
  const read = await kb.read({ projectKey: "internal-tool", documentId: "i-deploy" });
  assert.equal(read.text, "# Deploy\nUse the staging project first.");
  assert.deepEqual(read.cite, { title: "deploy.md", path: "playbooks/deploy.md", source: "karant-knowledge-base", url: "https://docs.google.com/document/d/i-deploy", modified: "2026-12-05T07:34:00.000Z", revision: "rev-9" });
  // A Google Doc is exported as text; its version is the revision recorded.
  assert.equal((await kb.read({ projectKey: "internal-tool", documentId: "i-readme" })).cite.revision, "7");
  // A file that is not text is said to be unreadable, not guessed at.
  const image = await kb.read({ projectKey: "internal-tool", documentId: "i-logo" });
  assert.equal(image.read, false);
  assert.match(image.reason, /image\/png file, which cannot be read as text yet/);
  // Each retrieval is on record: which document, which revision, for which project.
  const retrievals = (await db.query("select document_id, revision from knowledge_retrievals order by at, document_id", [])).rows;
  assert.deepEqual(retrievals.map((row) => `${row.document_id}@${row.revision}`).sort(), ["i-deploy@rev-9", "i-logo@null", "i-readme@7"].sort());
});

test("knowledge does not cross organisations, although one Google account sees both folders", async () => {
  const { kb } = await world();
  // The client's project sees the client's documents only.
  assert.deepEqual((await kb.search({ projectKey: CLIENT_PROJECT })).documents.map((document) => document.id).sort(), ["c-contract", "c-readme"]);
  // "pricing" is in a document of each organisation; each project finds its own only.
  assert.deepEqual((await kb.search({ projectKey: CLIENT_PROJECT, query: "pricing" })).documents.map((document) => document.id), ["c-contract"]);
  assert.deepEqual((await kb.search({ projectKey: "internal-tool", query: "pricing" })).documents.map((document) => document.id), ["i-readme"]);
  // Reading the other organisation's document by its id is refused, in both directions.
  await assert.rejects(() => kb.read({ projectKey: CLIENT_PROJECT, documentId: "i-readme" }), /not in a knowledge source of this project's organisation/);
  await assert.rejects(() => kb.read({ projectKey: "internal-tool", documentId: "c-contract" }), /not in a knowledge source of this project's organisation/);
  // Being a member of both organisations changes nothing: the project decides.
  assert.deepEqual((await kb.search({ projectKey: CLIENT_PROJECT, actor: ANAK, query: "pricing" })).documents.map((document) => document.id), ["c-contract"]);
});

test("the person the agent works for must be a member of the project's organisation", async () => {
  const { kb, store, db, anak, client } = await world();
  assert.equal((await kb.read({ projectKey: CLIENT_PROJECT, actor: ANAK, documentId: "c-readme", sessionId: "sess-spec-1" })).read, true);
  // The read is on record with who it was for and the phase agent's session (K2).
  const [row] = (await db.query("select actor_user_id, session_id, document_path from knowledge_retrievals where document_id = 'c-readme'", [])).rows;
  assert.deepEqual({ ...row, actor_user_id: String(row.actor_user_id) }, { actor_user_id: String(anak.id), session_id: "sess-spec-1", document_path: "readme" });
  await assert.rejects(() => kb.search({ projectKey: CLIENT_PROJECT, actor: { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0STRANGER" } }), /not a member of the project's organisation/);
  await store.revokeMember({ orgId: client.id, userId: anak.id });
  await assert.rejects(() => kb.read({ projectKey: CLIENT_PROJECT, actor: ANAK, documentId: "c-readme" }), /not a member of the project's organisation/);
  // A project the registry does not know has no knowledge at all.
  await assert.rejects(() => kb.search({ projectKey: "unknown-project" }), /not registered with an organisation/);
});

test("the Drive client can only read", async () => {
  const { kb, requests } = await world();
  await kb.search({ projectKey: "internal-tool", query: "deploy" });
  await kb.read({ projectKey: "internal-tool", documentId: "i-readme" });
  // The only request that is not a GET is the token exchange, and it asks for the read-only scope.
  const others = requests.filter((request) => request.method !== "GET");
  assert.ok(others.length >= 1);
  for (const request of others) assert.deepEqual({ host: request.host, scope: request.scope }, { host: "oauth2.googleapis.com", scope: "https://www.googleapis.com/auth/drive.readonly" });
  // The client has no operation that writes.
  const drive = readOnlyDrive({ clientEmail: "x", privateKey });
  assert.deepEqual(Object.keys(drive).sort(), ["matching", "text", "tree"]);
  const source = await readFile(new URL("../lib/google-drive.mjs", import.meta.url), "utf8");
  assert.equal((source.match(/method: "(POST|PUT|PATCH|DELETE)"/g) ?? []).length, 1, "only the token exchange");
  assert.equal(/auth\/drive(?!\.readonly)/.test(source), false, "never the full Drive scope");
  // The credential is looked up by the name a source records, and a missing one is named.
  assert.throws(() => serviceAccountFrom({}, "GOOGLE_SERVICE_ACCOUNT_KEY"), /GOOGLE_SERVICE_ACCOUNT_KEY is not set/);
  assert.throws(() => serviceAccountFrom({ GOOGLE_SERVICE_ACCOUNT_KEY: "not json" }, "GOOGLE_SERVICE_ACCOUNT_KEY"), /not a service account key/);
});

test("a refused Drive read says Google's own reason, so the fix is known", async () => {
  // Live 2026-12-06: the knowledge check answered "Google Drive GET /files
  // failed (403)" and nothing said whether an API was off or a folder was not shared.
  const answer = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body, text: async () => JSON.stringify(body) });
  const drive = (files) => readOnlyDrive({ clientEmail: "x", privateKey }, {
    fetchImpl: async (url) => (String(url).includes("oauth2.googleapis.com") ? answer(200, { access_token: "t" }) : files),
  });
  const disabled = { error: { code: 403, message: "Google Drive API has not been used in project 123456789 before or it is disabled. Enable it by visiting the console then retry.", errors: [{ domain: "usageLimits", reason: "accessNotConfigured" }], status: "PERMISSION_DENIED" } };
  await assert.rejects(() => drive(answer(403, disabled)).tree("folder"), /^Error: Google Drive GET \/files failed \(403\): accessNotConfigured: Google Drive API has not been used in project 123456789 before or it is disabled\./);
  // A reason code without a message, an answer that is not JSON, and a long message.
  await assert.rejects(() => drive(answer(403, { error: { status: "PERMISSION_DENIED" } })).tree("folder"), /failed \(403\): PERMISSION_DENIED$/);
  await assert.rejects(() => drive({ ok: false, status: 502, json: async () => { throw new Error("not JSON"); } }).tree("folder"), /failed \(502\)$/);
  assert.equal((await refusalReason(answer(403, { error: { message: "x".repeat(1000) } }))).length, 300);
  assert.equal(await refusalReason(answer(400, { error: "invalid_grant", error_description: "Invalid JWT Signature." })), "invalid_grant: Invalid JWT Signature.");
  // A refused key says why as well.
  const refused = readOnlyDrive({ clientEmail: "x", privateKey }, { fetchImpl: async () => answer(400, { error: "invalid_grant", error_description: "Invalid JWT Signature." }) });
  await assert.rejects(() => refused.tree("folder"), /^Error: Google refused the service account \(400\): invalid_grant: Invalid JWT Signature\.$/);
  // A folder that is not there is still "nothing", not an error.
  assert.deepEqual(await drive(answer(404, {})).tree("folder"), { documents: [], truncated: false });
});
