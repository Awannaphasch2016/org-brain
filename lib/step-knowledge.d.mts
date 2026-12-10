export type KnowledgeFile = { path: string; content: string };
export function stepKnowledge(agent: string): Promise<KnowledgeFile[] | null>;
export function stepKnowledgePaths(agent: string): Promise<string[] | null>;
