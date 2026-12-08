export const ONBOARDING: Readonly<Record<string, { short: string; summary: string; needs: string; start: string; adminOnly: boolean; available?: boolean }>>;
export function definitionsFor(input?: { admin?: boolean }): { key: string; title: string; short: string; summary: string; available: boolean }[];
export function namedDefinition(text: string | null | undefined): string | null;
export function proposeDefinition(input?: { text?: string | null; hasFile?: boolean; admin?: boolean }): { key: string | null; reason: string | null };
export function isDefinitionOffered(key: string | null | undefined, input?: { admin?: boolean }): boolean;
export interface ThreadFile { id: string; name?: string; size?: number; url?: string }
export function requestFrom(messages: readonly { text?: string | null; isBot?: boolean; files?: readonly ThreadFile[] }[] | null | undefined): { text: string; files: ThreadFile[] };
export function isDefinitionAvailable(key: string | null | undefined): boolean;
export function setupRequestFrom(messages: readonly { ts?: string; user?: string | null; text?: string; isBot?: boolean; files?: any[] }[] | null | undefined, input?: { user?: string | null | readonly (string | null)[]; after?: string }): { text: string; files: any[]; firstTs: string | null; count: number };
