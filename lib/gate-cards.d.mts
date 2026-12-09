export declare const CARD_EVENT: "karant_gate_card";
export type CardTarget = { projectId: string; stage: string; pr: number; headSha: string; repo?: string | null };
export type CardMetadata = { event_type: "karant_gate_card"; event_payload: { project_id: string; stage: string; pr: number; head_sha: string; repo: string } };
export declare function cardMetadata(target: Partial<CardTarget> | null | undefined): CardMetadata | null;
export declare function metadataFor(payload: { metadata?: CardMetadata | null; blocks?: readonly Record<string, any>[] | null; text?: string } | null | undefined): CardMetadata | null;
export declare function cardIdentity(message: { metadata?: { event_type?: string; event_payload?: Record<string, any> } | null } | null | undefined): CardTarget | null;
export type GateCardRow = { id: string; project_key: string; stage: string; pr: number; head_sha: string; repo: string; channel_id: string; thread_ts: string; message_ts: string; state: "open" | "decided" | "replaced"; decision: string; metadata_kept: boolean };
export interface CardRegistry {
  available(): boolean;
  record(input: { target: CardTarget | null; channelId: string | null | undefined; threadTs: string | null | undefined; messageTs: string | null | undefined; metadataKept?: boolean }): Promise<GateCardRow | null | undefined>;
  byMessage(input: { channelId: string | null | undefined; messageTs: string | null | undefined }): Promise<GateCardRow | null | undefined>;
  open(input: { channelId: string | null | undefined; threadTs: string | null | undefined }): Promise<GateCardRow | null | undefined>;
  decide(input: { channelId: string | null | undefined; messageTs: string | null | undefined; decision: string }): Promise<GateCardRow | null | undefined>;
}
export declare function cardRegistry(options?: { store?: any; enabled?: boolean; log?: (line: string) => void }): CardRegistry;
export declare function rowTarget(row: GateCardRow | null | undefined): CardTarget | null;
export declare const NO_CARD_RECORD: string;
export declare const CARD_CLOSED: string;
