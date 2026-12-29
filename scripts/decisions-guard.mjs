#!/usr/bin/env node
// PreToolUse hook (CD-071 step 3, owner, 21 Dec 2026): the company's
// decisions are written with `ob decisions` commands, which record a version
// in the platform's database and then write the file from it. A direct Edit
// or Write of knowledge/decisions/CD-nnn.md would leave the file and the
// database apart, so it is refused, and the refusal names the command to use.
//
// Reads the hook payload on stdin. Exit 2 blocks the call and shows the reason
// to the session; exit 0 lets it through.

import { readFileSync } from "node:fs";
import { posix } from "node:path";

const DECISION_FILE = /(^|\/)knowledge\/decisions\/(CD-\d{3})\.md$/;
const WRITE_TOOLS = new Set(["Edit", "Write", "MultiEdit", "NotebookEdit"]);

// The decision a tool call would change directly, or null.
export function decisionTarget(toolName, input = {}) {
  if (!WRITE_TOOLS.has(toolName)) return null;
  // Normalised, so knowledge//decisions or knowledge/x/../decisions is still seen.
  const path = posix.normalize(String(input.file_path ?? input.notebook_path ?? "").replace(/\\/g, "/"));
  const match = path.match(DECISION_FILE);
  return match ? match[2] : null;
}

export function refusal(id) {
  return [
    `Direct edits of knowledge/decisions/${id}.md are blocked (CD-071 step 3): decisions are written with ob, which records the version in the database and writes the file from it.`,
    "Write your draft somewhere else (your scratchpad), then:",
    `  node scripts/ob.mjs decisions revise --file <draft.md>                 change ${id}`,
    "  node scripts/ob.mjs decisions add --file <draft.md>                    a new decision",
    `  node scripts/ob.mjs decisions supersede ${id} --file <draft.md>        a new decision that replaces ${id}`,
    "docs/commands.md says who acts and for whom (OB_KEY).",
  ].join("\n");
}

function main() {
  let payload;
  try {
    payload = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    return 0;
  }
  const id = decisionTarget(payload.tool_name, payload.tool_input);
  if (!id) return 0;
  process.stderr.write(refusal(id) + "\n");
  return 2;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(main());
