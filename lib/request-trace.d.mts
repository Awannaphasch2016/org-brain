export const REQUEST_TRACE_MAX: number;
export function slackRequestTrace(at?: { teamId?: string | null; channelId?: string | null; ts?: string | null }): string | null;
export function channelRequestTrace(channel: "web" | "agent-api" | "cli", id?: string | null): string;
export type StartedBy =
  | { kind: "slack"; teamId: string | null; channelId: string; ts: string }
  | { kind: "web" | "agent-api" | "cli"; request: string }
  | { kind: "decision"; actedFor: string }
  | { kind: "unknown" };
export function startedBy(requestTraceId: string | null | undefined): StartedBy;
export function decisionRequestTrace(input?: { card?: { request_trace_id?: string | null } | null; started?: string | null }): string | null;
export function startedByDecision(actedFor: { id?: string | null; requestTraceId?: string | null } | null | undefined, options?: { revision?: boolean }): string | null;
export type RequestTraceChain = {
  requestTraceId: string | null;
  startedBy: StartedBy;
  startedByDecision: Record<string, any> | null;
  runs: Record<string, any>[];
  gateCards: Record<string, any>[];
  decisions: Record<string, any>[];
  effects: Record<string, any>[];
  obligations: Record<string, any>[];
  events: Record<string, any>[];
  modelCalls: Record<string, any>[];
  startedNext: Record<string, any>[];
};
export function requestTraceChain(store: any, input: { decision?: string | null; requestTraceId?: string | null }): Promise<RequestTraceChain | null>;
export function chainEntries(chain: RequestTraceChain | null): { at: string; source: string; what: string; detail: string }[];
export function renderChain(chain: RequestTraceChain | null): string;
