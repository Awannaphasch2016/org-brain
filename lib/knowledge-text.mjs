import { readFile } from "node:fs/promises";

// The deployed function bundle does not carry knowledge/, so a path relative to
// this module fails there (live: ENOENT /knowledge/guidelines/tor-structure.md).
// The agent sandbox is seeded with it at /workspace/knowledge (prepare:knowledge).
// Read it there first; the repository copy serves tests and local runs.
export async function readGuidelineText(name, sandbox) {
  if (!/^[a-z0-9][a-z0-9-]*\.md$/.test(String(name))) throw new Error(`invalid guideline name: ${name}`);
  if (sandbox?.readTextFile) {
    try {
      const text = await sandbox.readTextFile({ path: `knowledge/guidelines/${name}` });
      if (typeof text === "string" && text) return text;
    } catch {
      // fall through to the repository copy
    }
  }
  return readFile(new URL(`../knowledge/guidelines/${name}`, import.meta.url), "utf8");
}
