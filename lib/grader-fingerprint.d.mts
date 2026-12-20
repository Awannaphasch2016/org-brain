export type GraderKind = "loop" | "fixed" | "unbound";
export type GraderSource = { kind: GraderKind; agent: string | null; files: readonly string[]; companyKnowledge?: string; modelEnv?: readonly string[] };
export type GraderModel = { id: string; reasoning: string | null };
export type GraderText = { source: string; text: string };
export const GRADER_SOURCES: Readonly<Record<string, GraderSource>>;
export function companyKnowledgeSource(phase: string): string;
export function graderSourcePaths(name: string): string[];
export function stepGraderNames(agent: string, variant: { loop?: { grader?: string | null } | null } | null): string[];
export function graderModel(
  name: string,
  options: {
    variant?: { model?: { id?: string | null; reasoning?: string | null } | null; subagentModels?: Record<string, { id?: string | null; reasoning?: string | null }> } | null;
    env?: Record<string, string | undefined>;
    defaultModel: { id: string; reasoning?: string | null };
  },
): GraderModel;
export function graderFingerprint(input: { grader: string; texts: readonly GraderText[]; model: { id: string; reasoning?: string | null } }): string;
export function shortFingerprint(fingerprint: string): string;
export function readGraderTexts(name: string, io: { readFile: (path: string) => string; companyKnowledge: (phase: string) => Promise<string> }): Promise<GraderText[]>;
