// Lists the company standards that no code enforces: the input for future
// code checks (knowledge/README.md). Run with `pnpm knowledge:report`.
import { repoRoot } from "./knowledge.mjs";
import { buildIndex, loadEntries } from "./knowledge-entries.mjs";

export function unenforcedStandards(index) {
  return index.entries.filter((entry) => entry.class === "standard" && !Array.isArray(entry.enforcedBy));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { entries } = await loadEntries({ repoRoot });
  const index = buildIndex(entries);
  const standards = index.entries.filter((entry) => entry.class === "standard");
  const open = unenforcedStandards(index);
  console.log(`${standards.length} standards; ${standards.length - open.length} enforced at least partly in code; ${open.length} by instruction or review only:`);
  for (const entry of open) console.log(`- ${entry.id} (${entry.enforcedBy}): ${entry.title}`);
}
