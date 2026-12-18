export function isPlaceholderName(name: string | null | undefined): boolean;
export function slackNameOf(slack: (method: string, body: Record<string, unknown>) => Promise<any>, slackId: string): Promise<string | null>;
export function repairSlackNames(store: any, input: { orgId: string; tenant: string; nameOf: (slackId: string) => Promise<string | null> }): Promise<string[]>;
