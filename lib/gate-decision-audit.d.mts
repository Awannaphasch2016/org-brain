export declare const DECISION_EVENT: "gate.decision";
export declare const DECIDERS: Readonly<{ person: "person"; delegateAgent: "delegate-agent" }>;
export declare const REASON_LIMIT: number;
type Card = { projectId?: unknown; stage?: unknown; pr?: unknown; headSha?: unknown };
type Decider = { via?: string | null; orgId?: string | null; userId?: string | null; slackUserId?: string | null; teamId?: string | null; channelId?: string | null; agent?: { id: string; name: string; grant: string } | null; reason?: string | null };
export declare function decisionDetail(input: { status: string; replay?: boolean; card?: Card; decider?: Decider }): Record<string, unknown> | null;
export declare function recordDecision(input: { status: string; replay?: boolean; card?: Card; decider?: Decider }, options?: { store?: any; enabled?: boolean; log?: (line: string) => void; required?: boolean }): Promise<boolean>;
type Counts = { person: number; delegateAgent: number };
export declare function summarizeDecisions(rows: { actor_user_id: string | null; detail: unknown; at?: unknown }[], options?: { names?: Map<string, string | null> }): { total: Counts & { all: number }; byAction: Record<string, Counts>; people: ({ userId: string | null; name: string | null } & Counts)[] };
