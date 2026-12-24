import type { LoopOutcome } from "./grade-refine-loop.mjs";
import type { ExecutionSettings, HarnessVariant, Mechanism, ModelSettings } from "./harness.mjs";

export type FailureCode = "mechanism-unavailable" | "start-failed" | "stalled" | "grader-failed" | "round-unjudged" | "report-invalid" | "timeout";
export type StepRunFailure = { code: FailureCode; round: number | null; detail: string };

export type StepRunRequest = {
  projectId: string;
  workflow: string | null;
  organization: string | null;
  step: string;
  kind: "first" | "revision";
  revisionReason: string | null;
  execution: ExecutionSettings;
  team: {
    core: string;
    instructions: string[];
    skills: string[];
    subagents: string[];
    grader: string;
    model: ModelSettings | null;
    subagentModels: Record<string, ModelSettings>;
  };
  loop: { graders: number; threshold: number; maxRounds: number };
  artifact: { files: string[]; folders: string[]; document: string | null };
  inputs: { path: string; ref: string | null }[];
  branch: { base: string | null; run: string | null };
  harnessFingerprint: string | null;
};

export type StepRun = { mechanism: Mechanism; outcome: LoopOutcome | null; failures: StepRunFailure[] };
export type Executor = (request: StepRunRequest) => Promise<LoopOutcome>;

export type StepRunRecord = {
  event: "karant.step-run";
  project: string;
  workflow: string | null;
  organization: string | null;
  step: string;
  kind: "first" | "revision";
  mechanism: Mechanism;
  harnessFingerprint: string | null;
  branch: string | null;
  base: string | null;
  inputs: { path: string; ref: string | null }[];
  status: "passed" | "below-threshold" | "failed";
  rounds: { round: number; snapshot: string | null; judged: boolean; total: number | null; passed: boolean }[];
  keptRound: number | null;
  stop: string | null;
  failures: StepRunFailure[];
  startedAt: string | null;
  endedAt: string | null;
  durationMs: number | null;
  usage: { inputTokens: number; outputTokens: number; costUsd: number | null } | null;
};

export const FAILURE_CODES: readonly FailureCode[];
export function mechanismUnavailable(variant: Pick<HarnessVariant, "execution"> | null | undefined, options: { step: string; built: readonly string[] }): string | null;
export function stepRunRequest(input: {
  projectId: string;
  workflow?: string | null;
  organization?: string | null;
  step: string;
  revisionReason?: string | null;
  variant: HarnessVariant;
  artifact: { files: readonly string[]; folders: readonly string[]; document: string | null };
  inputs?: readonly string[];
  ref?: string | null;
  branch: { base: string; run: string };
}): StepRunRequest;
export function loopFailures(outcome: LoopOutcome | null | undefined): StepRunFailure[];
export function runStep(input: { request: StepRunRequest; executors: Partial<Record<Mechanism, Executor>> }): Promise<StepRun>;
export function stepRunRecord(input: { request: StepRunRequest; ran: StepRun; startedAt?: string | null; usage?: StepRunRecord["usage"] }): StepRunRecord;
export function endRecord(record: StepRunRecord, endedAt: string): StepRunRecord;
