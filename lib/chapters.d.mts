export declare const CHAPTER_PATH: string;
export declare const CHAPTER_PUBLIC_PATH: string;
export declare const CHAPTERS: Readonly<Record<string, { color: string; opening: string }>>;
export declare function chapterNumber(phaseId: string, workflow?: string | null): string | null;
export declare function chapterTitle(phaseId: string): string | null;
export declare function chapterWords(phaseId: string, workflow?: string | null): string | null;
export declare function chapterMessage(phaseId: string, options?: { workflow?: string | null; baseUrl?: string }): { text: string; blocks: Record<string, unknown>[] } | null;
export declare function chapterCount(phaseId: string, workflow?: string | null): string | null;
export declare function chapterOpening(phaseId: string, workflow?: string | null): string | null;
