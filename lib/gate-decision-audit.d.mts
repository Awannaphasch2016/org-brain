export declare const DECISION_EVENT: "gate.decision";
export declare const DECIDERS: Readonly<{ person: "person"; delegateAgent: "delegate-agent" }>;
export declare const REASON_LIMIT: number;
type Card = { projectId?: unknown; stage?: unknown; pr?: unknown; headSha?: unknown };
type Decider = { via?: string | null; orgId?: string | null; userId?: string | null; slackUserId?: string | null; teamId?: string | null; channelId?: string | null; cardId?: string | null; agent?: { id: string; name: string; grant: string; keyId?: string | null } | null; reason?: string | null };
export declare function decisionDetail(input: { status: string; replay?: boolean; card?: Card; decider?: Decider }): Record<string, unknown> | null;
export declare function recordDecision(input: { status: string; replay?: boolean; card?: Card; decider?: Decider }, options?: { store?: any; enabled?: boolean; log?: (line: string) => void; required?: boolean }): Promise<boolean>;
type Counts = { person: number; delegateAgent: number };
export declare function summarizeDecisions(rows: { actor_user_id: string | null; detail: unknown; at?: unknown }[], options?: { names?: Map<string, string | null> }): { total: Counts & { all: number }; byAction: Record<string, Counts>; people: ({ userId: string | null; name: string | null } & Counts)[] };
export declare function recordGateDecision(input: { status: string; replay?: boolean; card?: Card; decider?: Decider }, options?: { store?: any; enabled?: boolean; log?: (line: string) => void; required?: boolean }): Promise<{ written: boolean; actedFor: Record<string, any> | null }>;
export declare function recordGateEffect(decision: Record<string, any> | null, effect: { state: "pending" | "confirmed" | "failed"; what: string; detail?: string | null }, options?: { store?: any; enabled?: boolean; log?: (line: string) => void }): Promise<Record<string, any> | null>;
export declare function gateAuditHooks(decider: Decider, options?: { store?: any; enabled?: boolean; log?: (line: string) => void }): {
  audit: (input: { status: string; card: Record<string, unknown> }) => Promise<Record<string, any> | null>;
  auditEffect: (input: { decision: Record<string, any>; state: "pending" | "confirmed" | "failed"; what: string; detail?: string | null }) => Promise<Record<string, any> | null>;
  gateEvidence: (input: { card: Card; register: string | null; readiness: Record<string, any> | null }) => Promise<void>;
  sendBack: (input: { card: Card }) => Promise<void>;
};
export declare function checkSendBack(input: { card?: Card; decider?: Decider }, options?: { store?: any; enabled?: boolean; log?: (line: string) => void }): Promise<void>;
export declare function checkGateEvidence(input: { card?: Card; register?: string | null; readiness?: Record<string, any> | null; decider?: Decider }, options?: { store?: any; enabled?: boolean }): Promise<void>;
