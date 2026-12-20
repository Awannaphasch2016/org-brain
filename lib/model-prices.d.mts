export type ModelPriceRow = {
  id?: string;
  vendor: string;
  model: string;
  host: string | null;
  input_usd_per_mtok: number;
  output_usd_per_mtok: number;
  cache_read_usd_per_mtok: number | null;
  source: string;
  fetched_at: string | Date;
  recorded_at?: string | Date;
};
export type PriceKey = { vendor: string; model: string };
export const PRICE_SOURCES: Readonly<{ openrouter: (model: string) => string; gateway: () => string }>;
export function missingPriceText(key: PriceKey): string;
export class ModelPriceMissing extends Error {
  readonly vendor: string;
  readonly model: string;
  constructor(key: PriceKey);
}
export function currentPrice(store: { modelPrice(key: PriceKey): Promise<ModelPriceRow | null> } | null | undefined, key: PriceKey): Promise<ModelPriceRow>;
export function perMillion(row: ModelPriceRow): { input: number; output: number; cacheRead: number };
export function priceKeyOf(modelId: string, options?: { route?: string }): PriceKey;
export function isVendor(vendor: unknown): boolean;
export function priceRowsStore(rows: readonly ModelPriceRow[]): { modelPrice(key: PriceKey): Promise<ModelPriceRow | null> };
