// The company knowledge for one phase as one text, for the writer and verifier
// subagents of a unit (their company-knowledge skill imports it at build time).
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { parseFrontMatter } from "./knowledge-entries.mjs";

const SECTIONS = [
  ["standard", "Standards: rules no project can waive. Follow every one; a conflict with one is escalated to the person (CD-012)."],
  ["decision", "Decisions: the owner's dated decisions."],
  ["default", "Defaults: the company's usual answers. A default is a proposal until a person confirms or changes it."],
  ["lesson", "Lessons: what earlier projects taught. Act on them where they apply."],
  ["design-system", "Design systems."],
  ["skill", "Skills."],
];

export async function companyKnowledgeText(entries, knowledgeRoot) {
  const parts = [
    "# Company knowledge",
    "",
    "Approved company knowledge for this phase. Cite an entry by id when it shapes what you write, ask, or find.",
  ];
  for (const [kind, heading] of SECTIONS) {
    const chosen = entries.filter((entry) => entry.class === kind).sort((a, b) => a.id.localeCompare(b.id));
    if (chosen.length === 0) continue;
    parts.push("", `## ${heading}`);
    for (const entry of chosen) {
      const { body } = parseFrontMatter(await readFile(resolve(knowledgeRoot, entry.path), "utf8"), entry.path);
      parts.push("", `### ${entry.id} ${entry.title}`, "", body.trim());
      for (const file of entry.files ?? []) {
        if (!file.endsWith(".json")) continue;
        const data = JSON.parse(await readFile(resolve(knowledgeRoot, dirname(entry.path), file), "utf8"));
        if (Array.isArray(data.catalogue)) {
          parts.push("", ...data.catalogue.map((row) => `- ${row.key} (needed by ${row.neededBy}): ${row.summary}. Proposed: ${row.proposed ?? "none, always asked"}${row.decision ? ` (${row.decision})` : ""}.`));
        }
      }
    }
  }
  return `${parts.join("\n")}\n`;
}
