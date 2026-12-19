export const AGENT_PROVIDER: "agent";
export const OWNER_SLACK_ID: string;
export const VIA: Readonly<{ role: "role"; jobRole: "job_role"; stepApprover: "step_approver"; grant: "agent_grant"; noDatabase: "no_database" }>;
export type Identity = { provider: string; tenant?: string; externalId: string };
export type Via = { record: string; [key: string]: unknown } | null;
export interface AuthorityAnswer { allowed: boolean; reason?: string; via: Via; code?: string; unknown?: boolean; [key: string]: any }
export interface Subject { place?: { kind: string; orgId?: string; workspaceId?: string; channelId?: string } | null; projectKey?: string | null; phase?: string | null; cardWaiting?: boolean }
export function actionVerb(action: string): string | null;
export function noDatabaseDeciders(): string[];
export function decideWithoutDatabase(actor: Identity | string, action: string): AuthorityAnswer;
export function stepDeciders(store: any, input: { orgId: string; projectId: string; phase: string | null; provider?: string; tenant?: string }): Promise<{ definitions: any; named: any[] }>;
export function eligibleForSomeStep(store: any, input: { orgId: string; jobRole: string | null }): Promise<{ eligible: boolean; reason?: string; via?: Via }>;
export function eligibleOnNewProjects(action: string, orgRoles?: string[]): { eligible: boolean; reason?: string; via?: Via };
export function mayDecide(store: any, actor: Identity, action: string, subject?: Subject, options?: { asOf?: Date | string | null }): Promise<AuthorityAnswer>;
export function capabilities(store: any, actor: Identity, subject?: Subject, options?: { asOf?: Date | string | null }): Promise<{ action: string; scope: string; allowed: boolean; reason: string | null; via: Via; code?: string }[]>;
export function historyAt(store: any, at: Date): any;
