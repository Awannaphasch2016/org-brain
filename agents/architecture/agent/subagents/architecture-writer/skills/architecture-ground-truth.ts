import { defineSkill } from "eve/skills";
import design from "../../../../../../knowledge/guidelines/architecture-design.md?raw";
import rubric from "../../../../../../knowledge/guidelines/architecture-verification-rubric.md?raw";

// Ground truth by reference: the guideline text is read from
// knowledge/guidelines/ at build time. Nothing is copied into the repository.
export default defineSkill({
  description: "The rules an architecture is written and verified against: the required sections, structure 2 with its Technology decisions table, and the verification rubric. Load first.",
  content: ["# Architecture ground truth", design, rubric].join("\n\n---\n\n"),
});
