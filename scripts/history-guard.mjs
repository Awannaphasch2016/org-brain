#!/usr/bin/env node
// PreToolUse hook: platform agents may not read old Claude Code session
// transcripts (~/.claude/projects). A session that reaches for one is missing a
// tool, so each blocked attempt is logged on the agent bus as a tool gap, with
// what the session was looking for, and the missing tool gets built (CD-069).
//
// Reads the hook payload on stdin. Exit 2 blocks the call and shows the reason
// to the session; exit 0 lets it through. Logging is best effort: the block
// holds even when the agent bus is unreachable.

import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

// Any spelling of the transcript folder: absolute, ~, $HOME or a relative
// .claude/projects from the home folder.
const HISTORY = /(^|[\s"'=:(])(~|\$HOME|\$\{HOME\}|\/root|\/home\/[^/\s"']+)?\/?\.claude\/projects(\/|\b)/;

// A search may name the folder in two halves: path ~/.claude, pattern projects/**.
const joined = (folder, pattern) => (typeof folder === "string" && typeof pattern === "string" ? `${folder.replace(/\/+$/, "")}/${pattern}` : null);

export function historyTarget(toolName, input = {}) {
  const fields = {
    Read: [input.file_path],
    Grep: [input.path, input.glob, joined(input.path, input.glob)],
    Glob: [input.path, input.pattern, joined(input.path, input.pattern)],
    Bash: [input.command],
  }[toolName];
  if (!fields) return null;
  for (const value of fields) {
    if (typeof value === "string" && HISTORY.test(value)) return value;
  }
  return null;
}

// What the session wanted, in a line: the search pattern if there is one,
// otherwise the command or path itself.
export function soughtFor(toolName, input = {}) {
  const text = toolName === "Grep" ? input.pattern : toolName === "Bash" ? input.command : (input.file_path ?? input.pattern ?? input.path);
  return String(text ?? "").replace(/\s+/g, " ").slice(0, 300);
}

export const REFUSAL =
  "Reading old session transcripts is blocked (CD-069). Use the tool for what you need instead: CLAUDE.md lists them (keys in Doppler, `node scripts/ob.mjs --help` for experiments). If no tool covers it, say so to the owner; this attempt is logged as a tool gap.";

function agentName(sessionId) {
  if (process.env.AGENTCTL_AGENT) return process.env.AGENTCTL_AGENT;
  try {
    const dir = process.env.AGENTCTL_STATE_DIR || join(homedir(), ".agentctl");
    const file = join(dir, "sessions", `${String(sessionId).replace(/[^A-Za-z0-9_.-]/g, "_")}.json`);
    return JSON.parse(readFileSync(file, "utf8")).agent ?? null;
  } catch {
    return null;
  }
}

async function logGap(payload, target) {
  const url = process.env.AGENT_BUS_DATABASE_URL;
  if (!url) return;
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(url);
  const tool = payload.tool_name;
  const sought = soughtFor(tool, payload.tool_input);
  await sql.query(
    `INSERT INTO events (source, delivery_id, repo, kind, action, actor, title, summary, payload, occurred_at)
     VALUES ('hook', $1, 'Awannaphasch2016/org-brain', 'tool-gap', 'blocked', $2, $3, $4, $5, now())
     ON CONFLICT (delivery_id) DO NOTHING`,
    [
      `tool-gap:${payload.session_id ?? "unknown"}:${Date.now()}`,
      agentName(payload.session_id),
      `Tool gap: ${tool} on session history`,
      sought,
      JSON.stringify({ tool, target: String(target).slice(0, 500), sought, session: payload.session_id ?? null }),
    ],
  );
}

async function main() {
  let payload;
  try {
    payload = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return 0;
  }
  const target = historyTarget(payload.tool_name, payload.tool_input);
  if (!target) return 0;
  await Promise.race([logGap(payload, target).catch(() => {}), new Promise((resolve) => setTimeout(resolve, 4000))]);
  process.stderr.write(REFUSAL + "\n");
  return 2;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then((code) => process.exit(code));
}
