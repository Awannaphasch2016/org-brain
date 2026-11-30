import { defineSkill } from "eve/skills";
import structure from "../../../../../../knowledge/guidelines/srs-structure.md?raw";
import completeness from "../../../../../../knowledge/guidelines/srs-completeness.md?raw";
import quality from "../../../../../../knowledge/guidelines/requirement-quality.md?raw";
import rubric from "../../../../../../knowledge/guidelines/srs-verification-rubric.md?raw";

// Ground truth by reference: the guideline text is read from
// knowledge/guidelines/ at build time. Nothing is copied into the repository.
export default defineSkill({
  description: "The rules an SRS is verified against: the rubric, the sixteen-section structure, the completeness checks, and requirement quality. Load before scoring.",
  content: ["# SRS verification ground truth", rubric, structure, completeness, quality].join("\n\n---\n\n"),
});
