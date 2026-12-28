// The read-only Drive client at its limits: long lists, a tree that is cut
// off, text that needs escaping, a token that runs out, and a credential that
// is not a key.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { LIMITS, readOnlyDrive, refusalReason, serviceAccountFrom } from "../lib/google-drive.mjs";

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const ACCOUNT = { clientEmail: "reader@example.iam.gserviceaccount.com", privateKey };
const FOLDER = "application/vnd.google-apps.folder";
const answer = (body, status = 200) => ({ ok: status < 300, status, json: async () => body, text: async () => String(body) });

// A Drive whose reads are answered by `read(url)`. Every request is recorded.
function driveWith(read, { now } = {}) {
  const tokens = [];
  const reads = [];
  const fetchImpl = async (address, init) => {
    const url = new URL(address);
    if (url.host === "oauth2.googleapis.com") {
      tokens.push(init);
      return answer({ access_token: `token-${tokens.length}` });
    }
    reads.push({ url, authorization: init.headers.authorization });
    return read(url);
  };
  return { drive: readOnlyDrive(ACCOUNT, { fetchImpl, ...(now ? { now } : {}) }), tokens, reads };
}

test("a folder listed over several pages is read to its last page", async () => {
  const pages = { "": { files: [{ id: "a", name: "a.md", mimeType: "text/markdown" }], nextPageToken: "p2" }, p2: { files: [{ id: "b", name: "b.md", mimeType: "text/markdown", version: 4 }] } };
  const { drive, reads } = driveWith((url) => answer(pages[url.searchParams.get("pageToken") ?? ""]));
  const { documents, truncated } = await drive.tree("root");
  assert.equal(truncated, false);
  assert.deepEqual(documents, [
    { id: "a", name: "a.md", path: "a.md", mimeType: "text/markdown", modifiedTime: null, revision: "", url: null },
    { id: "b", name: "b.md", path: "b.md", mimeType: "text/markdown", modifiedTime: null, revision: "4", url: null },
  ]);
  assert.deepEqual(reads.map(({ url }) => url.searchParams.get("pageToken")), [null, "p2"]);
});

test("a search with more matches than one page returns all of them", async () => {
  const pages = { "": { files: [{ id: "a" }], nextPageToken: "p2" }, p2: { files: [{ id: "b" }] } };
  const { drive, reads } = driveWith((url) => answer(pages[url.searchParams.get("pageToken") ?? ""]));
  assert.deepEqual(await drive.matching("pricing"), ["a", "b"]);
  // Google leaves the page token out of its answer unless it is asked for.
  assert.equal(reads[0].url.searchParams.get("fields"), "nextPageToken,files(id)");
});

test("a search text cannot end its own quotes and widen the query", async () => {
  const { drive, reads } = driveWith(() => answer({ files: [] }));
  assert.deepEqual(await drive.matching("it's \\ here"), []);
  assert.equal(reads[0].url.searchParams.get("q"), "fullText contains 'it\\'s \\\\ here' and trashed = false");
});

test("a tree is cut off at the limit of documents, and says so", async () => {
  const listing = (count) => driveWith(() => answer({ files: Array.from({ length: count }, (_, index) => ({ id: `d${index}`, name: `${index}`, mimeType: "text/plain" })) })).drive.tree("root");
  const full = await listing(LIMITS.files);
  assert.deepEqual([full.documents.length, full.truncated], [LIMITS.files, false]);
  const over = await listing(LIMITS.files + 1);
  assert.deepEqual([over.documents.length, over.truncated], [LIMITS.files, true]);
});

test("folders that never end are followed only up to the limit of folders", async () => {
  let made = 0;
  const { drive, reads } = driveWith(() => answer({ files: [{ id: `f${(made += 1)}`, name: "deeper", mimeType: FOLDER }] }));
  assert.deepEqual(await drive.tree("root"), { documents: [], truncated: true });
  assert.equal(reads.length, LIMITS.folders);
});

test("a document's type decides whether it is exported, downloaded, or left unread", async () => {
  const { drive, reads } = driveWith(() => answer("content"));
  assert.deepEqual(await drive.text({ id: "s", mimeType: "application/vnd.google-apps.spreadsheet" }), { text: "content", as: "text/csv" });
  assert.equal(`${reads[0].url.pathname}${reads[0].url.search}`, "/drive/v3/files/s/export?mimeType=text%2Fcsv");
  assert.deepEqual(await drive.text({ id: "j", mimeType: "application/json" }), { text: "content", as: "application/json" });
  assert.equal(`${reads[1].url.pathname}${reads[1].url.search}`, "/drive/v3/files/j?alt=media&supportsAllDrives=true");
  assert.deepEqual(await drive.text({ id: "p", mimeType: "application/pdf" }), { unsupported: "application/pdf" });
  assert.deepEqual(await drive.text({ id: "x", mimeType: "application/jsonlines" }), { unsupported: "application/jsonlines" }, "only the whole type counts");
  assert.equal(reads.length, 2, "a type that is not text is not requested");
});

test("one token serves the reads of 50 minutes, then a new one is asked for", async () => {
  let clock = Date.UTC(2026, 11, 6);
  const { drive, tokens, reads } = driveWith(() => answer({ files: [] }), { now: () => clock });
  await drive.matching("one");
  clock += 50 * 60_000 - 1;
  await drive.matching("two");
  assert.equal(tokens.length, 1);
  clock += 1;
  await drive.matching("three");
  assert.equal(tokens.length, 2);
  assert.deepEqual(reads.map((read) => read.authorization), ["Bearer token-1", "Bearer token-1", "Bearer token-2"]);
});

test("an answer without a token is a refusal, and nothing is read", async () => {
  const requests = [];
  const drive = readOnlyDrive(ACCOUNT, { fetchImpl: async (url) => { requests.push(url); return answer({}); } });
  await assert.rejects(() => drive.tree("root"), { message: "Google refused the service account (200)" });
  assert.deepEqual(requests, ["https://oauth2.googleapis.com/token"]);
});

test("a credential that is valid JSON but no service account key is refused by name", () => {
  for (const raw of ["null", "7", "{}", JSON.stringify({ client_email: "reader@example.com" }), JSON.stringify({ private_key: "k" })]) {
    assert.throws(() => serviceAccountFrom({ DRIVE_KEY: raw }, "DRIVE_KEY"), { message: "the Google credential DRIVE_KEY is not a service account key" }, raw);
  }
  assert.throws(() => serviceAccountFrom({ DRIVE_KEY: "  " }, "DRIVE_KEY"), { message: "the Google credential DRIVE_KEY is not set" });
  assert.throws(() => serviceAccountFrom(undefined, "DRIVE_KEY"), { message: "the Google credential DRIVE_KEY is not set" });
  assert.deepEqual(serviceAccountFrom({ DRIVE_KEY: JSON.stringify({ client_email: "e", private_key: "k", project_id: "p" }) }, "DRIVE_KEY"), { clientEmail: "e", privateKey: "k" });
});

test("a refusal's reason is found in the details of the error, and is empty when there is none", async () => {
  assert.equal(await refusalReason(answer({ error: { status: "PERMISSION_DENIED", message: "Not\n  allowed.", details: [{ "@type": "help" }, { reason: "SERVICE_DISABLED" }] } }, 403)), "SERVICE_DISABLED: Not allowed.");
  assert.equal(await refusalReason(answer(null, 500)), "");
  assert.equal(await refusalReason(answer({}, 500)), "");
});
