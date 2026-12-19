type Answer = { status: number; body: unknown };
export function getCapabilities(store: any, person: any, options: { orgId: string; projectKey?: string | null; step?: string | null; asOf?: string | null }): Promise<Answer>;
