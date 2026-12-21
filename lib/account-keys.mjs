// CD-073 (owner, 21 Dec 2026): account keys. A signed-in person mints a key
// on their account page for a tool that acts for them, such as a platform
// agent running the ob command line, and keeps it in Doppler. The key is
// shown once, when it is made; karant.ai keeps only its hash to match it
// (the way an API key works in other command-line tools). A key is named for
// the platform agent that uses it and acts with its person's own
// permissions and no more. It is taken back by revoking it.
//
//   GET  /eve/v1/web/me/keys                 the person's keys, never a secret
//   POST /eve/v1/web/me/keys                 { name, expiresAt? } -> the key, once
//   POST /eve/v1/web/me/keys/:keyId/revoke   it stops working at once
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { fail } from "./web-api.mjs";

export const ACCOUNT_KEY = /^kob_([0-9a-f-]{36})_([A-Za-z0-9_-]{43})$/;
const NAME = /^[a-z][a-z0-9-]{0,39}$/;
const MAX_LIVE = 20;
const MAX_DAYS = 365;

export const hashAccountKey = (key) => createHash("sha256").update(String(key)).digest("hex");

const view = (row) => ({
  id: row.id,
  name: row.name,
  createdAt: new Date(row.created_at).toISOString(),
  expiresAt: row.expires_at ? new Date(row.expires_at).toISOString() : null,
  revokedAt: row.revoked_at ? new Date(row.revoked_at).toISOString() : null,
  status: row.revoked_at ? "revoked" : row.expires_at && new Date(row.expires_at).getTime() <= Date.now() ? "expired" : "active",
});

async function userOf(store, person) {
  return store.userByIdentity(person.identity);
}
const noAccount = () => fail(403, "permission", "You're signed in, but karant.ai has no account for you yet. Ask an organization admin for an invitation link.", "not_invited");

// GET /web/me/keys
export async function getAccountKeys(store, person) {
  const user = await userOf(store, person);
  if (!user) return noAccount();
  return { status: 200, body: { keys: (await store.accountKeysOf(user.id)).map(view) } };
}

// POST /web/me/keys { name, expiresAt? }
export async function postAccountKey(store, person, { body, now = Date.now() } = {}) {
  const user = await userOf(store, person);
  if (!user) return noAccount();
  const name = String(body?.name ?? "").trim();
  if (!NAME.test(name)) return fail(400, "validation", "Name the key for the platform agent that will use it: lowercase letters, digits and dashes, such as zoe.");
  let expiresAt = null;
  if (body?.expiresAt != null && body.expiresAt !== "") {
    const at = new Date(body.expiresAt);
    if (Number.isNaN(at.getTime())) return fail(400, "validation", "The expiry is not a date.");
    if (at.getTime() <= now) return fail(400, "validation", "The expiry is in the past.");
    if (at.getTime() > now + MAX_DAYS * 86_400_000) return fail(400, "validation", `The expiry is more than ${MAX_DAYS} days away.`);
    expiresAt = at.toISOString();
  }
  const live = (await store.accountKeysOf(user.id)).map(view).filter((key) => key.status === "active");
  if (live.length >= MAX_LIVE) return fail(409, "conflict", `You have ${MAX_LIVE} active keys. Revoke one you no longer use first.`);
  const id = randomUUID();
  const key = `kob_${id}_${randomBytes(32).toString("base64url")}`;
  const row = await store.addAccountKey({ id, userId: user.id, name, keyHash: hashAccountKey(key), expiresAt });
  return { status: 201, body: { key: view(row), secret: key } };
}

// POST /web/me/keys/:keyId/revoke
export async function postAccountKeyRevoke(store, person, { keyId }) {
  const user = await userOf(store, person);
  if (!user) return noAccount();
  if (!/^[0-9a-f-]{36}$/i.test(String(keyId ?? ""))) return fail(404, "not_found", "There is no such key on your account.");
  const row = await store.revokeAccountKey({ userId: user.id, keyId });
  if (!row) return fail(404, "not_found", "There is no such active key on your account.");
  return { status: 200, body: { key: view(row) } };
}
