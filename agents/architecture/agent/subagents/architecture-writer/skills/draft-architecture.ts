import { defineSkill } from "eve/skills";
import source from "../../../../../../harness/skills/draft-architecture/SKILL.md?raw";

// The step's skill from the harness registry, by reference: a subagent does not see its
// parent's skills, so the same text is given to the writer at build time.
export default defineSkill({
  description: "Draft an architecture from an approved SRS, with component ids, SRS sources, compared decisions, proof entries, traceability, and a baseline hash.",
  content: source.replace(/^---[\s\S]*?---\s*/, ""),
});
