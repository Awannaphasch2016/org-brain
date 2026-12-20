export declare const DEFAULT_MODEL: { id: string; reasoning: string | null };
export declare const UNITS: Readonly<Record<string, any>>;
export declare function modelEnvOf(source: string): string[];
export declare function buildCatalog(root: string): { version: number; generatedFrom: string[]; agents: any[] };
export declare function renderCatalogModule(catalog: any): string;
export declare function srsPairTexts(root: string): { writer: string; verifier: string; rubric: string };
export declare function renderSrsPairModule(texts: any): string;
