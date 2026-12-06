export const ROLES: Readonly<Record<string, { scope: string; title: string }>>;
export const PERMISSIONS: Readonly<Record<string, { scope: string; roles: readonly string[]; what: string }>>;
export const GATE_ACTIONS: Readonly<Record<string, string>>;
export function isAction(action: unknown): boolean;
