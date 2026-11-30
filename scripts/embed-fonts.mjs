// Writes lib/fonts/roboto.mjs from the Roboto fonts pdfmake ships, so the PDF
// renderer (lib/document-pdf.mjs) needs no font files at run time.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dir = join(root, "node_modules", "pdfmake", "fonts", "Roboto");
const b64 = (name) => readFileSync(join(dir, name)).toString("base64");
const header = [
  "// Roboto (Apache License 2.0, https://github.com/googlefonts/roboto), as shipped",
  "// by pdfmake, embedded so the PDF renderer reads no font files at run time:",
  "// a bundled function has no node_modules folder to read them from.",
  "// Generated from node_modules/pdfmake/fonts/Roboto; regenerate with",
  "// node scripts/embed-fonts.mjs when pdfmake changes.",
].join("\n");
writeFileSync(join(root, "lib", "fonts", "roboto.mjs"), `${header}\nexport const ROBOTO_REGULAR = "${b64("Roboto-Regular.ttf")}";\nexport const ROBOTO_MEDIUM = "${b64("Roboto-Medium.ttf")}";\n`);
