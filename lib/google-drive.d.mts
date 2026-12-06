export const LIMITS: Readonly<{ folders: number; files: number; characters: number }>;
export function serviceAccountFrom(env: Record<string, string | undefined>, credentialRef: string): { clientEmail: string; privateKey: string };
export function readOnlyDrive(account: { clientEmail: string; privateKey: string }, options?: { fetchImpl?: typeof fetch; now?: () => number }): { tree(rootId: string): Promise<{ documents: any[]; truncated: boolean }>; matching(text: string): Promise<string[]>; text(document: any): Promise<{ text?: string; as?: string; unsupported?: string }> };
export function refusalReason(response: { json(): Promise<any> }): Promise<string>;
