export const UNIT_SPIKE_AGENT: string;
export function unitSpikeTopic(text: string | null | undefined): string | null;
export function unitSpikeTaskMessage(topic: string): string;
export function startUnitSpike(input: {
  text: string;
  actor: Record<string, any> | null;
  threadTs: string;
  startAgent: (input: any) => Promise<any>;
  readReply: (input: any) => Promise<any>;
}): Promise<{ invoked: any; topic: string; binding: string; reply: any; question: any; cards: any; ended: boolean; nextIndex: number | null } | null>;
