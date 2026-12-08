import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { assessBriefStep } from "../../../../lib/brief-project.mjs";
import { restoreInputs } from "../../../../lib/graded-step.mjs";
import { loadProjectFiles, writeLoadedFiles } from "../../../../lib/project-files.mjs";
import { githubClientFromContext } from "../../../../lib/github-token.js";
import { workersOf } from "../../../../lib/actors.js";

type Sandbox = {
  run: (input: { command: string; workingDirectory?: string }) => PromiseLike<{ exitCode: number; stdout: string; stderr: string }>;
  readTextFile: (input: { path: string }) => PromiseLike<string | null>;
  writeTextFile: (input: { path: string; content: string }) => PromiseLike<unknown>;
};
type Context = Parameters<typeof workersOf>[0] & Parameters<typeof githubClientFromContext>[0] & { getSandbox: () => Promise<Sandbox> };

// Plan #347: a UI/UX project starts from its brief, not a TOR. Its SRS, the
// web design specification, is written from the brief, read only when its
// text matches the fingerprint recorded when it was given. The person must
// be one of the project's workers (CD-045).
export async function loadBriefWorkspace(ctx: Context, projectId: string) {
  const client = await githubClientFromContext(ctx, projectId);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const loaded = await loadProjectFiles(client, {
    projectId,
    ref: String(repository.default_branch),
    userId: slackUserIdFromAuth(ctx.session.auth.current),
    allowedUserIds: await workersOf(ctx, projectId),
  });
  if (loaded.denied || loaded.stop) return { stop: true as const, denied: loaded.denied, reason: String(loaded.reason ?? "the project could not be loaded") };
  const brief = assessBriefStep(loaded.project, loaded.files, { projectId, step: "srs" });
  if (!brief.ok) return { stop: true as const, denied: false, reason: brief.reason };
  const sandbox = await ctx.getSandbox();
  const conflict: string[] = await writeLoadedFiles(sandbox, loaded.files ?? {});
  // The brief is the graders' yardstick, so the workspace always holds it as given.
  const restored = await restoreInputs(client, sandbox, { projectId, step: "srs", ref: String(loaded.sha) });
  return {
    stop: false as const,
    ref: String(loaded.sha),
    conflict: conflict.filter((path) => !restored.includes(path)),
    workflow: brief.workflow,
    brief: { path: brief.path, sha256: brief.sha256 },
  };
}
