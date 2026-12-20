type Finding = { id: string; title: string; kind?: string; status: string | null; disposition?: string | null };
type Deps = { configured?: () => boolean; store?: () => Promise<any> };
export function projectFindingsOrUndefined(projectId: string, deps?: Deps): Promise<Finding[] | undefined>;
export function checkProposal(input: Record<string, any>): { proposal: { title: string; foundIn: string; kind: string; whatHappened: string; caughtIn: string }; refused?: undefined } | { refused: string; proposal?: undefined };
export function proposeProjectFinding(input: { projectId: string; principal: string | null | undefined; input: Record<string, any> }, deps?: Deps): Promise<{ recorded: { id: string }; refused?: undefined } | { refused: string; recorded?: undefined }>;
