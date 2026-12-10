export const SIGN_IN_PATH: string;
export function signInLinkText(input: { url: string; organization?: string | null; days: number }): string;
export function sendSignInLinks(input: { store: any; orgId: string; tenant: string; baseUrl: string | null | undefined; post: (slackUserId: string, payload: { text: string }) => Promise<unknown>; invitedBy?: string | null; only?: string[] | null; now?: Date; days?: number }): Promise<{ sent: string[]; skipped: { slackId: string; why: string }[] }>;
