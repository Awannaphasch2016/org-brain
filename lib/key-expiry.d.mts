export const KEY_EXPIRY_WARNING_DAYS: number;
export function expiryNotice(options: { what: string; expiresAt: string | null; todo: string; now?: number }): string | null;
