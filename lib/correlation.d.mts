export const CORRELATION_MAX: number;
export function slackCorrelation(at?: { teamId?: string | null; channelId?: string | null; ts?: string | null }): string | null;
export function requestCorrelation(channel: "web" | "agent-api", id?: string | null): string;
export type StartedBy =
  | { kind: "slack"; teamId: string | null; channelId: string; ts: string }
  | { kind: "web" | "agent-api"; request: string }
  | { kind: "decision"; actedFor: string }
  | { kind: "unknown" };
export function startedBy(correlationId: string | null | undefined): StartedBy;
export function decisionCorrelation(input?: { card?: { correlation_id?: string | null } | null; started?: string | null }): string | null;
export function startedByDecision(actedFor: { id?: string | null; correlationId?: string | null } | null | undefined, options?: { revision?: boolean }): string | null;
export type CorrelationChain = {
  correlationId: string | null;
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
export function correlationChain(store: any, input: { decision?: string | null; correlationId?: string | null }): Promise<CorrelationChain | null>;
export function chainEntries(chain: CorrelationChain | null): { at: string; source: string; what: string; detail: string }[];
export function renderChain(chain: CorrelationChain | null): string;
