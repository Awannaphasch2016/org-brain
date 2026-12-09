import { defineSkill } from "eve/skills";
import source from "../../../../../../harness/skills/generate-srs/SKILL.md?raw";

// The step's skill from the harness registry, by reference: a subagent does not see its
// parent's skills, so the same text is given to the writer at build time.
export default defineSkill({
  description: "Draft or revise the SRS in structure 2 with stable ids, fields, diagrams, and traceability, then validate it.",
  content: source.replace(/^---[\s\S]*?---\s*/, ""),
});
