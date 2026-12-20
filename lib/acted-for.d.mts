export declare const ACTED_FOR_REFUSED: string;
export declare const ACTED_FOR_REASON_LIMIT: number;
export declare class ActedForNotWritten extends Error {}
type Actor = { kind: "person"; userId: string | null } | { kind: "delegate_agent"; agentId: string | null; agentKeyId: string | null };
type Authority = { kind: "own_right" } | { kind: "grant"; grantId: string | null } | { kind: "none" };
export type ActedForInput = {
  action: string;
  orgId: string | null;
  projectId?: string | null;
  projectKey?: string | null;
  subject: Record<string, unknown>;
  actor: Actor;
  channel: "web" | "slack" | "agent-api";
  forWhom: string | null;
  authority: Authority;
  producedStep?: string | null;
  producedRun?: string | null;
  reason?: string | null;
  execution: Record<string, unknown>;
  outcome: "allowed" | "refused";
  refusalCode?: string | null;
  requestTraceId?: string | null;
};
export declare function missingValues(record: any, input: Partial<ActedForInput>): string[];
export declare function recordActedFor(store: any, input: ActedForInput): Promise<{ id: string; seq: number; created_at: unknown; request_trace_id?: string | null }>;
export declare function recordActedForEffect(store: any, decision: ActedForInput & { id: string }, effect: { what: string; state: "pending" | "confirmed" | "failed"; detail?: string | null }): Promise<{ id: string; seq: number; created_at: unknown; request_trace_id?: string | null }>;
export declare function personAt(store: any, input: { teamId?: string | null; channelId?: string | null; userRef?: string | null; projectKey?: string | null }): Promise<{ orgId: string | null; userId: string | null; project: any }>;
export declare function recordPersonAct(store: any, input: { action: string; channel: "web" | "slack"; teamId?: string | null; channelId?: string | null; userRef?: string | null; projectKey?: string | null; subject?: Record<string, unknown>; producedStep?: string | null; producedRun?: string | null; execution?: Record<string, unknown> | null; requestTraceId?: string | null }): Promise<{ id: string; seq: number; created_at: unknown; request_trace_id?: string | null }>;
export declare function actedForView(row: Record<string, any>): Record<string, unknown>;
