// What a graded step does with GitHub and its sandbox. Two steps use it: the
// UI/UX workflow's SRS (the web design specification) and its UI/UX design
// (the screens designed from it). lib/grade-refine-loop.mjs runs the loop.
//
// Each round's version is a commit on the step run's branch, so the pull
// request keeps every version the graders scored. A kept earlier version is
// committed again on top: history is never rewritten (CD-029: a revision
// adds commits to the step's open pull request).
import { createHash } from "node:crypto";
import { appendCommitOnBranch, assertInsideProject, openStepRunPullRequest, readRepoTextFile, stepRunBranch } from "./github.mjs";
import { renderGateCard } from "./slack-gate.mjs";

// prefix: the step run's branches (lib/documents.mjs sourcePrefixes).
// files: the step's documents. folders: what it builds, every file in them.
// document: what the person reviews at the gate. report: the loop's report.
// inputs: the approved documents the step works from; the graders judge
// against them, so the run puts back their approved text before each round.
export const GRADED_STEPS = Object.freeze({
  srs: Object.freeze({ stage: "srs", prefix: "spec/{id}/srs/", files: Object.freeze(["docs/srs.md"]), folders: Object.freeze([]), document: "docs/srs.md", report: "docs/srs-grading.md", title: "Web design specification", inputs: Object.freeze(["docs/brief.md"]) }),
  // Owner, 2026-12-09 (UI/UX v2): the screens are HTML documents in design/,
  // imported into Figma unchanged (lib/uiux-step.mjs).
  uiux: Object.freeze({ stage: "uiux", prefix: "uiux/{id}/", files: Object.freeze(["docs/uiux-design.md"]), folders: Object.freeze(["design"]), document: "docs/uiux-design.md", report: "docs/uiux-grading.md", title: "UI/UX design", inputs: Object.freeze(["docs/brief.md", "docs/srs.md"]) }),
});

// The files of a built folder that are committed: text a browser or Node
// reads. Dependencies, build output and test artefacts never are.
const TEXT = /\.(html?|css|m?js|cjs|jsx|tsx?|json|md|svg|txt|webmanifest|ya?ml)$/i;
const SKIP = /(^|\/)(node_modules|\.git|dist|build|coverage|\.cache|test-results|playwright-report|screenshots)(\/|$)/;
export const BUILD_LIMITS = Object.freeze({ files: 200, bytes: 1_500_000 });

const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;

export function gradedStep(step) {
  const config = GRADED_STEPS[step];
  if (!config) throw new Error(`not a graded step: ${step}`);
  return config;
}

export function branchPrefixFor(step, projectId) {
  if (!PROJECT_ID.test(String(projectId))) throw new Error(`invalid project id: ${projectId}`);
  return gradedStep(step).prefix.replace("{id}", projectId);
}

// Whether a path is one of the step's files, relative to the repository.
export function isStepPath(step, projectId, path) {
  const config = gradedStep(step);
  const root = `projects/${projectId}/`;
  const value = String(path ?? "");
  if (!value.startsWith(root)) return false;
  const inside = value.slice(root.length);
  if (config.files.includes(inside) || inside === config.report) return true;
  return config.folders.some((folder) => inside.startsWith(`${folder}/`)) && !SKIP.test(inside) && TEXT.test(inside);
}

function inFolders(step, projectId, path) {
  return gradedStep(step).folders.some((folder) => String(path).startsWith(`projects/${projectId}/${folder}/`));
}

// The run's branch: the step's open pull request's branch when there is one
// (a revision), else a new stamped branch.
export async function gradedStepRun(client, { projectId, step, stamp }) {
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const run = await stepRunBranch(client, { branchPrefix: branchPrefixFor(step, projectId), stamp });
  return { baseBranch: String(repository.default_branch), branch: run.branch, pullNumber: run.pull?.number ?? null };
}

