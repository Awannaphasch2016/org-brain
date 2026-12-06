// CD-040: read-only access to Google Drive for knowledge sources. The
// platform's Google service account is shared on each organisation's folder
// as Viewer, and asks Google only for the read-only Drive scope. This client
// can send nothing but reads: every Drive call goes through `get`, and there
// is no function that creates, changes, moves, deletes, or shares anything.
import { createSign } from "node:crypto";

const SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const API = "https://www.googleapis.com/drive/v3";
const FOLDER = "application/vnd.google-apps.folder";
const FIELDS = "id,name,mimeType,modifiedTime,version,headRevisionId,webViewLink,parents,size";

// What a document is exported as, by its Drive type. Anything else that is
// plain text is downloaded as it is; other types are listed but not read.
const EXPORTS = Object.freeze({
  "application/vnd.google-apps.document": "text/markdown",
  "application/vnd.google-apps.spreadsheet": "text/csv",
  "application/vnd.google-apps.presentation": "text/plain",
});
const TEXT = /^(text\/|application\/(json|xml|yaml|x-yaml|markdown)$)/;

export const LIMITS = Object.freeze({ folders: 200, files: 2000, characters: 200_000 });

// Why Google refused a request, in its own words: the reason code and the
// message of its error answer, shortened. Without it a refusal reads only
// "failed (403)", which could be a switched-off API, a missing share, or a
// limit (live 2026-12-06: the knowledge check failed and nothing said why).
// Google's answer holds no credential: it names the project and the API.
export async function refusalReason(response) {
  let body = null;
  try {
    body = await response.json();
  } catch {
    return "";
  }
  const error = body?.error;
  if (typeof error === "string") return [error, typeof body.error_description === "string" ? body.error_description : ""].filter(Boolean).join(": ").slice(0, 300);
  const reason = error?.errors?.[0]?.reason ?? error?.details?.find?.((detail) => typeof detail?.reason === "string")?.reason ?? error?.status ?? "";
  const message = typeof error?.message === "string" ? error.message.replace(/\s+/g, " ").trim() : "";
  return [reason, message].filter(Boolean).join(": ").slice(0, 300);
}

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

// The service account's key, from the setting a knowledge source names.
export function serviceAccountFrom(env, credentialRef) {
  const raw = env?.[credentialRef];
  if (typeof raw !== "string" || !raw.trim()) throw new Error(`the Google credential ${credentialRef} is not set`);
  let key;
  try {
    key = JSON.parse(raw);
  } catch {
    throw new Error(`the Google credential ${credentialRef} is not a service account key`);
  }
  if (typeof key.client_email !== "string" || typeof key.private_key !== "string") throw new Error(`the Google credential ${credentialRef} is not a service account key`);
  return { clientEmail: key.client_email, privateKey: key.private_key };
}

async function accessToken({ clientEmail, privateKey }, { fetchImpl, now }) {
  const issued = Math.floor(now() / 1000);
  const claim = { iss: clientEmail, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat: issued, exp: issued + 3600 };
  const unsigned = `${base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64url(JSON.stringify(claim))}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(privateKey).toString("base64url");
  // The one request that is not a read: exchanging the signed claim for a token.
  const response = await fetchImpl("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` }).toString(),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || typeof body.access_token !== "string") {
    const why = [typeof body.error === "string" ? body.error : "", typeof body.error_description === "string" ? body.error_description : ""].filter(Boolean).join(": ").slice(0, 300);
    throw new Error(`Google refused the service account (${response.status})${why ? `: ${why}` : ""}`);
  }
  return { token: body.access_token, until: now() + 50 * 60_000 };
}

// account: { clientEmail, privateKey }.
export function readOnlyDrive(account, { fetchImpl = fetch, now = Date.now } = {}) {
  let held = null;
  async function get(path, { raw = false } = {}) {
    if (!held || held.until <= now()) held = await accessToken(account, { fetchImpl, now });
    const response = await fetchImpl(`${API}${path}`, { method: "GET", headers: { authorization: `Bearer ${held.token}` } });
    if (response.status === 404) return null;
    if (!response.ok) {
      const why = await refusalReason(response);
      throw new Error(`Google Drive GET ${path.split("?")[0]} failed (${response.status})${why ? `: ${why}` : ""}`);
    }
    return raw ? response.text() : response.json();
  }

  async function children(folderId) {
    const out = [];
    let pageToken = "";
    do {
      const query = new URLSearchParams({ q: `'${folderId}' in parents and trashed = false`, fields: `nextPageToken,files(${FIELDS})`, pageSize: "200", supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
      if (pageToken) query.set("pageToken", pageToken);
      const page = await get(`/files?${query}`);
      out.push(...(page?.files ?? []));
      pageToken = page?.nextPageToken ?? "";
    } while (pageToken);
    return out;
  }

  return {
    // Every document under a folder, nested folders included, each with the
    // folder path it sits in. Bounded, so a huge tree is cut off, not followed.
    async tree(rootId) {
      const documents = [];
      const queue = [{ id: rootId, path: "" }];
      let folders = 0;
      let truncated = false;
      while (queue.length) {
        const folder = queue.shift();
        folders += 1;
        if (folders > LIMITS.folders) {
          truncated = true;
          break;
        }
        for (const entry of await children(folder.id)) {
          if (entry.mimeType === FOLDER) queue.push({ id: entry.id, path: `${folder.path}${entry.name}/` });
          else if (documents.length < LIMITS.files) documents.push({ id: entry.id, name: entry.name, path: `${folder.path}${entry.name}`, mimeType: entry.mimeType, modifiedTime: entry.modifiedTime ?? null, revision: String(entry.headRevisionId ?? entry.version ?? ""), url: entry.webViewLink ?? null });
          else truncated = true;
        }
      }
      return { documents, truncated };
    },
    // The ids of documents whose text matches, anywhere the account can see.
    // The caller keeps only those inside a folder it is allowed to read.
    async matching(text) {
      const safe = String(text).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
      const query = new URLSearchParams({ q: `fullText contains '${safe}' and trashed = false`, fields: "files(id)", pageSize: "200", supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
      return ((await get(`/files?${query}`))?.files ?? []).map((file) => file.id);
    },
    // A document's text, or { unsupported } for a type that is not text.
    async text(document) {
      const exportAs = EXPORTS[document.mimeType];
      if (exportAs) return { text: await get(`/files/${document.id}/export?mimeType=${encodeURIComponent(exportAs)}`, { raw: true }), as: exportAs };
      if (TEXT.test(String(document.mimeType ?? ""))) return { text: await get(`/files/${document.id}?alt=media&supportsAllDrives=true`, { raw: true }), as: document.mimeType };
      return { unsupported: document.mimeType };
    },
  };
}
