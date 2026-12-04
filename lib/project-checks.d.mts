import type { GithubClient } from "./github.mjs";
export const CHECK_EVENT: string;
export const REPORTED_CHECKS: readonly string[];
export function inProjectRepository(client: unknown): boolean;
export function requestProjectChecks(client: GithubClient, target: { sha: string; branch?: string | null }): Promise<boolean>;
export function requestProjectChecksQuietly(client: GithubClient, target: { sha: string; branch?: string | null }, log?: (line: string) => void): Promise<boolean>;
export const UNSEEN_MS: number;
export const STALE_MS: number;
export function checksNeedRequest(items: readonly any[] | null | undefined, when: { cardAgeMs: number; now?: number }): boolean;
