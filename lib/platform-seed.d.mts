import type { PlatformDb } from "./platform-schema.mjs";
export function applySeed(db: PlatformDb, seed: Record<string, any>): Promise<void>;
