type Answer = { status: number; body: unknown };
export const ACCOUNT_KEY: RegExp;
export function hashAccountKey(key: string): string;
export const ROLL_GRACE_HOURS: number;
export function getAccountKeys(store: any, person: any): Promise<Answer>;
export function postAccountKey(store: any, person: any, options?: { body?: unknown; now?: number }): Promise<Answer>;
export function postAccountKeyRevoke(store: any, person: any, options: { keyId: string }): Promise<Answer>;
export function postAccountKeyRoll(store: any, person: any, options: { keyId: string; now?: number }): Promise<Answer>;
