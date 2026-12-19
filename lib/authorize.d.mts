import type { PlatformStore } from "./platform-store.mjs";
export interface Decision { allowed: boolean; reason?: string; via?: { record: string; [key: string]: unknown } | null; user?: any; org?: any; project?: any; roles?: string[]; unregistered?: boolean; jobRole?: string | null; code?: string; stage?: string; approvers?: string[]; pms?: string[]; say?: string }
export function refusalWords(decided: Decision, input?: { action?: string; projectId?: string | null }): string | null;
export type Authorize = ((input: { place?: { kind: string; workspaceId?: string; channelId?: string } | null; identity: { provider: string; tenant?: string; externalId: string }; action: string; projectKey?: string | null; phase?: string | null }) => Promise<Decision>) & { member: (input: { place: { kind: string; workspaceId?: string; channelId?: string } | null; identity: { provider: string; tenant?: string; externalId: string } }) => Promise<Decision> };
export function authorizer(store: PlatformStore): Authorize;
export type SlackPolicy = (input: { teamId?: string | null; channelId?: string | null; userId?: string | null; action: string; projectId?: string | null; stage?: string | null }) => Promise<Decision>;
export function slackPolicy(authorize: Authorize, log?: (line: string) => void): SlackPolicy;
export function memberCheck(store: PlatformStore): (input: { place: { kind: string; workspaceId?: string; channelId?: string } | null; identity: { provider: string; tenant?: string; externalId: string } }) => Promise<Decision>;
export function allowedIdentities(store: PlatformStore): (input: { place: { kind: string; workspaceId?: string; channelId?: string }; action: string; projectKey?: string | null; phase?: string | null }) => Promise<string[]>;
export interface ApprovalPlan { mode: "off" | "named"; rule: "all" | "any"; approvers: string[]; agents?: { name: string; forUser: string }[]; org?: any; project?: any }
export function approvalPlanner(store: PlatformStore): (input: { place?: { kind: string; workspaceId?: string; channelId?: string } | null; projectKey?: string | null; phase?: string | null }) => Promise<ApprovalPlan | null>;
export function projectActors(store: PlatformStore): (input: { projectKey: string | null; tenant: string }) => Promise<string[]>;
export function projectStarters(store: PlatformStore): (input: { tenant: string; orgId?: string | null }) => Promise<string[]>;
export function webActorId(orgId: string, userId: string): string;
export function phaseDeciders(store: PlatformStore): (input: { projectKey: string | null; phase: string; tenant: string }) => Promise<string[]>;
export const AGENT_PROVIDER: "agent";
