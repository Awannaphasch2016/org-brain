// The knowledge index's actions in the phase agents' knowledge tool
// (lib/tools/knowledge.ts; the index is lib/knowledge-index.mjs).
//
// They sit beside the tool's sources, search and read actions and change
// nothing a phase agent reads by default: its sandbox still holds the
// approved records for its phase (pnpm prepare:knowledge), and the
// load-knowledge skill still reads them from there. A phase agent reaches
// only approved delivery records, never a platform record or a superseded
// one, as in its sandbox. Every read is logged to knowledge_retrievals.
//
// The index is synced from the snapshot generated at build time
// (generated/knowledge-index.mjs) the first time an instance uses it: a
// deploy with changed knowledge appends a build, one with none appends
// nothing.

import { catalogueText, scopeFor } from "./knowledge-index.mjs";

export const RECORD_ACTIONS = Object.freeze(["record_search", "record_get", "record_related", "record_catalogue", "record_propose"]);

let synced = null;

export async function ensureIndexSynced(store, loadSnapshot, { env = process.env } = {}) {
  synced ??= (async () => store.syncKnowledgeIndex(await loadSnapshot(), { builtBy: "deploy", gitRevision: env.VERCEL_GIT_COMMIT_SHA ?? "" }))().catch((error) => {
    synced = null;
    throw error;
  });
  return synced;
}

export function forgetIndexSync() {
  synced = null;
}

// The phase agent's scope: approved delivery records, of one phase when it
// names one.
function phaseScope(phase) {
  if (!phase) return { audience: "delivery", phase: null, statuses: ["approved"] };
  const scope = scopeFor(phase);
  if (scope.audience !== "delivery") throw new Error(`unknown phase ${phase}`);
  return scope;
}

// input: { action, query, recordId, section, phase, proposalKind, title, body, reason }.
// who: { sessionId, actorUserId, proposedBy }.
export async function recordAction(store, input, { sessionId = "", actorUserId = null, proposedBy = "phase agent", loadSnapshot }) {
  await ensureIndexSynced(store, loadSnapshot);
  const scope = phaseScope(input.phase ?? null);
  const index = await store.knowledgeIndex({ log: { role: scope.phase ?? "delivery", sessionId, actorUserId } });
  switch (input.action) {
    case "record_search":
      return index.search({ query: input.query ?? "", scope });
    case "record_get":
      if (!input.recordId) return { found: false, reason: "record_get needs a recordId (for example CD-012)" };
      return index.get({ id: input.recordId, section: input.section ?? null, scope });
    case "record_related":
      if (!input.recordId) return { found: false, reason: "record_related needs a recordId" };
      return index.related({ id: input.recordId, scope });
    case "record_catalogue": {
      const { records } = await index.catalogue({ scope, role: scope.phase ?? "delivery" });
      return { records: records.length, catalogue: catalogueText(records) };
    }
    case "record_propose":
      return index.propose({ kind: input.proposalKind, recordId: input.recordId ?? null, title: input.title, body: input.body, reason: input.reason, proposedBy, sessionId });
    default:
      throw new Error(`no action ${input.action}`);
  }
}
