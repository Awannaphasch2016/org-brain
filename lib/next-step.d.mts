export function nextStepLine(input: { cards?: readonly { text?: string; blocks?: readonly Record<string, any>[] }[]; question?: unknown; ended?: boolean; failed?: unknown; pending?: { pr: number; step?: string | null; url?: string | null } | null }): string | null;
export function nextStepMessage(line: string): { text: string; blocks: Record<string, any>[] };
export function pendingDecisionReader(createClient: (() => Promise<any> | any) | null | undefined): ((threadMessages: readonly Record<string, any>[] | null) => Promise<{ pr: number; step: string | null; url: string }| null>) | null;
