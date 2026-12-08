export function assessBriefStep(
  project: unknown,
  files: Record<string, string> | null | undefined,
  input: { projectId: string; step: string },
): { ok: true; path: string; sha256: string; workflow: string } | { ok: false; reason: string };
