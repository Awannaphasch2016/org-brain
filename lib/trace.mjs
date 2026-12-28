// One log line per step a Slack message takes through karant.ai, so the
// platform's Vercel logs show where a message stopped (live 2026-12-02: two
// replies in a project thread got no answer, and the logs showed only a GitHub
// login). Search the logs for "project=<id>" to follow one project.
//
// A line carries ids, step names, and outcomes, and never a token. Only the
// keys in REASONS may carry free text, quoted and cut to 300 characters: why a
// step failed or stopped (owner, 18 Dec 2026: an error logged as "[unsafe]"
// told nobody why the run stopped). Message text stays out.

const SAFE = /^[A-Za-z0-9._:/@-]+$/;
const MAX = 80;
const REASONS = new Set(["reason", "error", "why", "cause"]);
const REASON_MAX = 300;
// Karant's own keys, start keys and OpenRouter keys have a fixed beginning, so
// they are found wherever they stand, and a name such as "jakob_smith" is none:
// kob_ and kag_ go on with the key's id (lib/account-keys.mjs,
// lib/agent-delegation.mjs). Any other "sk-" counts only at the start of a word,
// so the project id "task-tracker-lite-1675" is none. A project id that itself
// starts with "sk-" is hidden too: hiding an id is a smaller harm than showing a key.
const KEYS = String.raw`k(?:ob|ag)_[0-9a-f]{8}-[A-Za-z0-9_-]+|sk-(?:ant-[a-z]+|or-v)[0-9]+-[A-Za-z0-9_-]+|(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{16,}`;
const SECRET = new RegExp(String.raw`gh[oprsu]_[A-Za-z0-9]+|github_pat_[A-Za-z0-9_]+|xox[a-z]-[A-Za-z0-9-]+|${KEYS}|Bearer\s+\S+`, "gi");
// Enough of a key to refuse the whole value, where no part of it is kept.
const SECRET_SHAPE = new RegExp(`gh[oprsu]_|github_pat_|xox[a-z]-|${KEYS}|Bearer`, "i");

export function holdsSecret(text) {
  return SECRET_SHAPE.test(text);
}

function value(raw, key) {
  if (raw === null || raw === undefined || raw === "") return "-";
  if (typeof raw === "boolean" || typeof raw === "number") return String(raw);
  const text = String(raw instanceof Error ? raw.message : raw);
  if (REASONS.has(key) && !SAFE.test(text)) {
    const clean = text.replace(SECRET, "[redacted]").replace(/\s+/g, " ").trim();
    return JSON.stringify(clean.length > REASON_MAX ? `${clean.slice(0, REASON_MAX - 1)}…` : clean);
  }
  if (holdsSecret(text)) return "[redacted]";
  if (!SAFE.test(text)) return "[unsafe]";
  return text.length > MAX ? `${text.slice(0, MAX)}…` : text;
}

export function traceLine(fields) {
  const parts = [];
  for (const [key, raw] of Object.entries(fields ?? {})) {
    if (raw === undefined) continue;
    parts.push(`${key}=${value(raw, key)}`);
  }
  return `[trace] ${parts.join(" ")}`;
}

export function trace(fields, log = console.log) {
  try {
    log(traceLine(fields));
  } catch {
    // Logging never stops the work it describes.
  }
}
