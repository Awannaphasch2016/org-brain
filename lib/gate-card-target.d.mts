export function gateCardTarget(card: { blocks?: readonly Record<string, any>[] } | null | undefined): { stage: string; pr: number; headSha: string; projectId: string; repo: string | null } | null;
