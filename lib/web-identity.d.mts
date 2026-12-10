import type { PlatformStore } from "./platform-store.mjs";
export const CLERK: "clerk";
export const INVITATION_DAYS: number;
export function tokenHash(token: string): string;
export function fetchJwks(issuer: string, options?: { fetchImpl?: typeof fetch }): Promise<Record<string, unknown>[]>;
export function verifyClerkToken(token: string, options: { issuer: string; keys: readonly Record<string, unknown>[]; authorizedParties?: readonly string[]; now?: number }): { sub: string; sid: string | null };
export function webUser(store: PlatformStore, who: { issuer: string; sub: string }): Promise<{ id: string; display_name: string } | null>;
export function inviteByLink(store: PlatformStore, input: { orgId: string; invitedBy?: string | null; jobRole?: string; now?: Date; days?: number; random?: (size: number) => Buffer }): Promise<{ token: string; expiresAt: Date }>;
export function acceptInvitation(store: PlatformStore, input: { token: string; issuer: string; sub: string; displayName?: string; now?: Date }): Promise<{ ok: true; orgId: string; userId: string } | { ok: false; reason: string }>;
