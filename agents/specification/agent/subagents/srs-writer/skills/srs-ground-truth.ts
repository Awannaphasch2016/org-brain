import { defineSkill } from "eve/skills";
import structure from "../../../../../../knowledge/guidelines/srs-structure.md?raw";
import completeness from "../../../../../../knowledge/guidelines/srs-completeness.md?raw";
import quality from "../../../../../../knowledge/guidelines/requirement-quality.md?raw";
import traceability from "../../../../../../knowledge/guidelines/traceability.md?raw";
import precedence from "../../../../../../knowledge/guidelines/precedence-and-conflicts.md?raw";
import rubric from "../../../../../../knowledge/guidelines/srs-verification-rubric.md?raw";

// Ground truth by reference: the guideline text is read from
// knowledge/guidelines/ at build time. Nothing is copied into the repository.
export default defineSkill({
  description: "The rules for writing an SRS: the sixteen-section structure, the completeness checks, requirement quality, traceability, precedence, and the rubric the verifier will score. Load before analysing or drafting.",
  content: ["# SRS ground truth", precedence, structure, completeness, quality, traceability, "The verifier scores your SRS against this rubric:", rubric].join("\n\n---\n\n"),
});
