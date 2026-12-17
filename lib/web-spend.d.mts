type Answer = { status: number; body: any };
/** One "What changed" line. amount is null on written notes and the credit line. */
export type SpendChange = { date: string; vendorId: string; text: string; amount: number | null; status: "in_progress" | "done" | "info"; url?: string };
export const MONTHLY_BUDGET_USD: number;
export const PERCENTILE_WINDOW_DAYS: number;
export function percentile(values: number[], p: number): number | null;
export const VERCEL_INCLUDED_CREDIT_USD: number;
export const SAVINGS: ReadonlyArray<{ vendorId: string; service: string; title: string; monthly: number; proposalUrl: string }>;
export function spendView(input: {
  vercel?: Array<{ day: string; service: string; usd: number }>;
  models?: Array<{ day: string; model: string; usd: number; unpriced: number }>;
  neon?: { rows: Array<{ day: string; project: string; service: string; usd: number }>; usage?: any; projects?: any[] } | null;
  period: { start: string; end: string } | null;
  now: string;
  budget?: number;
  vercelConnected?: boolean;
}): any;
export function getSpend(store: any, person: any, options: { now?: string; readVercel?: ((input: { now: string }) => Promise<any>) | null; readNeon?: ((input: { now: string }) => Promise<any>) | null; authorize: (request: any) => Promise<{ allowed: boolean }> }): Promise<Answer>;
export const VERCEL_GROUPS: ReadonlyArray<[string, RegExp]>;
export function vercelGroupOf(service: string): string;
export const NOTES: ReadonlyArray<{ date: string; vendorId: string; text: string; status: "in_progress" | "done" | "info"; url?: string }>;
