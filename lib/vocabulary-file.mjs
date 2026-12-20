// generated/vocabulary.ts: the TypeScript form of lib/vocabulary.mjs that Org
// Brain UI copies. The header names the sha256 of everything below it, so a
// copy edited by hand is caught by checking the file against itself, with no
// need to reach org-brain.
import { createHash } from "node:crypto";
import { vocabularyTypeScript } from "./vocabulary.mjs";

export const VOCABULARY_FILE = "generated/vocabulary.ts";
const HEADER = "// Generated from org-brain lib/vocabulary.mjs by `node scripts/generate-vocabulary.mjs`. Do not edit by hand.";
const HASH_LINE = /^\/\/ sha256 of everything below this line: ([0-9a-f]{64})\n\n/m;

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

/** The whole file: header, the body's sha256, then the body. */
export function vocabularyFile() {
  const body = vocabularyTypeScript();
  return `${HEADER}\n// sha256 of everything below this line: ${sha256(body)}\n\n${body}`;
}

/** True when the text's body hashes to the sha256 its header names. */
export function vocabularyFileIntact(text) {
  const match = HASH_LINE.exec(text);
  return Boolean(match) && sha256(text.slice(match.index + match[0].length)) === match[1];
}
