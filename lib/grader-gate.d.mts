export type GraderVersion = { name: string; fingerprint: string };
export class GraderNotCalibrated extends Error {
  readonly agent: string | null;
  readonly graders: GraderVersion[];
  constructor(message: string, details?: { agent?: string | null; graders?: GraderVersion[] });
}
export function notCalibratedText(input: { agent?: string | null; graders: GraderVersion[] }): string;
export function requireCalibratedGraders(store: { graderCalibration?: (key: { grader: string; fingerprint: string }) => Promise<unknown>; graderEverCalibrated?: (key: { grader: string }) => Promise<boolean> } | null, graders: GraderVersion[], options?: { agent?: string | null; log?: { warn(message: string): void } }): Promise<unknown[]>;
