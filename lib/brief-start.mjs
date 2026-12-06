// Owner, 2026-12-06 (plan #347): a project of the UI/UX or the Prototype
// workflow starts from a brief. The brief is the starting input and is kept
// exactly as it was given. How the workflow goes on from it is not decided
// yet, so starting the project makes its repository, saves the brief there,
// records the project, and starts no agent.
//
// The project's repository is made at once, in the GitHub organisation of
// the organisation the request came from (CD-041), and the brief and the
// project file are its first commit after GitHub's own.
import { createHash } from "node:crypto";
import { WORKFLOW_DEFINITIONS } from "./workflows.mjs";

// The workflows that start from a brief.
export const BRIEF_WORKFLOWS = Object.freeze(["uiux", "prototype"]);
export const BRIEF_PATH = "docs/brief.md";
// The same limit as a TOR file.
export const BRIEF_LIMIT = 1024 * 1024;

export function startsFromBrief(definition) {
  return BRIEF_WORKFLOWS.includes(definition);
}

// The brief's title: its first Markdown heading, or else its first line.
export function briefTitle(text) {
  const lines = String(text ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
  const heading = lines.find((line) => /^#{1,6}\s+\S/.test(line));
  const title = (heading ?? lines[0] ?? "").replace(/^#{1,6}\s+/, "").replace(/[*_`]/g, "").replace(/\s+/g, " ").trim();
  return title.slice(0, 80);
}

// A project id from a title: lowercase letters, digits and hyphens, at most
// 40 characters. "project" when the title has nothing usable.
export function projectIdFrom(title) {
  const slug = String(title ?? "")
    .normalize("NFKD")
    .replace(/[^\x20-\x7e]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return /^[a-z0-9]/.test(slug) ? slug : "project";
}

function yamlText(value) {
  return JSON.stringify(String(value ?? ""));
}

// The project file of a project that starts from a brief. It names the
// workflow and the brief, with the brief's fingerprint, so a later step can
// tell that it reads the brief as it was given.
export function briefProjectYaml({ projectId, title, definition, brief }) {
  return [
    `id: ${projectId}`,
    `title: ${yamlText(title)}`,
    "status: active",
    `workflowDefinition: ${definition}`,
    "startsFrom: brief",
    "brief:",
    `  path: ${BRIEF_PATH}`,
    `  sha256: ${brief.sha256}`,
    `  receivedAt: ${brief.receivedAt}`,
    `  receivedFrom: ${yamlText(brief.receivedFrom)}`,
    `  source: ${yamlText(brief.source)}`,
    "",
  ].join("\n");
}

async function freeId(home, wanted, random) {
  if ((await home.available(wanted)).ok) return wanted;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const candidate = `${wanted.slice(0, 35).replace(/-+$/g, "")}-${String(1000 + Math.floor(random() * 9000))}`;
    if ((await home.available(candidate)).ok) return candidate;
  }
  throw new Error(`no free project id was found for "${wanted}"`);
}

// Writes the project's first files as one commit on its repository's branch.
// A repository that already holds the project file is left as it is, so
// running this again finishes an earlier attempt and changes nothing.
async function writeFirstFiles(client, { projectId, branch, files, message }) {
  const root = `/repos/${client.owner}/${client.repo}`;
  const existing = await client.request("GET", `${root}/contents/projects/${projectId}/project.yaml?ref=${encodeURIComponent(branch)}`, { allowNotFound: true });
  if (existing) return { written: false };
  const head = await client.request("GET", `${root}/git/ref/heads/${branch}`);
  const parent = head?.object?.sha;
  if (!parent) throw new Error(`${client.owner}/${client.repo} has no commit on ${branch}`);
  const tree = [];
  for (const file of files) {
    const blob = await client.request("POST", `${root}/git/blobs`, { body: { content: file.content, encoding: "utf-8" } });
    tree.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  // No base tree: the repository holds the project's folder and nothing else.
  const made = await client.request("POST", `${root}/git/trees`, { body: { tree } });
  const commit = await client.request("POST", `${root}/git/commits`, { body: { message, tree: made.sha, parents: [parent] } });
  await client.request("PATCH", `${root}/git/refs/heads/${branch}`, { body: { sha: commit.sha, force: false } });
  return { written: true, commit: commit.sha };
}

// Starts a project from a brief.
//   home        the project home of the place the request came from
//               (lib/project-registration.mjs projectHome): it says whether
//               an id is free, and makes and records the repository
//   definition  "uiux" or "prototype"
//   text        the brief, unchanged
//   source      where it came from: "Slack message" or the file's name
//   by          who gave it, as the audit trail names them (slack:<workspace>:<user>)
// Returns { projectId, title, repo, url, briefPath, sha256, definition }.
export async function startFromBrief({ home, definition, text, source = "Slack message", by, now = () => new Date(), random = Math.random }) {
  if (!startsFromBrief(definition) || !WORKFLOW_DEFINITIONS[definition]) throw new Error(`the ${definition} workflow does not start from a brief`);
  if (!home) throw new Error("a project that starts from a brief needs the platform's database, which is not connected");
  const brief = String(text ?? "");
  if (brief.trim().length === 0) throw new Error("the brief is empty");
  if (Buffer.byteLength(brief, "utf8") > BRIEF_LIMIT) throw new Error("the brief is larger than 1 MB");
  const title = briefTitle(brief) || "Project";
  const projectId = await freeId(home, projectIdFrom(title), random);
  const made = await home.create(projectId);
  const sha256 = createHash("sha256").update(brief, "utf8").digest("hex");
  const prefix = `projects/${projectId}/`;
  await writeFirstFiles(made.client, {
    projectId,
    branch: made.branch,
    message: `Start ${projectId} from a brief\n\n${WORKFLOW_DEFINITIONS[definition].title} workflow. The brief is saved unchanged in ${BRIEF_PATH}.`,
    files: [
      { path: `${prefix}project.yaml`, content: briefProjectYaml({ projectId, title, definition, brief: { sha256, receivedAt: now().toISOString(), receivedFrom: by, source } }) },
      { path: `${prefix}${BRIEF_PATH}`, content: brief },
    ],
  });
  return { projectId, title, repo: made.repo, url: made.url, briefPath: `${prefix}${BRIEF_PATH}`, sha256, definition };
}
