export type SignalFactors = { transition?: number; impact?: number; urgency?: number; relevance?: number; novelty?: number };
export declare const WEIGHTS: Readonly<Record<string, number>>;
export declare const KIND_FACTORS: Readonly<Record<string, SignalFactors>>;
export declare const TIERS: Readonly<Record<number, { name: string; look: string; notifies: string }>>;
export declare function signalScore(factors: SignalFactors): number;
export declare function signalTier(factors: SignalFactors): 1 | 2 | 3 | 4;
export declare function tierOfKind(kind: string, overrides?: SignalFactors): 1 | 2 | 3 | 4;
