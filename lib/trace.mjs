// One log line per step a Slack message takes through ISO Workflows, so the
// platform's Vercel logs show where a message stopped (live 2026-12-02: two
// replies in a project thread got no answer, and the logs showed only a GitHub
// login). Search the logs for "project=<id>" to follow one project.
//
// A line carries ids, step names, and outcomes only: never message text,
// tokens, or anything a person typed.

const SAFE = /^[A-Za-z0-9._:/@-]+$/;
const MAX = 80;

function value(raw) {
  if (raw === null || raw === undefined || raw === "") return "-";
  if (typeof raw === "boolean" || typeof raw === "number") return String(raw);
  const text = String(raw);
  if (/(ghs_|github_pat_|xox[a-z]-|Bearer)/i.test(text)) return "[redacted]";
  if (!SAFE.test(text)) return "[unsafe]";
  return text.length > MAX ? `${text.slice(0, MAX)}…` : text;
}

export function traceLine(fields) {
  const parts = [];
  for (const [key, raw] of Object.entries(fields ?? {})) {
    if (raw === undefined) continue;
    parts.push(`${key}=${value(raw)}`);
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
