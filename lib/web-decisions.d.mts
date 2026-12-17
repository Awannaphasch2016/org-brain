export const DECISION_ACTIONS: readonly string[];
export function bangkokDay(at: string | number | Date): string;
export type DecisionRow = {
  id: string;
  at: string;
  day: string;
  text: string;
  type: "authority" | "acceptance" | "recovery" | "people" | "product";
  scope: { kind: "project" | "new-projects" | "organization"; projectKey: string | null; name: string | null };
  by: { kind: "you" | "delegate-agent" | "claude-code" | "person"; name: string | null };
  effect: { used: number; approved: number; sentBack: number; rejected: number; answered: number; lastUsedAt: string | null } | null;
  mark: "holds" | "did-not-take" | "no-longer-holds";
  withoutYou: boolean;
};
export function decisionFeed(input: {
  rows?: readonly any[];
  youId?: string | null;
  names?: Map<string, string | null>;
  agents?: Map<string, string | null>;
  projects?: Map<string, string>;
  grants?: readonly any[];
  uses?: readonly any[];
  later?: readonly any[];
  now?: Date;
}): DecisionRow[];
