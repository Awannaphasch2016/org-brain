// CD-047 (owner, 2026-12-06, plan #347): Setup is step 0 of every workflow, and it is
// run by the platform's own code, not by an agent. It is the one place where
// a project is made:
//
//   1. the project's name is checked (a taken name gets a number added),
//   2. the project's repository is made, in the GitHub organisation of the
//      organisation the request came from, and the project is recorded
//      (lib/project-registration.mjs),
//   3. the starting input (the terms of reference, or a brief) and the
//      project file are the repository's first commit after GitHub's own.
//
// Setup ends there. Nobody approves it: the workflow's first step starts at
// once (the caller starts its agent). No later step makes a repository.
//
// This file talks to GitHub through the clients it is given and to nothing
// else. How Setup looks in Slack is lib/project-setup-slack.mjs.
import { createHash } from "node:crypto";
import { BRIEF_PATH, briefHeading, briefProjectYaml, clipTitle, projectIdFrom, startsFromBrief } from "./brief-start.mjs";
import { REGISTER_FILE, seedOpenItems } from "./open-items.mjs";
import { assessProjectId, PROJECT_ID_MAX, projectIdAvailable, renderStarterProjectYaml, slackUserFromUploader } from "./project-setup.mjs";
import { WORKFLOW_DEFINITIONS } from "./workflows.mjs";

export const TOR_PATH = "intake/tor-source.md";
// The same limit for every starting input.
export const INPUT_LIMIT = 1_000_000;

// What a workflow starts from, as Setup asks for it and saves it.
//   kind    "tor" | "brief"
//   label   how people read it, in a sentence
//   title   the name of the setup step that asks for it
//   path    where it is saved in the project's folder, unchanged
// null: the workflow does not start from an input a person gives (Debug
// copies another project, lib/debug-workflow.mjs).
const INPUTS = Object.freeze({
  tor: Object.freeze({ kind: "tor", label: "terms of reference", title: "Terms of reference", path: TOR_PATH }),
  brief: Object.freeze({ kind: "brief", label: "brief", title: "Brief", path: BRIEF_PATH }),
});

export function startingInput(definition) {
  if (definition === "iso") return INPUTS.tor;
  if (startsFromBrief(definition)) return INPUTS.brief;
  return null;
}

