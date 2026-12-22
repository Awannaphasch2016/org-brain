#!/usr/bin/env node
// Appends one journal entry to journal/<agent>.jsonl. Entries are never changed.
import { appendFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KINDS = ["connection", "lesson", "mistake", "insight", "observation", "idea", "experience"];
const args = process.argv.slice(2);
const one = {}; const about = [];
for (let i = 0; i < args.length; i += 2) {
  const key = args[i]?.replace(/^--/, ""); const value = args[i + 1];
  if (!key || value === undefined) { console.error(`missing value for ${args[i]}`); process.exit(2); }
  if (key === "about") about.push(value); else one[key] = value;
}
for (const need of ["agent", "kind", "title", "body", "why"]) {
  if (!one[need] || !one[need].trim()) { console.error(`--${need} is required`); process.exit(2); }
}
if (!KINDS.includes(one.kind)) { console.error(`--kind must be one of: ${KINDS.join(", ")}`); process.exit(2); }
if (!/^[a-z][a-z0-9-]*$/.test(one.agent)) { console.error("--agent must be a lower-case name"); process.exit(2); }
const now = new Date();
const entry = {
  id: `${now.toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}-${randomBytes(3).toString("hex")}`,
  at: now.toISOString(),
  agent: one.agent,
  kind: one.kind,
  title: one.title.trim(),
  body: one.body.trim(),
  why_kept: one.why.trim(),
  checked: (one.checked || "no").trim(),
  about,
  session: one.session || "https://claude.ai/code/session_01AcBo5ju5z8Xu5z1HCzv8x1",
};
const file = join(dirname(fileURLToPath(import.meta.url)), `${one.agent}.jsonl`);
appendFileSync(file, JSON.stringify(entry) + "\n");
console.log(`${entry.id} ${entry.kind}: ${entry.title}`);
