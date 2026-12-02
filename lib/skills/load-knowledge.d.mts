export const LOAD_KNOWLEDGE: Readonly<Record<string, { phase: string; guidelines: readonly string[]; description: string }>>;
export function phaseForKnowledge(agent: string): string | null;
export function loadKnowledgeSkill(agent: string): { description: string; content: string };
