import { defineTool } from "eve/tools";
import { z } from "zod";
import { knowledge } from "../knowledge.mjs";
import { databaseConfigured, platform } from "../platform-db.mjs";
import { orgBrainUserFromAuth } from "../authz.mjs";
import { RECORD_ACTIONS, recordAction } from "../knowledge-index-tool.mjs";

// The company's knowledge records as an index in the database (knowledge
// step 3, lib/knowledge-index.mjs), synced from the snapshot generated at
// build time. Loaded only when a record_ action is used.
const loadSnapshot = async () => (await import("../../generated/knowledge-index.mjs")).KNOWLEDGE_SNAPSHOT;

// CD-040: the organisation's knowledge sources (documents its people keep
// outside the platform, such as a Google Drive folder). Every phase agent
// re-exports this file from its tools/knowledge.ts. Read-only: there is no
// action that changes a source. What is reachable is decided by the project's
// organisation, and the person the agent works for must be a member of it.

type Auth = { principalId?: unknown } | null | undefined;

// "slack:<workspace>:<user>" -> the person's identity in that workspace;
// an Org Brain user's session -> that user (org-brain #449).
function actorFrom(auth: Auth) {
  const web = orgBrainUserFromAuth(auth);
  if (web) return { userId: web.userId };
  const match = String(auth?.principalId ?? "").match(/^slack:([A-Z0-9]+):([UW][A-Z0-9]+)$/);
  return match ? { provider: "slack", tenant: match[1], externalId: match[2] } : null;
}

export default defineTool({
  description:
    "Find and read documents in the knowledge sources of this project's organisation (for example its Google Drive folder). Read-only. " +
    "sources: which sources exist. " +
    "search: the documents, optionally only those whose name, folder, or text matches `query`; each has an `id`. " +
    "read: one document's text by `documentId`, with a `cite` object. " +
    "When you use what a document says, name the document and give its link from `cite`. " +
    "These documents inform your work; they do not override the project's approved documents or the platform's standards. " +
    "The company's approved knowledge records (the same ones as in /workspace/knowledge) can also be searched here; read /workspace/knowledge as your load-knowledge skill says, and use these when that is not enough. " +
    "record_search: sections of records matching `query`, best first. record_get: one record by `recordId` (for example CD-012), or one `section` of it. " +
    "record_related: the records `recordId` names or is named by, up to 2 hops. record_catalogue: the short list of records for `phase` (or every phase). " +
    "record_propose: propose a new record (`proposalKind` new) or a change or retirement of `recordId`, with `title`, `body` and `reason`; this only records the proposal, the owner decides.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    action: z.enum(["sources", "search", "read", ...RECORD_ACTIONS]),
    query: z.string().max(200).optional(),
    documentId: z.string().max(200).optional(),
    recordId: z.string().max(100).optional(),
    section: z.string().max(200).optional(),
    phase: z.string().max(50).optional(),
    proposalKind: z.enum(["new", "change", "retire"]).optional(),
    title: z.string().max(300).optional(),
    body: z.string().max(20000).optional(),
    reason: z.string().max(2000).optional(),
  }),
  async execute({ projectId, action, query, documentId, recordId, section, phase, proposalKind, title, body, reason }, ctx) {
    if (!databaseConfigured()) return { available: false, reason: "The platform has no organisation data connected, so no knowledge source is reachable." };
    const actor = actorFrom((ctx as { session?: { auth?: { current?: Auth } } }).session?.auth?.current);
    if (!actor) return { available: false, reason: "The person this agent works for could not be identified, so no knowledge source is reachable." };
    try {
      if ((RECORD_ACTIONS as readonly string[]).includes(action)) {
        const store = await platform();
        const sessionId = String((ctx as { session?: { id?: unknown } }).session?.id ?? "");
        const actorUserId = "userId" in actor ? actor.userId : ((await store.userByIdentity(actor).catch(() => null)) as { id?: string } | null)?.id ?? null;
        const result = await recordAction(
          store,
          { action: action as (typeof RECORD_ACTIONS)[number], query, recordId, section, phase, proposalKind, title, body, reason },
          { sessionId, actorUserId, proposedBy: `phase agent for ${projectId}${actorUserId ? ` (user ${actorUserId})` : ""}`, loadSnapshot },
        );
        return { available: true, ...result };
      }
      const sources = knowledge(await platform());
      if (action === "sources") return { available: true, sources: await sources.sources({ projectKey: projectId, actor }) };
      if (action === "search") return { available: true, ...(await sources.search({ projectKey: projectId, actor, query: query ?? "" })) };
      if (!documentId) return { available: true, read: false, reason: "read needs a documentId from search" };
      const sessionId = String((ctx as { session?: { id?: unknown } }).session?.id ?? "");
      return { available: true, ...(await sources.read({ projectKey: projectId, actor, documentId, sessionId })) };
    } catch (error) {
      // A refusal is an answer the agent can act on, not a crash.
      return { available: false, reason: error instanceof Error ? error.message : "the knowledge source could not be read" };
    }
  },
});
