import type { PlatformStore } from "./platform-store.mjs";
export type KnowledgeActor = { provider: string; tenant?: string; externalId: string } | { userId: string };
export function knowledge(store: PlatformStore, options?: { env?: Record<string, string | undefined>; drive?: any }): {
  sources(input: { projectKey: string; actor?: KnowledgeActor | null }): Promise<{ id: string; kind: string; title: string; access: string }[]>;
  search(input: { projectKey: string; actor?: KnowledgeActor | null; query?: string }): Promise<{ documents: any[]; truncated: boolean }>;
  read(input: { projectKey: string; actor?: KnowledgeActor | null; documentId: string; sessionId?: string }): Promise<Record<string, any>>;
};
