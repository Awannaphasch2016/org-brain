import { defineSkill } from "eve/skills";
import source from "../../../skills/map-tor-analysis/SKILL.md?raw";

// The Specification agent's skill, by reference: a subagent does not see its
// parent's skills, so the same text is given to the writer at build time.
export default defineSkill({
  description: "Map the approved TOR analysis onto SRS sections without extracting the TOR again.",
  content: source.replace(/^---[\s\S]*?---\s*/, ""),
});
