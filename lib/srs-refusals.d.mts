export type SrsRefusals = Readonly<{ inputCheck: boolean; consistencyPass: boolean }>;
export const SRS_REFUSALS_OFF: SrsRefusals;
export const SRS_REFUSALS: SrsRefusals;
export function srsRefusals(raw?: Partial<Record<keyof SrsRefusals, boolean>>): SrsRefusals;
export function missingSrsInputs(found?: { tor?: string | null; plan?: string | null; analysis?: string | null; register?: string | null; torCommit?: string | null; torSha256?: string | null; planSha256?: string | null }): string[];
export function missingCaseInputs(input: string): string[];
export function inputRefusalText(missing: readonly string[]): string;
export function consistencyFindings(document: string, options?: { traceability?: string | null }): string[];