// The step's files as they are in the sandbox. skipped: files in its folders
// that are not committed (not text).
export async function readStepFiles(sandbox, { projectId, step }) {
  const config = gradedStep(step);
  branchPrefixFor(step, projectId);
  const root = `projects/${projectId}`;
  const paths = config.files.map((file) => `${root}/${file}`);
  const skipped = [];
  for (const folder of config.folders) {
    const listed = await sandbox.run({ command: `find ${root}/${folder} -type f 2>/dev/null | sort` });
    for (const line of String(listed?.stdout ?? "").split("\n")) {
      const path = line.trim().replace(/^\.\//, "").replace(/^\/workspace\//, "");
      if (!path || SKIP.test(path.slice(root.length + 1))) continue;
      if (!TEXT.test(path)) skipped.push(path);
      else paths.push(path);
    }
  }
  const files = [];
  let bytes = 0;
  for (const path of paths) {
    let content = null;
    try {
      content = await sandbox.readTextFile({ path });
    } catch {
      content = null;
    }
    if (typeof content !== "string") continue;
    bytes += content.length;
    files.push({ path: assertInsideProject(projectId, path), content });
  }
  if (files.length > BUILD_LIMITS.files || bytes > BUILD_LIMITS.bytes) {
    throw new Error(`the ${config.title} is too large to commit: ${files.length} files and ${bytes} bytes (at most ${BUILD_LIMITS.files} files and ${BUILD_LIMITS.bytes} bytes)`);
  }
  return { files, skipped };
}

// The step's files at a commit: the open pull request's head for a revision,
// or a kept round's version.
export async function readStepFilesAt(client, { projectId, step, ref }) {
  const tree = await client.request("GET", `/repos/${client.owner}/${client.repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`, { allowNotFound: true });
  const paths = (Array.isArray(tree?.tree) ? tree.tree : [])
    .filter((entry) => entry?.type === "blob" && isStepPath(step, projectId, entry.path) && entry.path !== `projects/${projectId}/${gradedStep(step).report}`)
    .map((entry) => entry.path)
    .sort();
  const files = [];
  for (const path of paths) {
    const content = await readRepoTextFile(client, path, ref);
    if (typeof content === "string") files.push({ path: assertInsideProject(projectId, path), content });
  }
  return files;
}

// Puts files into the sandbox, removing the step's built files that are not
// among them. Returns the paths removed.
export async function writeStepFiles(sandbox, { projectId, step, files, current = [] }) {
  const keep = new Set(files.map((file) => file.path));
  const removed = current.filter((path) => inFolders(step, projectId, path) && !keep.has(path));
  for (const path of removed) await sandbox.run({ command: `rm -f -- '${assertInsideProject(projectId, path).replace(/'/g, "'\\''")}'` });
  for (const file of files) await sandbox.writeTextFile({ path: file.path, content: file.content });
  return removed;
}

// Puts back the approved text of the step's inputs (the brief, and for the
// UI/UX design the approved specification) where the workspace changed it,
// as it was at ref. Returns the paths put back.
export async function restoreInputs(client, sandbox, { projectId, step, ref }) {
  branchPrefixFor(step, projectId);
  const restored = [];
  for (const input of gradedStep(step).inputs) {
    const path = assertInsideProject(projectId, `projects/${projectId}/${input}`);
    const approved = await readRepoTextFile(client, path, ref);
    if (typeof approved !== "string") continue;
    let current = null;
    try {
      current = await sandbox.readTextFile({ path });
    } catch {
      current = null;
    }
    if (current === approved) continue;
    await sandbox.writeTextFile({ path, content: approved });
    if (typeof current === "string") restored.push(path);
  }
  return restored;
}

// Git's id for a file's content, to leave out of a commit what did not change.
export function gitBlobSha(content) {
  const bytes = Buffer.from(String(content), "utf8");
  return createHash("sha1").update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`, "utf8"), bytes])).digest("hex");
}

async function blobShas(client, ref) {
  const tree = await client.request("GET", `/repos/${client.owner}/${client.repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`, { allowNotFound: true });
  return new Map((Array.isArray(tree?.tree) ? tree.tree : []).filter((entry) => entry?.type === "blob").map((entry) => [entry.path, entry.sha]));
}

// Commits the version a round grades. The step's built files that the
// previous version had and this one does not are deleted; files the branch
// already holds unchanged are left out. Returns the branch's head after it:
// a version with no change makes no commit.
export async function commitStepVersion(client, { projectId, step, baseBranch, branch, files, previous = [], message }) {
  if (!String(branch).startsWith(branchPrefixFor(step, projectId))) throw new Error(`not a ${gradedStep(step).title} branch for ${projectId}: ${branch}`);
  if (files.length === 0) throw new Error(`the ${gradedStep(step).title} has no files to commit`);
  const now = new Set(files.map((file) => file.path));
  let existing = await blobShas(client, branch);
  const onBranch = existing.size > 0;
  if (!onBranch) existing = await blobShas(client, baseBranch);
  const remove = previous.filter((path) => inFolders(step, projectId, path) && !now.has(path) && existing.has(path));
  const changed = files.filter((file) => existing.get(file.path) !== gitBlobSha(file.content)).map((file) => ({ path: assertInsideProject(projectId, file.path), content: file.content }));
  if (onBranch && changed.length === 0 && remove.length === 0) {
    const ref = await client.request("GET", `/repos/${client.owner}/${client.repo}/git/ref/heads/${branch}`, { allowNotFound: true });
    if (typeof ref?.object?.sha === "string") return ref.object.sha;
  }
  // A new branch always gets the version's first commit, even when every
  // file matches the base, so the round's version has its own commit.
  return appendCommitOnBranch(client, { baseBranch, branch, message, files: changed.length || remove.length ? changed : files.slice(0, 1), remove });
}

// The pull request of the run and its approval card. The card's note is the
// facts the approver reads first; summary says what to do.
export async function openGradedPullRequest(client, { projectId, step, baseBranch, branch, title, body, note, summary }) {
  const opened = await openStepRunPullRequest(client, { branchPrefix: branchPrefixFor(step, projectId), branch, baseBranch, title, body });
  const card = renderGateCard({ projectId, stage: gradedStep(step).stage, repo: `${client.owner}/${client.repo}`, pr: opened.number, headSha: opened.headSha, note, summary });
  return { ...opened, card };
}

// The decisions a document still marks Proposed: the lines of its decision
// register section (a table row or a list item) that say Proposed. A table
// row reads as its cells joined. At most 30, each at most 300 characters.
export function proposedDecisions(markdown) {
  const lines = String(markdown ?? "").split("\n");
  const start = lines.findIndex((line) => /^#{2,4}\s+(?:\d+\.\s*)?Decision register\b/i.test(line.trim()));
  if (start < 0) return [];
  const level = lines[start].trim().match(/^#+/)[0].length;
  const out = [];
  for (const line of lines.slice(start + 1)) {
    const text = line.trim();
    const heading = text.match(/^(#+)\s/);
    if (heading && heading[1].length <= level) break;
    if (!/\bProposed\b/.test(text)) continue;
    if (/^\|?\s*:?-{3,}/.test(text)) continue;
    const cells = text.startsWith("|") ? text.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()).filter(Boolean) : null;
    if (cells && cells.every((cell) => /^(?:id|decision|choice|status|why|reason|default)$/i.test(cell.replace(/\*/g, "")))) continue;
    const entry = (cells ? cells.join(" — ") : text.replace(/^[-*+]\s+|^\d+\.\s+/, "")).replace(/\s+/g, " ").trim();
    if (entry) out.push(entry.slice(0, 300));
    if (out.length === 30) break;
  }
  return out;
}

// The report file: the run's facts, then the loop's report.
export function gradingRecord({ projectId, step, branch, report, at }) {
  const config = gradedStep(step);
  return [
    `# ${config.title} grading record: ${projectId}`,
    "",
    `- Branch: ${branch}`,
    `- Written: ${at}`,
    "- The graders are independent agents that never edit the work. Their scores are evidence for the approver, not the approval.",
    "",
    report,
  ].join("\n");
}
