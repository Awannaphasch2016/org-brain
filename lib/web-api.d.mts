type Answer = { status: number; body: unknown };
export const STEP_KEYS: Readonly<Record<string, string>>;
export function fail(status: number, code: string, message: string, reason?: string | null): Answer;
export function personOf(request: Request, settings: { issuer: string; keys: readonly Record<string, unknown>[]; authorizedParties?: readonly string[] } | null, options?: { now?: number }): { issuer: string; sub: string; identity: { provider: string; tenant: string; externalId: string } } | { failure: Answer };
export function getMe(store: any, person: any, options?: { orgId?: string | null }): Promise<Answer>;
export function getProjects(store: any, person: any, options: { orgId: string }): Promise<Answer>;
export function getMessages(store: any, person: any, options: { orgId: string; projectKey: string; after?: number; limit?: number }): Promise<Answer>;
export function getProject(store: any, person: any, options: { orgId: string; projectKey: string; readRegister: (projectKey: string) => Promise<{ sha: string; register: Record<string, any> | null }>; previews?: ((projectKey: string, openCards: any[]) => Promise<Record<string, string>>) | null }): Promise<Answer>;
export function postDecision(store: any, person: any, options: { orgId: string; projectKey: string; cardId: string; body: any; decide: (input: any) => Promise<{ result: Record<string, any>; follow: Promise<unknown> }> }): Promise<{ answer: Answer; follow?: Promise<unknown> }>;
