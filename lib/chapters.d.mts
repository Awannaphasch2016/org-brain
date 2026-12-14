export declare const CHAPTER_PATH: string;
export declare const CHAPTER_PUBLIC_PATH: string;
export declare const CHAPTERS: Readonly<Record<string, { color: string; opening: string }>>;
export declare function chapterNumber(phaseId: string): string | null;
export declare function chapterTitle(phaseId: string): string | null;
export declare function chapterWords(phaseId: string): string | null;
export declare function chapterMessage(phaseId: string, options: { baseUrl: string }): { text: string; blocks: Record<string, unknown>[] } | null;
