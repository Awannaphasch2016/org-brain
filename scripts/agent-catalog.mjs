#!/usr/bin/env node
// Writes the Agent Playground's catalog and the SRS pair's texts from the code
// (lib/agent-catalog.mjs), and the playground's web contract as JSON Schema
// (lib/playground-contract.mjs). --check: fail when a written file is out of date.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCatalog, renderCatalogModule, renderSrsPairModule, srsPairTexts } from "../lib/agent-catalog.mjs";
import { contractJsonSchema } from "../lib/playground-contract.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outputs = {
  "generated/agent-catalog.mjs": renderCatalogModule(buildCatalog(root)),
  "generated/playground-srs-pair.mjs": renderSrsPairModule(srsPairTexts(root)),
  "docs/contracts/playground.schema.json": `${JSON.stringify(contractJsonSchema(), null, 2)}\n`,
};
const check = process.argv.includes("--check");
let stale = 0;
for (const [path, content] of Object.entries(outputs)) {
  const file = join(root, path);
  const current = existsSync(file) ? readFileSync(file, "utf8") : null;
  if (current === content) continue;
  if (check) {
    stale += 1;
    console.error(`${path} is out of date: run node scripts/agent-catalog.mjs`);
  } else {
    writeFileSync(file, content);
    console.log(`wrote ${path}`);
  }
}
if (stale) process.exit(1);
