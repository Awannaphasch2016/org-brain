export function sseEvent(input: { id?: string | null; event?: string | null; data: unknown }): string;
export function projectEvents(input: { store: any; projectKey: string; after?: number; view: () => Promise<any>; visible?: (row: any) => boolean; duration?: number; every?: number; heartbeat?: number; now?: () => number; sleep?: (ms: number) => Promise<unknown> }): AsyncGenerator<string>;
