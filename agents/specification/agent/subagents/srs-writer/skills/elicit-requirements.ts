import { defineSkill } from "eve/skills";
import source from "../../../../../../harness/skills/elicit-requirements/SKILL.md?raw";

// The step's skill from the harness registry, by reference: a subagent does not see its
// parent's skills, so the same text is given to the writer at build time.
export default defineSkill({
  description: "Ask the person about material gaps, record each answer with its provenance, and escalate answers that conflict with the frozen TOR.",
  content: source.replace(/^---[\s\S]*?---\s*/, ""),
});
