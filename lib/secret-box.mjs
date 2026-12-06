// Encryption for the few secrets the platform must keep in its database (a
// Slack workspace's bot token). AES-256-GCM with a key that lives only in the
// deployment's settings (ORGBRAIN_ENCRYPTION_KEY), so the database alone
// gives nobody a token. This file imports only node:crypto.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const VERSION = "v1";

// The key: 32 bytes, written as 64 hex characters or as base64.
export function keyFrom(value) {
  const text = String(value ?? "").trim();
  if (!text) throw new Error("ORGBRAIN_ENCRYPTION_KEY is not set.");
  const key = /^[0-9a-f]{64}$/i.test(text) ? Buffer.from(text, "hex") : Buffer.from(text, "base64");
  if (key.length !== 32) throw new Error("ORGBRAIN_ENCRYPTION_KEY must be 32 bytes, as 64 hex characters or as base64.");
  return key;
}

export function seal(plain, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
  return [VERSION, iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), data.toString("base64url")].join(".");
}

// Throws when the text was not sealed with this key, or was changed.
export function open(sealed, key) {
  const [version, iv, tag, data] = String(sealed ?? "").split(".");
  if (version !== VERSION || !iv || !tag || !data) throw new Error("the stored secret is not in a known format");
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  try {
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    throw new Error("the stored secret could not be read with this key");
  }
}
