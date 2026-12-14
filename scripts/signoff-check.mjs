#!/usr/bin/env node
// Checks the Bangkok time in a letter's sign-off against the clock.
//
// The owner tracks when each letter was sent by its sign-off, for example
// "— Zara, 2026-12-15 04:17 (Bangkok)". Typed by hand, that time can be a
// guess. This script is wired as two Claude Code hooks (.claude/settings.json):
//   - Stop: the final reply to the owner may not end with a wrong sign-off time.
//   - PreToolUse on Bash: a GitHub comment or bus message sent with a typed
//     sign-off time is refused if the time is wrong. A time computed in the
//     command itself (`$(TZ=Asia/Bangkok date ...)`) is not checked: it is right.
//
// Only the last "(Bangkok)" time in the text is checked, because that is the
// sign-off; earlier ones may quote other letters. Accepted: from 5 minutes
// before now to 1 minute after.
//
// Run `node scripts/signoff-check.mjs now` for the sign-off time to use.

import { readFileSync } from "node:fs";

const EARLY_MS = 5 * 60e3;
const LATE_MS = 60e3;

/** Bangkok wall-clock time, "YYYY-MM-DD HH:MM". */
export function bangkokNow(now = new Date()) {
  const bkk = new Date(now.getTime() + 7 * 3600e3);
  return bkk.toISOString().slice(0, 16).replace("T", " ");
}

/** The last "<date time> (Bangkok)" in the text, or null when there is none. */
export function lastSignoff(text) {
  const matches = [...String(text ?? "").matchAll(/(\d{4}-\d{2}-\d{2}[ T][0-9x?]{1,2}:[0-9x?]{1,2})\s*\(Bangkok\)/gi)];
  return matches.length ? matches[matches.length - 1][1] : null;
}

/** null if the sign-off is fine (or absent), else the reason it is wrong. */
export function checkSignoff(text, now = new Date()) {
  const stamp = lastSignoff(text);
  if (!stamp) return null;
  const current = bangkokNow(now);
  const m = stamp.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/);
  if (!m) return `The sign-off time "${stamp} (Bangkok)" is not a real time. Use the current Bangkok time, ${current}.`;
  const [, y, mo, d, h, mi] = m.map(Number);
  const at = Date.UTC(y, mo - 1, d, h - 7, mi);
  if (at < now.getTime() - EARLY_MS || at > now.getTime() + LATE_MS) {
    return `The sign-off says ${stamp} (Bangkok), but it is ${current} in Bangkok now. Sign off with the current time.`;
  }
  return null;
}

/** The text of the last assistant message in a Claude Code transcript (JSONL). */
function lastAssistantText(transcriptPath) {
  let lines;
  try {
    lines = readFileSync(transcriptPath, "utf8").trim().split("\n");
  } catch {
    return "";
  }
  for (let i = lines.length - 1; i >= 0; i--) {
    let entry;
    try {
      entry = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    if (entry.type !== "assistant") continue;
    const content = entry.message?.content;
    const text = Array.isArray(content) ? content.filter((c) => c.type === "text").map((c) => c.text).join("\n") : String(content ?? "");
    if (text.trim()) return text;
  }
  return "";
}

function main() {
  const mode = process.argv[2];
  if (mode === "now") {
    console.log(bangkokNow());
    return;
  }
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {
    return;
  }
  if (mode === "stop") {
    if (input.stop_hook_active) return; // already sent back once: don't loop
    const text = input.last_assistant_message ?? lastAssistantText(input.transcript_path);
    const reason = checkSignoff(text);
    if (reason) console.log(JSON.stringify({ decision: "block", reason }));
  } else if (mode === "bash") {
    const reason = checkSignoff(input.tool_input?.command);
    if (reason) {
      console.log(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason: `${reason} Compute it in the command: T=$(TZ=Asia/Bangkok date '+%Y-%m-%d %H:%M').`,
        },
      }));
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
