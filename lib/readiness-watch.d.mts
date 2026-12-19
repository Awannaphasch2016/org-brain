import type { ReadinessWatch } from "./phase-watch.mjs";
export function newestReadinessCard(messages: readonly Record<string, any>[] | null | undefined): { message: Record<string, any>; target: { stage: string; pr: number; headSha: string; projectId: string }; shown: { state: string; passed: number; total: number } } | null;
export function autoRevisionsFrom(comments: readonly Record<string, any>[] | null | undefined, botLogin: string | null): Record<string, any>[];
export function autoRevisionDecision(autos: readonly unknown[] | null | undefined): { stop: boolean; reason: string | null; detail: string };
export function readinessWatcher(input: { createClient: (target?: any) => Promise<any>; attachDocument?: any; documentsFor?: ((where: { channelId: string; threadTs: string | null }) => any) | null; findPreview?: any; deliver?: (input: Record<string, any>) => Promise<{ status: string } | null>; now?: () => string; log?: (line: string) => void }): ReadinessWatch;
export function verificationUrl(client: any, target: { pr: number; headSha: string }): Promise<string | null>;
export function cardsSeen(messages: readonly Record<string, any>[] | null | undefined): { messages: number; withBlocks: number; cards: number; newest: { pr: number; sha: string; fromApp: boolean; shown: string; approve: boolean } | null };
