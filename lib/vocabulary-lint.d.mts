export type AvoidTerm = { term: string; rule: "everywhere" | "alone" | "contextual"; entries: string[] };
export type Matcher = { term: string; rule: string; test(text: string): string | null };
export type Finding = { path: string; line: number; kind: "banned" | "status"; term: string; text: string };
export declare function avoidTerms(glossary: string): AvoidTerm[];
/** The error to stop on when the glossary gives no avoided word at all, or null. */
export declare function noAvoidTerms(glossary: string): string | null;
export declare function compoundFollowers(glossary: string, terms: AvoidTerm[]): Map<string, Set<string>>;
export declare function bannedMatchers(glossary: string): Matcher[];
export declare function markdownProse(source: string): { line: number; text: string }[];
export declare function scriptProse(source: string): { line: number; text: string; kind: string }[];
export declare const DECLARED_WORDS: Set<string>;
export declare function undeclaredStatusWords(line: string, declared?: Set<string>): { field: string; word: string }[];
export declare function linted(path: string): boolean;
export declare function lintFile(path: string, source: string, matchers: Matcher[]): Finding[];
export declare function addedLines(diff: string): Map<string, Set<number>>;
