import type { PlatformDb } from "./platform-schema.mjs";
import type { PlatformStore } from "./platform-store.mjs";
export function databaseConfigured(env?: Record<string, string | undefined>): boolean;
export function prepareDatabase(db: PlatformDb, options?: { seed?: Record<string, any> | null }): Promise<{ migrations: string[]; seeded: boolean }>;
export function platform(options?: { env?: Record<string, string | undefined>; connect?: (url: string) => Promise<PlatformDb> }): Promise<PlatformStore>;
export function forgetPlatform(): void;
export function existingPlatform(options?: { env?: Record<string, string | undefined>; connect?: (url: string) => Promise<PlatformDb> }): Promise<PlatformStore>;
