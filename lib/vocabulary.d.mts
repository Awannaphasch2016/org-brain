export declare const UNKNOWN: "unknown";
export type VocabularySet = { readonly description: string; readonly values: readonly string[] };
export declare const VOCABULARY: Readonly<Record<string, VocabularySet>>;
export declare function valuesOf(name: string): readonly string[];
export declare function parseWord(name: string, value: unknown): string;
export declare function isWord(name: string, value: unknown): boolean;
export declare function vocabularyTypeScript(): string;
