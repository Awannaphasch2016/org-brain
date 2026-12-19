// Writes generated/vocabulary.ts from lib/vocabulary.mjs, for Org Brain UI to copy.
// --check: exit 1 when the committed file differs (run by `pnpm check`).
import { readFileSync, writeFileSync } from "node:fs";
import { vocabularyTypeScript } from "../lib/vocabulary.mjs";

const target = new URL("../generated/vocabulary.ts", import.meta.url);
const next = vocabularyTypeScript();
if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(target, "utf8");
  } catch {}
  if (current !== next) {
    console.error("generated/vocabulary.ts is out of date: run `node scripts/generate-vocabulary.mjs`.");
    process.exit(1);
  }
} else {
  writeFileSync(target, next);
}
