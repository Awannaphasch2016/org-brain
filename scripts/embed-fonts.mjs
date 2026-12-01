// Writes lib/fonts/sarabun.mjs: the Sarabun font (SIL Open Font License 1.1,
// lib/fonts/Sarabun-OFL.txt), which covers Thai and Latin, embedded so the PDF
// renderer (lib/document-pdf.mjs) needs no font files at run time.
// Client documents are written in Thai (owner, 2026-11-30); Sarabun is the
// typeface of Thai official documents.
//
//   node scripts/embed-fonts.mjs <dir with Sarabun-Regular.ttf and Sarabun-SemiBold.ttf>
//
// The fonts come from https://github.com/google/fonts/tree/main/ofl/sarabun.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dir = resolve(process.argv[2] ?? ".");
const b64 = (name) => readFileSync(join(dir, name)).toString("base64");
const header = [
  "// Sarabun (SIL Open Font License 1.1, see lib/fonts/Sarabun-OFL.txt), from",
  "// https://github.com/google/fonts/tree/main/ofl/sarabun. Covers Thai and Latin.",
  "// Embedded so the PDF renderer reads no font files at run time: a bundled",
  "// function has no node_modules folder. Regenerate with scripts/embed-fonts.mjs.",
].join("\n");
writeFileSync(join(root, "lib", "fonts", "sarabun.mjs"), `${header}\nexport const SARABUN_REGULAR = "${b64("Sarabun-Regular.ttf")}";\nexport const SARABUN_SEMIBOLD = "${b64("Sarabun-SemiBold.ttf")}";\n`);
