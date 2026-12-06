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
//
// CD-041 (owner, 2026-12-05): with the platform's database, a new project's
// repository is made when the project is made, and the platform's project
// registry answers the lookup first. The rule above remains for the projects
// that began in the origin, and for a platform without a database.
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
  minted.clear();
}

export async function readRepositoryPointer(origin, projectId, options = {}) {
  const key = `${fullName(origin).toLowerCase()}:${projectId}`;
  if (pointers.has(key)) return pointers.get(key);
  const repository = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}`);
  const text = await readRepoTextFile(origin, `projects/${projectId}/project.yaml`, repository.default_branch);
  let pointer = null;
  if (text == null) {
    pointer = await seededPointer(origin, projectId, options);
  } else {
    try {
      pointer = repositoryPointer(parseSimpleYaml(text));
    } catch {
      pointer = null;
    }
  }
  if (pointer) pointers.set(key, pointer);
  return pointer;
}

// CD-037: a project that a Debug run seeded has no folder in the origin. It
// lives in the projects organization's repository of its own name, when that
// repository holds the project and its project.yaml says what seeded it.
async function seededPointer(origin, projectId, options) {
  const env = options.env ?? process.env;
  const settings = projectsSettings(env);
  if (!settings || !NAME.test(String(projectId ?? ""))) return null;
  const pointer = { owner: settings.owner, name: String(projectId) };
  let home;
  try {
    home = await homeClient(origin, pointer, projectId, options);
  } catch {
    return null;
  }
  const branch = await defaultBranchOf(home);
  if (!branch) return null;
  const yaml = await readRepoTextFile(home, `projects/${projectId}/project.yaml`, branch);
  if (yaml == null) return null;
  try {
    const project = parseSimpleYaml(yaml);
    return project?.id === projectId && seededFrom(project) ? pointer : null;
  } catch {
    return null;
  }
}

// { project, commit } from a seeded project's project.yaml, or null.
export function seededFrom(project) {
  const entry = project?.seed;
  const source = String(entry?.project ?? "");
  const commit = String(entry?.commit ?? "");
  return NAME.test(source) && /^[0-9a-f]{40}$/.test(commit) ? { project: source, commit } : null;
}

const NAME = /^[a-z0-9][a-z0-9-]{0,99}$/;

// One token per installation of the platform's GitHub App, reused until
// shortly before it ends (GitHub's last an hour).
const minted = new Map();

async function installationToken(origin, installationId, { env = process.env, mint = mintInstallationToken, now = Date.now } = {}) {
  const held = minted.get(String(installationId));
  if (held && held.until > now()) return held;
  if (!env.GITHUB_APP_ID || !env.GITHUB_APP_PRIVATE_KEY) {
    throw new Error("A project repository needs the GitHub App: set GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY.");
  }
  const made = await mint({ appId: env.GITHUB_APP_ID, privateKey: env.GITHUB_APP_PRIVATE_KEY, installationId: String(installationId), fetchImpl: origin.fetchImpl });
  const token = { token: made.token, botLogin: made.botLogin, until: now() + 45 * 60_000 };
  minted.set(String(installationId), token);
  return token;
}

// The client for one project's own repository, through the installation of
// the platform's GitHub App in that repository's organisation. It carries the
// origin, so the project's checks can be requested there.
export async function repositoryClient(origin, { owner, name, installationId }, projectId, options = {}) {
  if (!installationId) throw new Error(`no GitHub installation is recorded for ${owner}`);
  const token = await installationToken(origin, installationId, options);
  const client = new GithubClient({
    fetchImpl: origin.fetchImpl,
    token: token.token,
    owner,
    repo: name,
    identity: origin.identity ? { ...origin.identity, token: token.token, botLogin: token.botLogin } : null,
  });
  client.origin = origin;
  client.projectId = projectId;
  return client;
}

// The same, for a project whose repository is in the one projects
// organisation of the platform's settings (before organisations had their
// own records).
export async function homeClient(origin, pointer, projectId, options = {}) {
  const settings = projectsSettings(options.env ?? process.env);
  if (!settings) throw new Error(`${projectId} has its own repository (${pointer.owner}/${pointer.name}), but GITHUB_PROJECTS_OWNER and GITHUB_PROJECTS_INSTALLATION_ID are not set.`);
  if (!same(pointer.owner, settings.owner)) throw new Error(`${projectId} names a repository outside ${settings.owner}: ${pointer.owner}/${pointer.name}`);
  return repositoryClient(origin, { owner: pointer.owner, name: pointer.name, installationId: settings.installationId }, projectId, options);
}

// CD-041: where a registered project lives. The platform's project registry
// (lib/platform-store.mjs) names each project's organisation and repository;
// the organisation's GitHub connection names the installation to use.
// Returns undefined for a project the registry does not know, and for one it
// records in the platform's repository: those began before CD-041 and move
// when their feature plan is approved, so their project.yaml answers (CD-036).
async function registeredHome(origin, registry, projectId) {
  const rows = await registry.projectsByKey(projectId);
  if (rows.length === 0) return undefined;
  if (rows.length > 1) throw new Error(`project ${projectId} exists in more than one organisation`);
  const project = rows[0];
  if (same(project.repository, fullName(origin))) return undefined;
  const [owner, name] = String(project.repository).split("/");
  const github = await registry.integration(project.org_id, "github");
  if (!github || !same(github.account, owner)) throw new Error(`${projectId} is recorded in ${project.repository}, which is not its organisation's GitHub organisation`);
  return { owner, name, installationId: github.installation_ref };
}

