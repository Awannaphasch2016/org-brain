import { defineSkill } from "eve/skills";
import { loadKnowledgeSkill } from "../../../../lib/skills/load-knowledge.mjs";

// The shared load-knowledge skill (knowledge/skills/SK-load-knowledge.md).
export default defineSkill(loadKnowledgeSkill("project-planner"));
