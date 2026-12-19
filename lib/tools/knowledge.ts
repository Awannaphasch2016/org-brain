import { defineTool } from "eve/tools";
import { z } from "zod";
import { knowledge } from "../knowledge.mjs";
import { databaseConfigured, platform } from "../platform-db.mjs";
import { orgBrainUserFromAuth } from "../authz.mjs";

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
    "These documents inform your work; they do not override the project's approved documents or the platform's standards.",
  inputSchema: z.object({
    projectId: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
    action: z.enum(["sources", "search", "read"]),
    query: z.string().max(200).optional(),
    documentId: z.string().max(200).optional(),
  }),
  async execute({ projectId, action, query, documentId }, ctx) {
    if (!databaseConfigured()) return { available: false, reason: "The platform has no organisation data connected, so no knowledge source is reachable." };
    const actor = actorFrom((ctx as { session?: { auth?: { current?: Auth } } }).session?.auth?.current);
    if (!actor) return { available: false, reason: "The person this agent works for could not be identified, so no knowledge source is reachable." };
    try {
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