async function registeredClient(origin, registry, { projectId, repo }, options) {
  const home = await registeredHome(origin, registry, projectId);
  if (!home) return undefined;
  if (repo && !same(repo, `${home.owner}/${home.name}`)) throw new Error(`${repo} is not the repository of ${projectId}.`);
  return repositoryClient(origin, home, projectId, options);
}

// The one lookup. target: { projectId, repo }.
//   repo names the origin      -> the origin (a card or decision made there
//                                 before the project moved)
//   the registry knows it      -> the repository the registry records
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
  // The project registry answers first, when the platform has one.
  if (options.registry) {
    const registered = await registeredClient(origin, options.registry, { projectId, repo }, options);
    if (registered !== undefined) return registered;
  }
  const pointer = await readRepositoryPointer(origin, projectId, options);
  if (!pointer) {
    if (repo) throw new Error(`${repo} is not the repository of ${projectId}.`);
    return origin;
  }
  if (repo && !same(repo, `${pointer.owner}/${pointer.name}`)) throw new Error(`${repo} is not the repository of ${projectId}.`);
  return homeClient(origin, pointer, projectId, options);
}

// Where a project's code lives, for the host (lib/vercel-previews.mjs).
export async function projectLocationFor(origin, projectId, options = {}) {
  const home = options.registry ? await registeredHome(origin, options.registry, projectId) : undefined;
  if (home) return { repo: `${home.owner}/${home.name}`, rootDirectory: `projects/${projectId}` };
  const pointer = await readRepositoryPointer(origin, projectId, options);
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

async function ensureRepository(home, { projectId, origin, sleep, description = null }) {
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
          description: description ?? `${projectId}: made by ISO Workflows. Earlier history: ${fullName(origin)}, folder projects/${projectId}.`,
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

// Copies a project's folder into its repository as one commit. from: the
// project's id in the origin, when it differs (a seeded project). replace:
// files written instead of copied, by their path in the new repository.
async function importProject(home, { origin, projectId, sourceSha, branch, from = projectId, replace = {}, message = null }) {
  const source = await projectTree(origin, from, sourceSha);
  if (!source || source.length === 0) throw new Error(`projects/${from} was not found at ${sourceSha}`);
  const head = await home.request("GET", `/repos/${home.owner}/${home.repo}/git/ref/heads/${branch}`);
  const parent = head?.object?.sha;
  if (!parent) throw new Error(`${fullName(home)} has no commit on ${branch}`);
  const tree = [];
  for (const entry of source) {
    const path = `projects/${projectId}/${entry.path.slice(`projects/${from}/`.length)}`;
    if (Object.hasOwn(replace, path)) {
      const written = await home.request("POST", `/repos/${home.owner}/${home.repo}/git/blobs`, { body: { content: replace[path], encoding: "utf-8" } });
      tree.push({ path, mode: "100644", type: "blob", sha: written.sha });
      continue;
    }
    const blob = await origin.request("GET", `/repos/${origin.owner}/${origin.repo}/git/blobs/${entry.sha}`);
    if (blob?.encoding !== "base64" || typeof blob.content !== "string") throw new Error(`${entry.path} could not be read`);
    const copied = await home.request("POST", `/repos/${home.owner}/${home.repo}/git/blobs`, { body: { content: blob.content.replace(/\s/g, ""), encoding: "base64" } });
    if (copied?.sha !== entry.sha) throw new Error(`${entry.path} did not copy exactly`);
    tree.push({ path, mode: entry.mode === "100755" ? "100755" : "100644", type: "blob", sha: copied.sha });
  }
  // No base tree: the repository holds the project's folder and nothing else.
  const created = await home.request("POST", `/repos/${home.owner}/${home.repo}/git/trees`, { body: { tree } });
  const commit = await home.request("POST", `/repos/${home.owner}/${home.repo}/git/commits`, {
    body: { message: message ?? `Import ${projectId} as approved\n\nFrom ${fullName(origin)} at ${sourceSha}, folder projects/${from}.`, tree: created.sha, parents: [parent] },
  });
  await home.request("PATCH", `/repos/${home.owner}/${home.repo}/git/refs/heads/${branch}`, { body: { sha: commit.sha, force: false } });
  return source.length;
}

// Every copied file is the same as in the origin, and every approved document
// has the fingerprint recorded for it. replaced: paths written, not copied.
async function verifyImport(home, { origin, projectId, sourceSha, branch, from = projectId, replaced = [] }) {
  const source = await projectTree(origin, from, sourceSha);
  const copy = await projectTree(home, projectId, branch);
  if (!source || !copy) throw new Error("the import could not be read back");
  const copied = new Map(copy.map((entry) => [entry.path, entry.sha]));
  const differs = source
    .map((entry) => ({ path: `projects/${projectId}/${entry.path.slice(`projects/${from}/`.length)}`, sha: entry.sha }))
    .filter((entry) => !replaced.includes(entry.path) && copied.get(entry.path) !== entry.sha)
    .map((entry) => entry.path);
  if (differs.length) throw new Error(`these files differ from the approved ones: ${differs.slice(0, 5).join(", ")}`);
  const yaml = await readRepoTextFile(origin, `projects/${from}/project.yaml`, sourceSha);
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

// CD-037: the project.yaml of a seeded project: the source's, as it was when
// its feature plan was approved, under the new id, with the workflow the run
// follows and what seeded it. Everything else is unchanged, so the approvals
// it lists are the source's real ones.
export function seededProjectYaml(yaml, { projectId, definition }) {
  const lines = String(yaml).replace(/\n*$/, "\n").split("\n");
  const out = [];
  let skipping = false;
  for (const line of lines) {
    if (/^(repository|workflowDefinition|seed):/.test(line)) {
      skipping = true;
      continue;
    }
    if (skipping && (/^\s/.test(line) || line === "")) continue;
    skipping = false;
    out.push(/^id:/.test(line) ? `id: ${projectId}` : line);
  }
  if (!out.some((line) => line === `id: ${projectId}`)) throw new Error("project.yaml has no id");
  return `${out.join("\n").replace(/\n*$/, "\n")}${definition}`;
}

// Where a new repository is made: the GitHub organisation and installation of
// the project's organisation (github: its connection from the registry), or,
// without one, the one projects organisation of the platform's settings.
function whereFor({ github = null, env = process.env }) {
  if (github?.account) return { owner: github.account, installationId: github.installation_ref };
  const settings = projectsSettings(env);
  if (!settings) throw new Error("GITHUB_PROJECTS_OWNER and GITHUB_PROJECTS_INSTALLATION_ID are not set, so there is no organization to make the repository in.");
  return { owner: settings.owner, installationId: settings.installationId };
}

// CD-041: a project's repository, made when the project is made. It starts
// with GitHub's first commit and nothing of the platform. Finds what an
// earlier attempt did.
export async function createProjectRepository(origin, { projectId, github = null, env = process.env, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), mint, now } = {}) {
  const where = whereFor({ github, env });
  const home = await repositoryClient(origin, { owner: where.owner, name: projectId, installationId: where.installationId }, projectId, { env, mint, now });
  try {
    const { branch, created } = await ensureRepository(home, { projectId, origin, sleep, description: `${projectId}: made by ISO Workflows.` });
    return { client: home, repo: fullName(home), url: `https://github.com/${fullName(home)}`, branch, created };
  } catch (error) {
    throw new Error(`could not create the repository for ${fullName(home)}: ${error instanceof Error ? error.message : "failed"}`);
  }
}

// Makes a project's repository from another project's state at one of the
// origin's commits: the files are copied byte for byte under the new id, and
// project.yaml is the one from seededProjectYaml. Every step finds what an
// earlier attempt did.
export async function seedProjectRepository(origin, { projectId, from, sourceSha, projectYaml, github = null, env = process.env, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), mint, now } = {}) {
  const where = whereFor({ github, env });
  const home = await repositoryClient(origin, { owner: where.owner, name: projectId, installationId: where.installationId }, projectId, { env, mint, now });
  const yamlPath = `projects/${projectId}/project.yaml`;
  let step = "create the repository";
  try {
    const { branch, created } = await ensureRepository(home, { projectId, origin, sleep });
    step = "copy the project's files";
    const already = await readRepoBytes(home, yamlPath, branch);
    const files = already ? 0 : await importProject(home, { origin, projectId, sourceSha, branch, from, replace: { [yamlPath]: projectYaml }, message: `Seed ${projectId} from ${from}\n\nFrom ${fullName(origin)} at ${sourceSha}, folder projects/${from}.` });
    step = "check the approved documents";
    const checked = await verifyImport(home, { origin, projectId, sourceSha, branch, from, replaced: [yamlPath] });
    return { client: home, repo: fullName(home), url: `https://github.com/${fullName(home)}`, branch, created, imported: files > 0, files, checked };
  } catch (error) {
    throw new Error(`could not ${step} for ${fullName(home)}: ${error instanceof Error ? error.message : "failed"}`);
  }
}

// Whether the projects organization already has a repository of this name,
// and whether it holds a project yet.
export async function repositoryState(origin, name, { github = null, env = process.env, mint, now } = {}) {
  const where = whereFor({ github, env });
  const home = await repositoryClient(origin, { owner: where.owner, name, installationId: where.installationId }, name, { env, mint, now });
  const branch = await defaultBranchOf(home);
  if (branch === undefined) return "none";
  if (!branch) return "empty";
  return (await readRepoBytes(home, `projects/${name}/project.yaml`, branch)) ? "seeded" : "empty";
}
