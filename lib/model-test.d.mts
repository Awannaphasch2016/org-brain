import type { LanguageModelMiddleware, LanguageModel } from "ai";
import type { PlatformStore } from "./platform-store.mjs";

export type ModelTestArm = {
  readonly workflow: string;
  readonly label: string;
  readonly model: string;
  readonly provider: { readonly only: readonly string[]; readonly quantizations?: readonly string[] };
  readonly reasoning: string;
  readonly contextWindow: number;
};
export type ModelTestPrice = { input: number; output: number; cacheRead: number };
export type ModelTestLedger = {
  price(arm: ModelTestArm): Promise<ModelTestPrice>;
  reserve(amount: number): Promise<{ ok: true; budget: unknown } | { ok: false; reason: string }>;
  settle(input: { arm: ModelTestArm; projectKey: string; reserved: number; cost: number; estimated: boolean; inputTokens: number; outputTokens: number; detail?: string }): Promise<void>;
};

export const EXPERIMENT: string;
export const CAP_USD: number;
export const MAX_RETRIES: number;
export const TEST_MODEL_PREFIX: string;
export const TEST_MAX_OUTPUT_TOKENS: number;
export const ARMS: readonly ModelTestArm[];
export const TEST_WORKFLOWS: readonly string[];
export function testModelId(arm: ModelTestArm): string;
export function isTestModelId(id: unknown): id is string;
export function armOfModelId(id: unknown): ModelTestArm | null;
export function armOfWorkflow(workflow: unknown): ModelTestArm | null;
export function isTestWorkflow(workflow: unknown): boolean;
export function estimateInputTokens(prompt: unknown): number;
export function reservationFor(price: ModelTestPrice, input: { inputTokens: number; maxOutputTokens: number }): number;
export function estimatedCost(price: ModelTestPrice, input: { inputTokens?: number; cachedTokens?: number; outputTokens?: number }): number;
export function capReachedText(budget: unknown, amount: number): string;
export function callCost(price: ModelTestPrice, result?: { usage?: unknown; providerMetadata?: unknown }): { cost: number; estimated: boolean; inputTokens: number; outputTokens: number };
export function platformLedger(input: { platform: () => Promise<PlatformStore>; databaseConfigured: () => boolean }): ModelTestLedger;
export function testModelSettings(arm: ModelTestArm): Record<string, unknown>;
export function budgetMiddleware(input: { arm: ModelTestArm; projectKey?: string; ledger: ModelTestLedger }): LanguageModelMiddleware;
export function createTestModel(id: string, options?: { projectKey?: string; ledger: ModelTestLedger; apiKey?: string; fetch?: typeof fetch }): Exclude<LanguageModel, string> | null;
export function claimRetry(input: { store: PlatformStore | null; workflow: string | null; projectKey: string; reason?: string }): Promise<{ retry: true; attempt: number; of: number } | { retry: false; why: string }>;
