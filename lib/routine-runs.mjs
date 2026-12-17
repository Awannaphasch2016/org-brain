// What every Claude Code routine karant.ai starts has in common (owner,
// 2026-12-16): the Karant designer (lib/design-runs.mjs) and the Karant step
// runner (lib/step-runs.mjs) are each a routine on the owner's Claude account.
// karant.ai starts one with a message naming the run's addresses and a key
// that works for that run only; the routine reads its inputs there, checks in
// while it works, and reports back.
//
// A routine is defined once with defineRoutine and differs from the others
// only in data: its name, the Vercel settings that hold its id and start key,
// and the place on Claude where a refused key is regenerated. Behaviour is
// shared, so a fix here (a header, an error message) reaches every routine.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { PHASE_REQUEST_URL } from "./orchestrator.mjs";

export const ROUTINE_BETA = "experimental-cc-routine-2026-04-01";
export const ROUTINE_FIRE_URL = (task) => `https://api.anthropic.com/v1/claude_code/routines/${task}/fire`;

const sha256 = (text) => createHash("sha256").update(String(text), "utf8").digest("hex");

// A value pasted with quotes around it or a "Bearer " in front still works.
const cleanToken = (value) => String(value ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").replace(/^Bearer\s+/i, "").trim();

// A routine's settings from karant.ai's environment, or null when it is not
// set up:
//   <prefix>_TASK      the routine's id (trig_...)
//   <prefix>_TOKEN     its start key, generated on the routine's page
//   KARANT_PUBLIC_URL  karant.ai's own address (default: production)
export function routineSettings(env, prefix) {
  const task = String(env?.[`${prefix}_TASK`] ?? "").trim();
  const token = cleanToken(env?.[`${prefix}_TOKEN`]);
  const base = String(env?.KARANT_PUBLIC_URL ?? new URL(PHASE_REQUEST_URL).origin).trim().replace(/\/+$/, "");
  if (!/^trig_[A-Za-z0-9]+$/.test(task) || !token) return null;
  return { task, token, base };
}

// A run's one-time key, and what is stored of it.
export function newRunKey(random = randomBytes) {
  const key = random(32).toString("base64url");
  return { key, hash: sha256(key) };
}

export function keyMatches(given, hash) {
  const left = Buffer.from(sha256(String(given ?? "")), "utf8");
  const right = Buffer.from(String(hash ?? ""), "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

// The run key of a request, or null. It is read from "Authorization: Bearer
// <key>", or from "X-Run-Key: <key>": a runner whose environment holds a
// saved network credential for this host can lose its Authorization header
// on the way out, so the second header carries the same key.
export function bearerKey(request) {
  const match = String(request?.headers?.get?.("authorization") ?? "").match(/^Bearer\s+(\S+)$/i);
  if (match) return match[1];
  const plain = String(request?.headers?.get?.("x-run-key") ?? "").trim();
  return /^\S+$/.test(plain) ? plain : null;
}

// The line every start message ends with: the key, in both headers.
export const RUN_KEY_HEADERS_LINE = `Send the run key in a second header on every call as well, "X-Run-Key: <key>". Some environments drop the Authorization header on the way out, and karant.ai then answers "no such run".`;

// Starts a routine once. Returns { sessionUrl } or throws, with what Claude
// Code said and, for a refused key, what to do about it.
export async function fireRoutine({ settings, text, name, regenerate, fetchImpl = fetch }) {
  const response = await fetchImpl(ROUTINE_FIRE_URL(settings.task), {
    method: "POST",
    headers: { authorization: `Bearer ${settings.token}`, "anthropic-beta": ROUTINE_BETA, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ text }),
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    const said = String(body?.error?.message ?? body?.message ?? "").replace(/\s+/g, " ").slice(0, 200);
    const hint = (response.status === 401 || response.status === 403) && regenerate ? ` Claude Code refused the start key: ${regenerate}` : "";
    throw new Error(`the ${name} could not be started (${response.status}${said ? `: ${said}` : ""}).${hint}`);
  }
  return { sessionUrl: typeof body?.claude_code_session_url === "string" ? body.claude_code_session_url : "" };
}

// One routine karant.ai starts.
//   name        how messages name it ("designer", "step runner")
//   envPrefix   its Vercel settings: <envPrefix>_TASK and <envPrefix>_TOKEN
//   regenerate  what to do when Claude Code refuses its start key
//   extra(env)  more settings it needs, merged into its settings
export function defineRoutine({ name, envPrefix, regenerate, extra = null }) {
  if (!name || !/^[A-Z][A-Z0-9_]*$/.test(String(envPrefix ?? ""))) throw new Error("a routine needs a name and an upper-case envPrefix");
  return Object.freeze({
    name,
    envPrefix,
    notSetUp: `the ${name} is not set up: ${envPrefix}_TASK and ${envPrefix}_TOKEN are missing on Vercel`,
    settings(env = process.env) {
      const settings = routineSettings(env, envPrefix);
      return settings && extra ? { ...settings, ...extra(env) } : settings;
    },
    fire({ settings, text, fetchImpl = fetch }) {
      return fireRoutine({ settings, text, name, regenerate, fetchImpl });
    },
  });
}
