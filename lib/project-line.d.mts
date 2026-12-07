export interface LineCard { text: string; blocks: Record<string, unknown>[] }
export interface LineState { agent?: string | null; stage?: string | null; state: string; waitingFor?: readonly (string | null | undefined)[] }
export const NO_STATE: string;
export function projectNamedLine(input: { starter: string; projectId: string; workflow: string; now?: string | null; next?: string | null }): LineCard;
export function projectLineOf(message: Record<string, any> | null | undefined): { projectId: string; workflow: string; starter: string; state: string } | null;
export function lineWords(state?: LineState): { now: string; next: string } | null;
export function movedProjectLine(message: Record<string, any> | null | undefined, state: LineState): LineCard | null;
