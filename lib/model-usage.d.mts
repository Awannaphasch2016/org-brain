// Types for lib/model-usage.mjs: only what TypeScript modules import.
export type CallScopeSource = () => { project?: string | null; projectKey?: string | null; workflow?: string | null; organization?: string | null } | null | undefined;
export function setCallScope(source: CallScopeSource | null): void;
export function callScope(): { projectKey: string; workflow: string; organization: string };
export function setSubagentParent(subagent: string, parent: string): void;
export function parentAgentOf(agent: string): string;
