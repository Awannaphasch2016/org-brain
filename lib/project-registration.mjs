// CD-041 (owner, 2026-12-05): a project's repository is made when the project
// is made, in the GitHub organisation of the organisation the request came
// from, and the platform's project registry (lib/platform-store.mjs) records
// where it is. This file joins the two: it answers "which organisation is
// this place?", "is this project id free?", and "make the repository and
// record the project".
import { createProjectRepository, repositoryState } from "./project-home.mjs";
import { SETUP_STAGE } from "./phases.mjs";
import { applySetup } from "./project-team.mjs";
import { approvableStages } from "./workflows.mjs";

// The organisation a request belongs to, with its GitHub connection. The
// place decides (a Slack workspace and channel), never the person.
// When the channel is not known (a tool that was not told it), the workspace
// answers if all its places belong to one organisation; a workspace shared by
// several needs the channel.
export async function organisationAt(store, place) {
  let organization = await store.organizationForPlace(place);
  if (!organization && !place?.channelId && place?.workspaceId) {
    const inWorkspace = await store.organizationsInWorkspace(place);
    if (inWorkspace.length > 1) throw new Error("This workspace has more than one organisation: say which channel the project is for.");
    organization = inWorkspace[0] ?? null;
  }
  if (!organization) throw new Error("This place is not connected to an organisation, so a project cannot be made here.");
  const github = await store.integration(organization.id, "github");
  if (!github?.account || !github.installation_ref) {
    throw new Error(`${organization.name} has no GitHub organisation connected, so a project repository cannot be made for it.`);
  }
  return { organization, github };
}

// What project setup needs to make a project in its own repository
// (lib/project-setup.mjs createProjectSetup, lib/debug-workflow.mjs).
//   available(id)  { ok, reason }: no organisation has a project with this
//                  id, and the GitHub organisation has no repository of
//                  that name. Ids stay unique across organisations, because
//                  a Slack thread names its project by id alone.
//   create(id)     makes the repository, records the project, and returns
//                  { client, repo, url, branch, created }. The project is
//                  recorded before anything is written to the repository, so
//                  a card posted afterwards always finds it.
//   record(id, repo) records a project whose repository was made elsewhere.
//   unrecorded(id) whether no organisation has a project with this id.
//   owns(id)       whether this organisation has a project with this id.
export async function projectHome(origin, store, { place, definition, actorUserId = null, env = process.env, mint, now, sleep, create = createProjectRepository, state = repositoryState } = {}) {
  const { organization, github } = await organisationAt(store, place);
  async function record(projectId, repository) {
    const project = await store.createProject({ orgId: organization.id, key: projectId, workflowDefinition: definition, repository, createdBy: actorUserId });
    if (String(project?.repository ?? "").toLowerCase() !== String(repository).toLowerCase()) {
      throw new Error(`${projectId} is already recorded in ${project?.repository ?? "another repository"}`);
    }
    // Plan #347: a project that was set up in its thread takes its team
    // over: its members, and the steps each of them was allowed. Nothing is
    // allowed automatically then, for the starter included.
    const setup = project.created_by === actorUserId ? await applySetup(store, { organization, project, place, actorUserId }) : null;
    // CD-045, for a project started without that setup: whoever starts it is
    // its first member and decides its setup card. Every other phase has no
    // approver until someone is named.
    if (!setup && actorUserId && project.created_by === actorUserId) {
      await store.assignRole({ userId: actorUserId, role: "project_member", orgId: organization.id, projectId: project.id });
      if (approvableStages(definition).includes(SETUP_STAGE) && (await store.phaseApprovers({ projectId: project.id, phase: SETUP_STAGE })).length === 0) {
        await store.setPhaseApprovers({ orgId: organization.id, projectId: project.id, phase: SETUP_STAGE, userIds: [actorUserId] });
      }
    }
    await store.audit({ orgId: organization.id, actorUserId, action: "project.create", target: projectId, detail: `${definition} in ${repository}` });
    return project;
  }
  return {
    organization,
    github,
    async unrecorded(projectId) {
      return (await store.projectsByKey(projectId)).length === 0;
    },
    async owns(projectId) {
      return (await store.projectsByKey(projectId)).some((project) => project.org_id === organization.id);
    },
    async available(projectId) {
      if ((await store.projectsByKey(projectId)).length > 0) return { ok: false, reason: "project id already exists" };
      if ((await state(origin, projectId, { github, env, mint, now })) !== "none") {
        return { ok: false, reason: `${github.account} already has a repository named ${projectId}` };
      }
      return { ok: true };
    },
    async create(projectId) {
      const made = await create(origin, { projectId, github, env, mint, now, sleep });
      await record(projectId, made.repo);
      return made;
    },
    record,
  };
}
