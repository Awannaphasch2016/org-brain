export type TraceFields = Record<string, string | number | boolean | null | undefined>;
export declare function traceLine(fields: TraceFields): string;
export declare function holdsSecret(text: string): boolean;
export declare function trace(fields: TraceFields, log?: (line: string) => void): void;
