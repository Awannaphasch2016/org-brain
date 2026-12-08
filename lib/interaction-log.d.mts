export declare const INTERACTION: Readonly<{ press: "slack.press"; result: "slack.press-result"; dropped: "slack.message-dropped"; lockCheck: "slack.lock-check" }>;
type Safe = string | number | boolean | null;
export declare function pressTarget(action: { value?: string; blockId?: string } | null | undefined): { projectId: Safe; stage: Safe; pr: Safe; head: Safe; button: Safe; typed: boolean };
export declare function interactionDetail(fields: Record<string, unknown>): string;
export declare function recordInteraction(action: string, target: string | number | boolean | null | undefined, fields?: Record<string, unknown>, options?: { store?: { audit(input: Record<string, unknown>): Promise<unknown> } | null; enabled?: boolean; log?: (line: string) => void }): Promise<boolean>;
export declare function pressFields(action: { value?: string; blockId?: string; actionId?: string; messageTs?: string; user?: { id?: string } } | null | undefined, slack: { teamId?: string | null; channelId?: string | null; threadTs?: string | null } | null | undefined): { target: Safe; fields: Record<string, Safe> };
