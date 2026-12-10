export const WEB_CHANNEL_PREFIX: string;
export const WEB_BOT_ID: string;
export function webChannelOf(projectKey: string): string;
export function isWebChannel(channelId: unknown): boolean;
export function projectOfWebChannel(channelId: unknown): string | null;
export function slackShaped(row: Record<string, any>): Record<string, any>;
export function webThreadApi(store: any, options?: { now?: () => number }): (method: string, body?: Record<string, any>) => Promise<any>;
