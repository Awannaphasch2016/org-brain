import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { restoreInputs } from "../../../../lib/graded-step.mjs";
import { loadApprovedDocument, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { definitionOf } from "../../../../lib/workflows.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { workersOf } from "../../../../lib/actors.js";

type Sandbox = {
  run: (input: { command: string; workingDirectory?: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  writeTextFile: (input: { path: string; content: string }) => PromiseLike<unknown>;
};
type Context = Parameters<typeof workersOf>[0] & Parameters<typeof githubClientFromContext>[0] & { getSandbox: () => Promise<Sandbox> };

// The UI/UX design starts from the approved web design specification (the
// project's SRS, approved at the SRS gate). The person must be one of the
// project's workers, the project must follow the UI/UX workflow in which this
// agent builds the screens, and the specification must match its approval.
export async function loadUiuxWorkspace(ctx: Context, projectId: string) {
  const client = await githubClientFromContext(ctx, projectId);
  const loaded = await loadApprovedDocument(client, {
    projectId,
    block: "srs",
    userId: slackUserIdFromAuth(ctx.session.auth.current),
    allowedUserIds: await workersOf(ctx, projectId),
  });
  if (loaded.denied || loaded.stop) return { stop: true as const, reason: String(loaded.reason ?? "the approved specification could not be loaded") };
  const definition = definitionOf(loaded.project);
  if (!definition?.phases.some((step) => step?.id === "uiux" && step.agent === "uiux")) {
    return { stop: true as const, reason: "this project's workflow has no UI/UX step that this agent builds" };
  }
  const sandbox = await ctx.getSandbox();
  const conflict: string[] = await writeLoadedFiles(sandbox, loaded.files ?? {});
  // The approved specification and brief are the graders' yardstick, so the
  // workspace always holds their approved text.
  const restored = await restoreInputs(client, sandbox, { projectId, step: "uiux", ref: String(loaded.sha) });
  return {
    stop: false as const,
    client,
    sandbox,
    // The project's own workflow, for the step's harness and its records.
    workflow: definition.key,
    ref: String(loaded.sha),
    conflict: conflict.filter((path) => !restored.includes(path)),
    srs: { path: String(loaded.documentPath), sha256: String(loaded.sha256), mergeCommit: String(loaded.mergeCommit) },
    brief: `projects/${projectId}/docs/brief.md` in (loaded.files ?? {}) ? `projects/${projectId}/docs/brief.md` : null,
  };
}
