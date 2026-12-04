// CD-036 (owner, 2026-12-04): one project, one repository. A project's
// documents up to the feature plan are written in the platform's repository
// (the origin). Approving the feature plan creates the project's own
// repository in the projects organization, and from then on the project's
// code, issues, branches, pull requests, checks, and approvals live there.
//
// One lookup answers "where does this project live?": the `repository` entry
// of the project's project.yaml on the origin's default branch, written by
// the feature plan's recording pull request. Every GitHub client for a
// project is made through projectClient below; no other code picks a
// repository.
import { createHash } from "node:crypto";
import { assessDocumentApproval } from "./baseline.mjs";
import { DOCUMENT_BLOCKS } from "./documents.mjs";
import { GithubClient, readRepoBytes, readRepoTextFile } from "./github.mjs";
import { mintInstallationToken } from "./github-app.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { projectsSettings, repositoryPointer } from "./project-repository.mjs";

export { pointerMatches, projectsSettings, repositoryFor, repositoryPointer, withRepositoryPointer } from "./project-repository.mjs";

function fullName(client) {
  return `${client.owner}/${client.repo}`;
}

function same(a, b) {
  return String(a ?? "").toLowerCase() === String(b ?? "").toLowerCase();
}

// Found entries are kept: a project's repository never changes. A project
// without one is read again each time, so the move is seen at once.
const pointers = new Map();

export function forgetProjectHomes() {
  pointers.clear();
  minted = null;
}

export async function readRepositoryPointer(origin, projectId) {
  const key = `${fullName(origin).toLowerCase()}:${projectId}`;
  if (pointers.has(key)) return pointers.get(key);
  const repository = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}`);
  const text = await readRepoTextFile(origin, `projects/${projectId}/project.yaml`, repository.default_branch);
  if (text == null) return null;
  let pointer = null;
  try {
    pointer = repositoryPointer(parseSimpleYaml(text));
  } catch {
    pointer = null;
  }
  if (pointer) pointers.set(key, pointer);
  return pointer;
}

// One token for the projects organization, reused until shortly before it
// ends (GitHub's last an hour).
let minted = null;

async function projectsToken(origin, settings, { env = process.env, mint = mintInstallationToken, now = Date.now } = {}) {
  if (minted && minted.installationId === settings.installationId && minted.until > now()) return minted;
  if (!env.GITHUB_APP_ID || !env.GITHUB_APP_PRIVATE_KEY) {
    throw new Error("A project repository needs the GitHub App: set GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY.");
  }
  const made = await mint({ appId: env.GITHUB_APP_ID, privateKey: env.GITHUB_APP_PRIVATE_KEY, installationId: settings.installationId, fetchImpl: origin.fetchImpl });
  minted = { token: made.token, botLogin: made.botLogin, installationId: settings.installationId, until: now() + 45 * 60_000 };
  return minted;
}

// The client for a project's own repository. It carries the origin, so the
// earlier approvals can be checked there and its checks can be requested.
export async function homeClient(origin, pointer, projectId, options = {}) {
  const settings = projectsSettings(options.env ?? process.env);
  if (!settings) throw new Error(`${projectId} has its own repository (${pointer.owner}/${pointer.name}), but GITHUB_PROJECTS_OWNER and GITHUB_PROJECTS_INSTALLATION_ID are not set.`);
  if (!same(pointer.owner, settings.owner)) throw new Error(`${projectId} names a repository outside ${settings.owner}: ${pointer.owner}/${pointer.name}`);
  const token = await projectsToken(origin, settings, options);
  const client = new GithubClient({
    fetchImpl: origin.fetchImpl,
    token: token.token,
    owner: pointer.owner,
    repo: pointer.name,
    identity: origin.identity ? { ...origin.identity, token: token.token, botLogin: token.botLogin } : null,
  });
  client.origin = origin;
  client.projectId = projectId;
  return client;
}

// The one lookup. target: { projectId, repo }.
//   repo names the origin      -> the origin (a card or decision made there
//                                 before the project moved)
//   the project has an entry   -> its own repository
//   otherwise                  -> the origin
// A repo that is neither is refused.
export async function projectClient(origin, target = {}, options = {}) {
  const projectId = target?.projectId ? String(target.projectId) : null;
  const repo = target?.repo ? String(target.repo) : null;
  if (repo && same(repo, fullName(origin))) return origin;
  if (!projectId) {
    if (repo) throw new Error(`${repo} is not this platform's repository.`);
    return origin;
  }
  const pointer = await readRepositoryPointer(origin, projectId);
  if (!pointer) {
    if (repo) throw new Error(`${repo} is not the repository of ${projectId}.`);
    return origin;
  }
  if (repo && !same(repo, `${pointer.owner}/${pointer.name}`)) throw new Error(`${repo} is not the repository of ${projectId}.`);
  return homeClient(origin, pointer, projectId, options);
}

