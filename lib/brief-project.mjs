// A step that starts from the project's brief (lib/workflows.mjs briefFirst:
// the UI/UX workflow's SRS, the web design specification). The brief is the
// person's starting input and is kept exactly as it was given (plan #347):
// the project file records its fingerprint, and the step reads it only when
// the text still matches.
import { createHash } from "node:crypto";
import { BRIEF_PATH } from "./brief-start.mjs";
import { definitionOf } from "./workflows.mjs";

const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

// project: project.yaml, parsed. files: the project's files by repository
// path (lib/project-files.mjs). step: the step that wants to start.
// -> { ok: true, path, sha256, workflow } or { ok: false, reason }
export function assessBriefStep(project, files, { projectId, step }) {
  if (!PROJECT_ID.test(String(projectId ?? ""))) return { ok: false, reason: "invalid-project-id" };
  if (project?.startsFrom !== "brief" || !project?.brief || typeof project.brief !== "object") return { ok: false, reason: "not-a-brief-project" };
  const definition = definitionOf(project);
  if (!definition?.briefFirst || definition.phases[0]?.id !== step) return { ok: false, reason: "step-does-not-start-from-the-brief" };
  const relative = String(project.brief.path ?? BRIEF_PATH);
  if (relative.includes("..") || relative.startsWith("/")) return { ok: false, reason: "brief-path-refused" };
  const path = `projects/${projectId}/${relative}`;
  const text = files?.[path];
  if (typeof text !== "string") return { ok: false, reason: "brief-missing" };
  const sha256 = createHash("sha256").update(text, "utf8").digest("hex");
  if (typeof project.brief.sha256 !== "string" || sha256 !== project.brief.sha256) return { ok: false, reason: "brief-hash-mismatch" };
  return { ok: true, path, sha256, workflow: definition.key };
}
