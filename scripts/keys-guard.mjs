#!/usr/bin/env node
// PreToolUse hook: a platform agent does not call Doppler itself. A key
// reaches a command through `node scripts/ob.mjs keys run`, and `ob` reads
// its own keys (lib/keys.mjs), so that no value sits in a shell variable or
// on the screen (owner, 23 Dec 2026; CD-083).
//
// Reads the hook payload on stdin. Exit 2 blocks the call and shows the
// reason to the session; exit 0 lets it through. It refuses a call, not a
// mention: a search for the word, or a commit message that names the host,
// passes. It reads the command's text, so it stops the plain forms only: a
// host built from pieces or held in a variable, or a request whose address
// is in a file, is not seen (docs/commands.md, "Keys", says so).

// Where a command starts: the line's start, or after ; & | ( ` $( , then any
// variables set for it and any of the words that only run another command.
const START = String.raw`(?:^|[;&|(\`]|\$\()\s*(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*(?:(?:env|command|exec|nohup|time|sudo)\s+(?:-\S+\s+|[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*)*(?:\S*\/)?`;
// A request to Doppler's API by a command-line client, in the same command.
const API_CALL = new RegExp(`${START}(?:curl|wget|http|https|xh)\\s[^\\n;|&]*\\bapi\\.doppler\\.com\\b`, "m");
// Doppler's own command.
const CLI_CALL = new RegExp(`${START}doppler\\s+(?:run|secrets|configs|setup|login|me|open|projects|environments)\\b`, "m");
// The file that reads the keys, loaded by a one-line program instead of through ob.
const KEYS_FILE = /\bkeys\.mjs\b/;
const ONE_LINER = /\bnode\b[^\n;|&]*\s(-e|--eval|-p|--print|--input-type)\b|\bimport\s*\(|\brequire\s*\(/;

export function dopplerCall(toolName, input = {}) {
  if (toolName !== "Bash" || typeof input.command !== "string") return false;
  const command = input.command;
  return API_CALL.test(command) || CLI_CALL.test(command) || (KEYS_FILE.test(command) && ONE_LINER.test(command));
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
