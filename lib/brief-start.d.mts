export const BRIEF_WORKFLOWS: readonly string[];
export const BRIEF_PATH: string;
export const BRIEF_LIMIT: number;
export function startsFromBrief(definition: string | null | undefined): boolean;
export function briefTitle(text: string | null | undefined): string;
export function projectIdFrom(title: string | null | undefined): string;
export function briefProjectYaml(input: { projectId: string; title: string; definition: string; brief: { sha256: string; receivedAt: string; receivedFrom: string; source: string } }): string;
export function startFromBrief(input: { home: any; definition: string; text: string; source?: string; by: string; now?: () => Date; random?: () => number }): Promise<{ projectId: string; title: string; repo: string; url: string; briefPath: string; sha256: string; definition: string }>;