// Where a project's code lives, for the host (lib/vercel-previews.mjs).
export async function projectLocationFor(origin, projectId) {
  const pointer = await readRepositoryPointer(origin, projectId);
  const repo = pointer ? `${pointer.owner}/${pointer.name}` : fullName(origin);
  return { repo, rootDirectory: `projects/${projectId}` };
}

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function defaultBranchOf(client) {
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`, { allowNotFound: true });
  return repository ? repository.default_branch ?? null : undefined;
}

async function projectTree(client, projectId, ref) {
  const tree = await client.request("GET", `/repos/${client.owner}/${client.repo}/git/trees/${ref}?recursive=1`, { allowNotFound: true });
  if (!tree || !Array.isArray(tree.tree)) return null;
  if (tree.truncated === true) throw new Error("the project has too many files to list");
  const prefix = `projects/${projectId}/`;
  return tree.tree.filter((entry) => entry?.type === "blob" && typeof entry.path === "string" && entry.path.startsWith(prefix));
}

async function ensureRepository(home, { projectId, origin, sleep }) {
  let branch = await defaultBranchOf(home);
  let created = false;
  if (branch === undefined) {
    try {
      await home.request("POST", `/orgs/${home.owner}/repos`, {
        body: {
          name: home.repo,
          private: true,
          auto_init: true,
          has_issues: true,
          description: `${projectId}: made by ISO Workflows. Earlier history: ${fullName(origin)}, folder projects/${projectId}.`,
        },
      });
      created = true;
    } catch (error) {
      // Two runs of one approval: the other made it first.
      if (!(error instanceof Error) || !/failed \(422\)/.test(error.message)) throw error;
    }
    branch = await defaultBranchOf(home);
  }
  // A new repository's first commit can take a moment to appear.
  for (let attempt = 0; attempt < 10 && !branch; attempt += 1) {
    await sleep(1500);
    branch = await defaultBranchOf(home);
  }
  if (!branch) throw new Error(`${fullName(home)} was not created, or has no default branch yet`);
  return { branch, created };
}

async function importProject(home, { origin, projectId, sourceSha, branch }) {
  const source = await projectTree(origin, projectId, sourceSha);
  if (!source || source.length === 0) throw new Error(`projects/${projectId} was not found at ${sourceSha}`);
  const head = await home.request("GET", `/repos/${home.owner}/${home.repo}/git/ref/heads/${branch}`);
  const parent = head?.object?.sha;
  if (!parent) throw new Error(`${fullName(home)} has no commit on ${branch}`);
  const tree = [];
  for (const entry of source) {
    const blob = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}/git/blobs/${entry.sha}`);
    if (blob?.encoding !== "base64" || typeof blob.content !== "string") throw new Error(`${entry.path} could not be read`);
    const copied = await home.request("POST", `/repos/${home.owner}/${home.repo}/git/blobs`, { body: { content: blob.content.replace(/\s/g, ""), encoding: "base64" } });
    if (copied?.sha !== entry.sha) throw new Error(`${entry.path} did not copy exactly`);
    tree.push({ path: entry.path, mode: entry.mode === "100755" ? "100755" : "100644", type: "blob", sha: copied.sha });
  }
  // No base tree: the repository holds the project's folder and nothing else.
  const created = await home.request("POST", `/repos/${home.owner}/${home.repo}/git/trees`, { body: { tree } });
  const commit = await home.request("POST", `/repos/${home.owner}/${home.repo}/git/commits`, {
    body: { message: `Import ${projectId} as approved\n\nFrom ${fullName(origin)} at ${sourceSha}, folder projects/${projectId}.`, tree: created.sha, parents: [parent] },
  });
  await home.request("PATCH", `/repos/${home.owner}/${home.repo}/git/refs/heads/${branch}`, { body: { sha: commit.sha, force: false } });
  return source.length;
}

// Every file is the same as in the origin, and every approved document has
// the fingerprint the origin recorded for it.
async function verifyImport(home, { origin, projectId, sourceSha, branch }) {
  const source = await projectTree(origin, projectId, sourceSha);
  const copy = await projectTree(home, projectId, branch);
  if (!source || !copy) throw new Error("the import could not be read back");
  const copied = new Map(copy.map((entry) => [entry.path, entry.sha]));
  const differs = source.filter((entry) => copied.get(entry.path) !== entry.sha).map((entry) => entry.path);
  if (differs.length) throw new Error(`these files differ from the approved ones: ${differs.slice(0, 5).join(", ")}`);
  const yaml = await readRepoTextFile(origin, `projects/${projectId}/project.yaml`, sourceSha);
  const project = parseSimpleYaml(yaml ?? "");
  const checked = [];
  for (const block of DOCUMENT_BLOCKS) {
    const approval = assessDocumentApproval(project, block);
    if (!approval.ok) continue;
    const bytes = await readRepoBytes(home, `projects/${projectId}/${approval.path}`, branch);
    if (!bytes || sha256(bytes) !== approval.sha256) throw new Error(`${approval.path} does not match its approved fingerprint`);
    checked.push(block);
  }
  return checked;
}

// Run when the feature plan's approval is recorded. Every step finds what an
// earlier attempt did, so running it again finishes it. Returns null for a
// project that stays in the origin (no entry: the platform has no projects
// organization, or the plan was recorded before it had one).
// sourceSha: the origin commit that holds the project as approved.
export async function provisionProjectRepository(origin, { projectId, sourceSha, env = process.env, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), mint, now } = {}) {
  const pointer = await readRepositoryPointer(origin, projectId);
  if (!pointer) return null;
  const home = await homeClient(origin, pointer, projectId, { env, mint, now });
  let step = "create the repository";
  try {
    const { branch, created } = await ensureRepository(home, { projectId, origin, sleep });
    step = "copy the project's files";
    const already = await readRepoBytes(home, `projects/${projectId}/project.yaml`, branch);
    const files = already ? 0 : await importProject(home, { origin, projectId, sourceSha, branch });
    step = "check the approved documents";
    const checked = await verifyImport(home, { origin, projectId, sourceSha, branch });
    return { client: home, repo: fullName(home), url: `https://github.com/${fullName(home)}`, branch, created, imported: files > 0, files, checked };
  } catch (error) {
    throw new Error(`could not ${step} for ${fullName(home)}: ${error instanceof Error ? error.message : "failed"}`);
  }
}
