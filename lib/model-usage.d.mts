// Types for lib/model-usage.mjs: only what TypeScript modules import.
export type CallScopeSource = () => { project?: string | null; projectKey?: string | null; workflow?: string | null; organization?: string | null } | null | undefined;
export function setCallScope(source: CallScopeSource | null): void;
export function callScope(): { projectKey: string; workflow: string; organization: string };
export function setSubagentParent(subagent: string, parent: string): void;
export function parentAgentOf(agent: string): string;
export function callUsage(input?: { usage?: any; providerMetadata?: any }): { inputTokens: number | null; outputTokens: number | null; cachedTokens: number | null; costUsd: number | null };
export function callingAgent(headers: any): string;
export function modelCallRecord(input: { agent?: string; model?: string; result?: any; startedAt: number; endedAt?: number; status?: string; scope?: { projectKey?: string; workflow?: string; organization?: string }; architecture?: string }): Record<string, any>;
export function defaultCallSink(input?: { env?: NodeJS.ProcessEnv; store?: any }): (record: any) => Promise<void>;
export function deliver(sink: any, record: any): Promise<void>;
