import type { GithubClient } from "./github.mjs";

export function classifyRef(ref: string): {
  ok: boolean;
  reason?: string;
  kind?: "pull" | "commit" | "branch";
  pullNumber?: number;
  sha?: string;
  branch?: string;
};

export interface ProjectLoad {
  denied: boolean;
  fetch: boolean;
  stop: boolean;
  reason?: string;
  sha?: string;
  project?: Record<string, any>;
  projectYaml?: string;
  files?: Record<string, string>;
  documentPath?: string;
  documentText?: string;
  sha256?: string;
  mergeCommit?: string;
  torPath?: string;
  torText?: string;
  torSha256?: string;
  torMergeCommit?: string;
  srsPath?: string;
  srsText?: string;
  srsSha256?: string;
  srsMergeCommit?: string;
  traceabilityPath?: string;
  traceabilityText?: string;
}

export function loadProjectFiles(
  client: GithubClient,
  input: {
    projectId: string;
    ref: string;
    userId: string | null;
    allowedUserIds: readonly string[];
  },
): Promise<ProjectLoad>;

export function loadApprovedDocument(
  client: GithubClient,
  input: {
    projectId: string;
    block: string | ((project: any) => string);
    userId: string | null;
    allowedUserIds: readonly string[];
    headRef?: string;
  },
): Promise<ProjectLoad>;

export function loadApprovedPlan(
  client: GithubClient,
  input: {
    projectId: string;
    userId: string | null;
    allowedUserIds: readonly string[];
    headRef?: string;
    ref?: string;
  },
): Promise<ProjectLoad & { paused?: boolean }>;

export function loadApprovedTor(
  client: GithubClient,
  input: {
    projectId: string;
    userId: string | null;
    allowedUserIds: readonly string[];
    headRef?: string;
  },
): Promise<ProjectLoad>;

export function loadApprovedSrs(
  client: GithubClient,
  input: {
    projectId: string;
    userId: string | null;
    allowedUserIds: readonly string[];
    headRef?: string;
  },
): Promise<ProjectLoad>;

export function loadApprovedArchitecture(
  client: GithubClient,
  input: {
    projectId: string;
    userId: string | null;
    allowedUserIds: readonly string[];
    headRef?: string;
  },
): Promise<ProjectLoad>;

export function writeLoadedFiles(
  sandbox: { readTextFile(input: { path: string }): PromiseLike<string | null>; writeTextFile(input: { path: string; content: string }): PromiseLike<unknown> },
  files: Record<string, string>,
): Promise<string[]>;

export function loadChangeControlSources(
  client: GithubClient,
  input: {
    projectId: string;
    userId: string | null;
    allowedUserIds: readonly string[];
    headRef?: string;
  },
): Promise<ProjectLoad>;

export function mergeMatchesBaseline(
  block: string,
  atMerge: { text?: string; sha256?: string },
  sha256: string,
  project: Record<string, any> | null | undefined,
): boolean;