// A document's opening words that say what kind of document it is, not what
// the project is called.
const KIND_WORDS = /^(?:terms of reference|tor|project brief|brief|statement of work|sow|requirements? document)\b(?:\s*\((?:tor|sow)\))?\s*(?:[:\u2013\u2014-]+\s*|\s+for\s+|$)/i;
// How a request in a channel often begins: "New UI/UX project. Brief: ...".
const REQUEST_WORDS = /^(?:(?:please\s+)?(?:start|create|make|set up)\s+)?(?:a\s+)?new\s+(?:(?:iso|ui\s*\/?\s*ux|prototype|debug)\s+)?project\s*[.:,\u2013\u2014-]+\s*/i;
const NAMED_LINE = /^[\s>*_#-]*(?:project (?:name|title)|project|title)\s*[*_]*\s*[:：]\s*[*_]*\s*(.+?)\s*[*_]*\s*$/im;

// The project's title, from its starting input: the first heading or line,
// without words such as "Terms of reference:". When that leaves nothing, a
// "Project name: ..." line, and then the next heading.
export function inputTitle(text) {
  const source = String(text ?? "");
  const strip = (title) => String(title ?? "").replace(REQUEST_WORDS, "").replace(KIND_WORDS, "").trim();
  // A request written as one paragraph is named by its first sentence.
  const sentence = (title) => (/^#{1,6}\s/.test(source.trim()) ? title : title.match(/^(.{3,60}?)[.!?](?:\s|$)/)?.[1] ?? title);
  // The opening words are taken off before the title is cut, so a long
  // request keeps the end of its title (live 9 Dec, #381).
  const first = sentence(strip(briefHeading(source)));
  if (first) return clipTitle(first);
  const named = source.match(NAMED_LINE)?.[1];
  if (named) return clipTitle(named.replace(/[*_`]/g, "").replace(/\s+/g, " ").trim());
  const lines = source.split("\n").map((line) => line.trim()).filter(Boolean);
  for (const line of lines.slice(1)) {
    const candidate = strip(briefHeading(line));
    if (candidate && /^#{1,6}\s/.test(line)) return clipTitle(candidate);
  }
  return "";
}

// What a person typed as a project's name, as the id it becomes, or null
// when nothing in it can be used.
export function nameFrom(typed) {
  const text = String(typed ?? "").trim();
  if (!/[a-z0-9]/i.test(text.normalize("NFKD").replace(/[^\x20-\x7e]/g, ""))) return null;
  const id = projectIdFrom(text);
  return assessProjectId(id).ok ? id : null;
}

// Whether a name is free: no project has it, the organisation's GitHub
// organisation has no repository of that name (home.available), and the
// platform's own repository holds no project of that name from before
// projects had their own repositories.
async function nameFree({ origin, home }, projectId) {
  if (origin) {
    const before = await projectIdAvailable(origin, projectId);
    if (!before.ok) return before;
  }
  return home.available(projectId);
}

// The name a project can be made under (CD-047, owner, 2026-12-06: a taken name gets
// a random number added, so nobody has to think of a new name to run the
// same terms of reference again).
//   { projectId, wanted, taken, reason }
// taken: the wanted name was not free, and projectId is the suggestion.
export async function suggestProjectId({ origin = null, home, wanted, random = Math.random, attempts = 20 }) {
  const base = assessProjectId(wanted).ok ? wanted : projectIdFrom(wanted);
  const first = await nameFree({ origin, home }, base);
  if (first.ok) return { projectId: base, wanted: base, taken: false, reason: null };
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const suffix = String(1000 + Math.floor(random() * 9000));
    const candidate = `${base.slice(0, PROJECT_ID_MAX - suffix.length - 1).replace(/-+$/g, "")}-${suffix}`;
    if (!assessProjectId(candidate).ok) continue;
    if ((await nameFree({ origin, home }, candidate)).ok) return { projectId: candidate, wanted: base, taken: true, reason: first.reason ?? "the name is taken" };
  }
  throw new Error(`no free project name was found near "${base}"`);
}

// Writes the project's first files as one commit on its repository's branch.
// A repository that already holds the project file is left as it is, so
// running this again finishes an earlier attempt and changes nothing.
export async function writeFirstFiles(client, { projectId, branch, files, message }) {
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

// The commit of the platform's knowledge a project started from, or null
// when it cannot be read.
async function knowledgeCommit(origin) {
  if (!origin) return null;
  try {
    const repository = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}`);
    const ref = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}/git/ref/heads/${encodeURIComponent(repository.default_branch)}`);
    const sha = ref?.object?.sha;
    return /^[0-9a-f]{40}$/.test(String(sha ?? "")) ? sha : null;
  } catch {
    return null;
  }
}

function checkedInput(input, about) {
  const text = typeof input?.text === "string" ? input.text : "";
  if (text.trim().length === 0) throw new Error(`the ${about.label} ${about.kind === "tor" ? "are" : "is"} empty`);
  const bytes = Buffer.from(text, "utf8");
  if (bytes.byteLength > INPUT_LIMIT) throw new Error(`the ${about.label} ${about.kind === "tor" ? "are" : "is"} larger than 1 MB`);
  if (bytes.includes(0)) throw new Error(`the ${about.label} ${about.kind === "tor" ? "are" : "is"} not text`);
  return { text, sha256: createHash("sha256").update(bytes).digest("hex") };
}

// The Setup step: makes the project.
//   origin      a client for the platform's own repository, or null
//   home        the project home of the place the request came from
//               (lib/project-registration.mjs projectHome): it makes the
//               repository and records the project
//   definition  the workflow's key
//   projectId   the project's name, already checked (suggestProjectId)
//   title       how people read the project's name
//   input       the starting input, unchanged:
//                 text       the document
//                 source     where it came from, in words ("Slack message", or a file's name)
//                 ref        the same for the record: "msg:<channel>:<ts>" or "file:<Slack file id>"
//                 mediaType  "text/markdown" or "text/plain"
//   by          who gave it, as the audit trail names them (slack:<workspace>:<user>)
// Returns { projectId, title, definition, repo, url, branch, client, created,
// written, input: { kind, label, path, sha256 }, first }: first is the
// workflow's first phase id, or null when it has none yet.
// Every part finds what an earlier attempt did, so it can be run again.
export async function setupProject({ origin = null, home, definition, projectId, title, input, by, now = () => new Date() }) {
  const workflow = WORKFLOW_DEFINITIONS[definition];
  const about = startingInput(definition);
  if (!workflow || !about) throw new Error(`the ${definition} workflow is not set up from a starting input`);
  if (!home) throw new Error("a project needs the platform's database, which is not connected");
  const id = assessProjectId(projectId);
  if (!id.ok) throw new Error(`"${projectId}" cannot be a project name: use lowercase letters, digits and hyphens, at most ${PROJECT_ID_MAX} characters`);
  const checked = checkedInput(input, about);
  const named = String(title ?? "").trim() || projectId;
  const at = now().toISOString();
  if (about.kind === "tor" && !slackUserFromUploader(by)) throw new Error("the person who gave the terms of reference is not known");
  const made = await home.create(projectId);
  const prefix = `projects/${projectId}/`;
  const files = about.kind === "tor"
    ? [
        {
          path: `${prefix}project.yaml`,
          content: renderStarterProjectYaml({
            id: projectId,
            title: named,
            uploader: by,
            uploadedAt: at,
            slackFileId: input.ref ?? "msg:unknown",
            sourceSha256: checked.sha256,
            mediaType: input.mediaType ?? "text/markdown",
            // The platform knowledge this project started from is the platform's, wherever the project lives.
            knowledgeCommit: await knowledgeCommit(origin),
          }),
        },
        { path: `${prefix}${TOR_PATH}`, content: checked.text },
        // The open items every project must decide, with proposed defaults.
        { path: `${prefix}${REGISTER_FILE}`, content: seedOpenItems(projectId) },
      ]
    : [
        { path: `${prefix}project.yaml`, content: briefProjectYaml({ projectId, title: named, definition, brief: { sha256: checked.sha256, receivedAt: at, receivedFrom: by, source: input.source ?? "Slack message" } }) },
        { path: `${prefix}${BRIEF_PATH}`, content: checked.text },
      ];
  const wrote = await writeFirstFiles(made.client, {
    projectId,
    branch: made.branch,
    message: `Set up ${projectId}\n\n${workflow.title} workflow. The ${about.label} ${about.kind === "tor" ? "are" : "is"} saved unchanged in ${about.path}.`,
    files,
  });
  return {
    projectId,
    title: named,
    definition,
    repo: made.repo,
    url: made.url,
    branch: made.branch,
    client: made.client,
    created: made.created,
    written: wrote.written,
    input: { kind: about.kind, label: about.label, path: `${prefix}${about.path}`, sha256: checked.sha256 },
    first: workflow.phases[0] ?? null,
  };
}
