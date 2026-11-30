export function usesArchitectureStructure2(architecture: string): boolean;
export function validateArchitecture(input: { architecture?: string; srs?: string; structure?: 1 | 2 }): {
  ok: boolean;
  errors: string[];
  warnings: string[];
  report: string;
  srsSha256: string;
  components: string[];
  requirements: string[];
  covered: string[];
  decisions: string[];
  proofsPending: string[];
  structure: 1 | 2;
  ciConfig: { runtime: string; version: string; install: string; test: string } | null;
};
