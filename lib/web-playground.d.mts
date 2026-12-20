type Answer = { status: number; body: any };
export declare function getPlaygroundCatalog(store: any, person: any): Promise<Answer>;
export declare function getPlaygroundRuns(store: any, person: any, options?: { ids?: string | null }): Promise<Answer>;
export declare function postPlaygroundRun(store: any, person: any, options: { body: unknown; start: (run: { input: string; settings: any; runId: string }) => void; newId?: () => string }): Promise<Answer>;
