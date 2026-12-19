import type { CheckFailures, Readiness, ReadinessItem } from "./readiness.mjs";
export const SUMMARY_TITLE: string;
export const TRUSTED_APP: string;
export function failuresFromAnnotations(annotations: readonly Record<string, any>[] | null | undefined): CheckFailures | null;
export function readCheckFailures(client: any, run: { id: number | null; app: string | null; url: string | null } | null | undefined): Promise<CheckFailures | null>;
export function withCheckFailures<T extends Readiness & { items: ReadinessItem[] }>(client: any, result: T): Promise<T>;
export function trustedApp(client: any, app: any): boolean;
