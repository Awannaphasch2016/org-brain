import type { PlatformDb } from "./platform-schema.mjs";
export interface PlatformStore { [method: string]: (...args: any[]) => Promise<any> }
export function platformStore(db: PlatformDb): PlatformStore;
export class AmbiguousProjectKeyError extends Error { key: string; constructor(key: string, count: number) }
export function modelPriceInsert(price: { vendor: string; model: string; host?: string | null; input: number; output: number; cacheRead?: number | null; source: string; fetchedAt: string | Date }): { text: string; params: unknown[] };
