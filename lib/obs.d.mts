export const PAYLOAD_MAX: number;
export function redactSecrets(text: string): string;
export function clip(value: unknown, max?: number): string;
export function errorFields(error: unknown): { errorType: string; errorMessage: string };
export function runEvent(fields?: Record<string, unknown>): Record<string, unknown> & { event: "karant.run-event"; kind: string; name: string; payload: string; attrs: Record<string, unknown> };
export function defaultEventSink(options?: { env?: Record<string, string | undefined>; store?: { recordRunEvent(record: Record<string, unknown>): Promise<void> } | null }): (record: Record<string, unknown>) => Promise<void>;
export function setEventSink(next: ((record: Record<string, unknown>) => Promise<void> | void) | null): void;
export function emit(fields: Record<string, unknown>): Promise<void>;
export function emitSoon(fields: Record<string, unknown>): void;
