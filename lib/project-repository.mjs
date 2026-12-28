// CD-036: the `repository` entry of a project's project.yaml, and the
// platform's settings for the projects organization. Pure: this file imports
// nothing, so the recording check (lib/recording-pr.mjs) can use it.

const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;
const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

// The projects organization and the installation of the platform's GitHub
// App in it, or null when the platform keeps every project in the origin.
export function projectsSettings(env = process.env) {
  const owner = String(env.GITHUB_PROJECTS_OWNER ?? "").trim();
  const installationId = String(env.GITHUB_PROJECTS_INSTALLATION_ID ?? "").trim();
  if (!owner && !installationId) return null;
  if (!owner || !installationId) throw new Error("Set GITHUB_PROJECTS_OWNER and GITHUB_PROJECTS_INSTALLATION_ID together.");
  if (!OWNER.test(owner)) throw new Error("GITHUB_PROJECTS_OWNER is not a GitHub organization name.");
  if (!/^[0-9]+$/.test(installationId)) throw new Error("GITHUB_PROJECTS_INSTALLATION_ID is not a number.");
  return { owner, installationId };
}

// The repository a project gets: the projects organization and the project's id.
export function repositoryFor(projectId, env = process.env) {
  const settings = projectsSettings(env);
  if (!settings) return null;
  if (!NAME.test(String(projectId ?? ""))) throw new Error(`project id cannot name a repository: ${projectId}`);
  return { owner: settings.owner, name: String(projectId) };
}

// { owner, name } from a parsed project.yaml, or null.
export function repositoryPointer(project) {
  const entry = project?.repository;
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const owner = String(entry.owner ?? "");
  const name = String(entry.name ?? "");
  if (!OWNER.test(owner) || !NAME.test(name)) return null;
  return { owner, name };
}

// project.yaml with the repository entry added. Text that has one is returned
// unchanged: a project's repository never changes.
export function withRepositoryPointer(yaml, { owner, name }) {
  if (!OWNER.test(String(owner ?? "")) || !NAME.test(String(name ?? ""))) throw new Error("repository entry is not valid");
  if (/^repository:/m.test(yaml)) return yaml;
  return `${yaml.replace(/\n*$/, "\n")}repository:\n  owner: ${owner}\n  name: ${name}\n`;
}

// Whether a recording's change to project.yaml adds exactly the entry the
// platform would write (lib/recording-pr.mjs).
export function pointerMatches(afterYaml, { projectId, owner }) {
  const pointer = repositoryPointer(afterYaml);
  const keys = Object.keys(afterYaml?.repository ?? {}).sort().join(",");
  return Boolean(pointer && owner && keys === "name,owner" && pointer.owner === owner && pointer.name === projectId);
}
