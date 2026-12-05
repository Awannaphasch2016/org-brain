import type { PlatformDb } from "./platform-schema.mjs";
export interface PlatformStore { [method: string]: (...args: any[]) => Promise<any> }
export function platformStore(db: PlatformDb): PlatformStore;
