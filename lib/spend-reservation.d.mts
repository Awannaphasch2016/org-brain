import type { LanguageModelMiddleware } from "ai";

export type SpendStanding = { period: string; opening_usd: number; opening_unpriced_calls: number; held_usd: number; charged_usd: number };
export type SpendCallScope = { organization?: string; projectKey?: string };
export type SpendCharge = { actualUsd: number | null; chargedUsd: number; basis: "reported" | "tokens" | "reservation" };
export type ModelPricePerMillion = { input: number; output: number; cacheRead: number };
export type SpendLedger = {
  price(modelId: string): Promise<ModelPricePerMillion>;
  reserve(input: { model?: string; estimateUsd: number; basis: "price_table" | "default"; callKind?: string; orgKey?: string; projectKey?: string; runId?: string | null }): Promise<
    { ok: true; reservationId: string; period?: string } | { ok: false; capReached: boolean; reason: string; standing?: SpendStanding }
  >;
  settle(reservationId: string, charge: { actualUsd?: number | null; chargedUsd: number; basis: string; detail?: string }): Promise<unknown>;
  release(reservationId: string, detail?: string): Promise<unknown>;
  standing?(): Promise<SpendStanding | null>;
};

export const SPEND_CAP_USD: number;
export const SPEND_CAP_SCOPE: string;
export const RESERVED_OUTPUT_TOKENS: number;
export const SPEND_CAP_CLAIMANT: string;
export function spendCapKey(period: string): string;
export function spendPeriodOf(at?: Date | string | number): string;
export function periodEnd(period: string): string;
export function estimateInputTokens(prompt: unknown): number;
export function estimateCall(prices: ModelPricePerMillion, params?: { prompt?: unknown; maxOutputTokens?: number }): { estimateUsd: number; basis: "price_table" | "default" };
export function chargeOf(prices: ModelPricePerMillion | null, result: unknown, estimateUsd: number): SpendCharge;
export class SpendCapReached extends Error {
  readonly stopReason: "budget_exhausted";
  readonly standing: SpendStanding | null;
  constructor(message: string, standing?: SpendStanding | null);
}
export class SpendReservationRefused extends Error {
  constructor(message: string);
}
export function capReachedText(standing: SpendStanding | null, amount?: number): string;
export function capReached(standing: SpendStanding | null): boolean;
export function askOwnerAtCap(store: unknown, standing: SpendStanding, options?: { log?: (line: string) => void }): Promise<unknown>;
export function spendLedger(input: { store: () => Promise<any>; databaseConfigured: () => boolean; now?: () => Date; route?: () => string; log?: (line: string) => void }): SpendLedger;
export function roomToStart(store: unknown, options?: { now?: () => Date; log?: (line: string) => void }): Promise<{ ok: true; standing: SpendStanding } | { ok: false; reason: string; standing?: SpendStanding }>;
export function reservationMiddleware(input: { modelId: string; ledger: SpendLedger; scope?: () => SpendCallScope; log?: (line: string) => void }): LanguageModelMiddleware;
export function reservedModel<T>(model: T, input: { modelId?: string; ledger: SpendLedger; scope?: () => SpendCallScope; log?: (line: string) => void }): T;
export function isReserved(model: unknown): boolean;
export function reservingProvider<T extends object>(base: T, input: { ledger: SpendLedger; scope?: () => SpendCallScope; resolve?: ((id: string) => unknown) | null; log?: (line: string) => void }): T;
