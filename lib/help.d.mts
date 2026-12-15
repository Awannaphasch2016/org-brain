export function isHelpRequest(text: string | null | undefined, options?: { mentioned?: boolean }): boolean;
export function isProjectRequest(text: string | null | undefined, options?: { hasFile?: boolean; named?: boolean }): boolean;
export const STEP_HELP: Readonly<Record<string, string>>;
export function topLevelHelp(input: { organization: string; role?: string | null; admin?: boolean; canStart?: boolean; workflows?: readonly { title: string; summary: string }[] }): string;
export function setupHelp(input: { step: string; status?: string; starter?: string | null; asker?: string | null }): string;
export function projectHelp(input: { projectId: string; workflow?: string | null; steps?: readonly string[]; stage?: string | null; state?: "decision" | "running" | "stalled" | "idle" | "designing" | "design-stopped"; approvers?: readonly string[]; rulesOff?: boolean; asker?: string | null }): string;
export function helpFacts(input: { help: string; asker?: string | null; members?: readonly { slackId: string; role?: string | null; admin?: boolean }[] }): string[];
