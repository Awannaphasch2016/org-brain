// CD-040: an organisation's knowledge sources, for agents. Reference-based:
// the platform stores only each source's address and reads documents when
// asked. Knowledge is reached through the organisation of the project being
// worked on, never through the person: an agent on one organisation's project
// cannot reach another organisation's folder, even when the same person
// belongs to both and the same Google account can see both.
import { LIMITS, readOnlyDrive, serviceAccountFrom } from "./google-drive.mjs";

// The organisation and sources for a project. Refuses a project the registry
// does not know, and a key that names projects in more than one organisation.
async function scopeFor(store, { projectKey, actor = null }) {
  const projects = await store.projectsByKey(projectKey);
  if (projects.length === 0) throw new Error(`project ${projectKey} is not registered with an organisation, so it has no knowledge sources`);
  if (projects.length > 1) throw new Error(`project ${projectKey} exists in more than one organisation`);
  const project = projects[0];
  // The person the agent works for must be an active member of that organisation.
  if (actor) {
    // An Org Brain user's session names the user itself (org-brain #449).
    const user = actor.userId ? { id: actor.userId } : await store.userByIdentity(actor);
    const membership = user ? await store.membership(project.org_id, user.id) : null;
    if (!membership || membership.status !== "active") throw new Error("the person this agent works for is not a member of the project's organisation");
    return { project, actorUserId: user.id, sources: await store.knowledgeSources(project.org_id) };
  }
  return { project, actorUserId: null, sources: await store.knowledgeSources(project.org_id) };
}

function driveFor(source, { env, drive }) {
  if (source.kind !== "google_drive") throw new Error(`knowledge sources of kind ${source.kind} are not readable yet`);
  return drive ?? readOnlyDrive(serviceAccountFrom(env, source.credential_ref));
}

// store: lib/platform-store.mjs. env: where credentials are looked up by
// name. drive: a Drive client to use instead (tests).
export function knowledge(store, { env = process.env, drive = null } = {}) {
  async function documentsOf(source) {
    const { documents, truncated } = await driveFor(source, { env, drive }).tree(source.address);
    return { documents: documents.map((document) => ({ ...document, sourceId: source.id, source: source.title || source.address })), truncated };
  }
  return {
    // The sources an agent on this project may read.
    async sources({ projectKey, actor = null }) {
      const { sources } = await scopeFor(store, { projectKey, actor });
      return sources.map((source) => ({ id: source.id, kind: source.kind, title: source.title || source.address, access: source.access }));
    },
    // Documents of the project's organisation, optionally only those whose
    // name, path, or text matches.
    async search({ projectKey, actor = null, query = "" }) {
      const { sources } = await scopeFor(store, { projectKey, actor });
      const found = [];
      let truncated = false;
      for (const source of sources) {
        const listed = await documentsOf(source);
        truncated = truncated || listed.truncated;
        let keep = listed.documents;
        const text = String(query ?? "").trim();
        if (text) {
          const needle = text.toLowerCase();
          // Text matches come from everything the Google account can see, so
          // only ids that are inside this source's folder are kept.
          const matching = new Set(await driveFor(source, { env, drive }).matching(text));
          keep = keep.filter((document) => document.path.toLowerCase().includes(needle) || matching.has(document.id));
        }
        found.push(...keep);
      }
      return { documents: found.map(({ id, name, path, source, mimeType, modifiedTime, url }) => ({ id, name, path, source, mimeType, modifiedTime, url })), truncated };
    },
    // One document's text with what is needed to cite it. Refused unless the
    // document is inside a folder registered to the project's organisation.
    // sessionId: the phase agent's session, recorded with the read so a read
    // can be traced to its agent, project and step run.
    async read({ projectKey, actor = null, documentId, sessionId = "" }) {
      const { project, actorUserId, sources } = await scopeFor(store, { projectKey, actor });
      for (const source of sources) {
        const document = (await documentsOf(source)).documents.find((entry) => entry.id === documentId);
        if (!document) continue;
        const content = await driveFor(source, { env, drive }).text(document);
        await store.recordRetrieval({ orgId: project.org_id, projectId: project.id, sourceId: source.id, documentId, documentPath: document.path || "", revision: document.revision || null, actorUserId, sessionId });
        if (content.unsupported) return { read: false, reason: `this document is a ${content.unsupported} file, which cannot be read as text yet`, cite: { title: document.name, url: document.url } };
        const text = String(content.text ?? "");
        return {
          read: true,
          text: text.slice(0, LIMITS.characters),
          truncated: text.length > LIMITS.characters,
          cite: { title: document.name, path: document.path, source: document.source, url: document.url, modified: document.modifiedTime, revision: document.revision || null },
        };
      }
      throw new Error("that document is not in a knowledge source of this project's organisation");
    },
  };
}
