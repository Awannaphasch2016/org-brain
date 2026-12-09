export interface ThreadMessage { [key: string]: unknown; ts: string; threadTs: string | null; text: string; user?: string; botId?: string; bot_id?: string; blocks: readonly Record<string, any>[]; metadata: Record<string, any> | null; raw: Record<string, any> }
export type SlackRequest = (method: string, body: Record<string, unknown>) => Promise<any> | any;
export interface ThreadRead { messages: ThreadMessage[]; total: number; limit: number; complete: boolean }
export declare function threadMessage(raw: Record<string, any>, threadTs?: string | null): ThreadMessage;
export declare function readWholeThread(input: { request: SlackRequest; channelId: string; threadTs: string }): Promise<Record<string, any>[]>;
export declare function withinLimit<T>(messages: readonly T[], limit?: number): { messages: T[]; total: number; limit: number; complete: boolean; left: number };
export declare function overLimitNotice(input: { total: number; limit: number; workflow?: string | null; left: number }): { text: string; blocks: Record<string, unknown>[] };
export declare function readThread(input: { request: SlackRequest; channelId: string; threadTs: string; limit?: number; workflow?: string | null; post?: ((payload: { text: string; blocks: Record<string, unknown>[] }) => unknown) | null; log?: (line: string) => void }): Promise<ThreadRead>;
export declare function limitThread(input: { all: readonly Record<string, any>[]; threadTs: string; limit?: number; workflow?: string | null; post?: ((payload: { text: string; blocks: Record<string, unknown>[] }) => unknown) | null; log?: (line: string) => void }): Promise<ThreadRead>;
