#!/usr/bin/env node
// PreToolUse hook: a platform agent does not call Doppler itself. A key
// reaches a command through `node scripts/ob.mjs keys run`, and `ob` reads
// its own keys (lib/keys.mjs), so that no value sits in a shell variable or
// on the screen (owner, 23 Dec 2026; CD-083).
//
// Reads the hook payload on stdin. Exit 2 blocks the call and shows the
// reason to the session; exit 0 lets it through. It refuses a call, not a
// mention: a search for the word, or a commit message that names the host,
// passes.

// A request to Doppler's API by a command-line client.
const API_CALL = /\b(curl|wget|http|https|xh)\b[^\n;|&]*\bapi\.doppler\.com\b/;
// Doppler's own command, where a command starts (after variables set for it).
const CLI_CALL = /(^|[;&|(`]|\$\()\s*(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*(?:\S*\/)?doppler\s+(run|secrets|configs|setup|login|me|open|projects|environments)\b/m;

export function dopplerCall(toolName, input = {}) {
  if (toolName !== "Bash" || typeof input.command !== "string") return false;
  return API_CALL.test(input.command) || CLI_CALL.test(input.command);
}

export const REFUSAL =
  "Calling Doppler yourself is blocked (CD-083): a key must not sit in a shell variable or on the screen. `node scripts/ob.mjs` reads its own keys, so run it as it is. For any other command that needs a key: `node scripts/ob.mjs keys run --keys NAME[,NAME] -- <command>`. To ask whether a key exists: `node scripts/ob.mjs keys has NAME`.";

async function main() {
  let payload;
  try {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    process.exit(0);
  }
  if (!dopplerCall(payload.tool_name, payload.tool_input)) process.exit(0);
  console.error(REFUSAL);
  process.exit(2);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await main();
