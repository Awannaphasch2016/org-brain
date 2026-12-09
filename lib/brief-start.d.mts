export const BRIEF_WORKFLOWS: readonly string[];
export const BRIEF_PATH: string;
export function startsFromBrief(definition: string | null | undefined): boolean;
export function briefTitle(text: string | null | undefined): string;
export function briefHeading(text: string | null | undefined): string;
export function clipTitle(title: string | null | undefined, max?: number): string;
export function projectIdFrom(title: string | null | undefined): string;
export function briefProjectYaml(input: { projectId: string; title: string; definition: string; brief: { sha256: string; receivedAt: string; receivedFrom: string; source: string } }): string;
