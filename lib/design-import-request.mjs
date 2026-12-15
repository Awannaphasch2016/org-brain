// A person asks, in a project's thread, for the approved screens to be
// imported into Figma: "import the design". The UI/UX step starts that
// import itself when its kept screens can be imported; when it could not,
// the design was approved without one and Release had nothing to hand over,
// with no way on (live 2026-12-14, new-ui-ux-project). This starts the same
// import (lib/design-runs.mjs, kind "import") from the project's default
// branch, where the approved design is.
import { PROVENANCE_FILE, importNote, readScreens, startDesignRun } from "./design-runs.mjs";
import { screensFolderProblems } from "./uiux-step.mjs";

const REQUEST = /^(?:please\s+)?(?:run\s+)?import\s+(?:the\s+)?(?:approved\s+)?design(?:\s+(?:in)?to\s+figma)?(?:\s+now)?[.!]?$/i;
const RUNNING = new Set(["started", "inputs-read"]);

// The words alone, a mention of the app before or after them aside.
export function isDesignImportRequest(text) {
  // A message sent for a person by a connected app ends with a line of its
  // own, "Sent using <app>" (live 2026-12-15: the request went to the phase
  // agent because of it).
  const words = String(text ?? "")
    .split("\n")
    .filter((line) => !/^\s*[*_]*sent using[*_]*\s+\S.*$/i.test(line))
    .join(" ")
    .replace(/<@[A-Z0-9]+(?:\|[^>]*)?>/g, " ")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*sent using \S+\s*$/i, "")
    .trim();
  return REQUEST.test(words);
}

// Starts the import, or says why not. Returns { status, ... }:
//   "started"   run: the design run
//   "running"   a design run of this project is still going
//   "imported"  the default branch already holds an import record
//   "no-screens"  there is nothing in design/ to import
//   "problems"  problems: why the screens cannot be imported as they are
export async function requestDesignImport({ client, store, settings, projectKey, place, start = startDesignRun, read = readScreens }) {
  const latest = await store.latestDesignRun(projectKey).catch(() => null);
  if (latest && RUNNING.has(latest.status)) return { status: "running", run: latest };
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const branch = String(repository?.default_branch ?? "main");
  const head = await client.request("GET", `/repos/${client.owner}/${client.repo}/commits/${encodeURIComponent(branch)}`);
  const ref = String(head?.sha ?? "");
  const record = await client.request("GET", `/repos/${client.owner}/${client.repo}/contents/projects/${projectKey}/${PROVENANCE_FILE}?ref=${encodeURIComponent(ref)}`, { allowNotFound: true });
  if (record && !Array.isArray(record) && record.type === "file") return { status: "imported", ref };
  const documents = await read(client, { projectKey, ref });
  if (!documents.length) return { status: "no-screens", ref };
  const problems = screensFolderProblems(Object.fromEntries(documents.map((document) => [document.path, document.html])), { requireJourneys: false });
  if (problems.length) return { status: "problems", ref, problems };
  const run = await start({
    store,
    settings,
    projectKey,
    kind: "import",
    note: importNote({ ref, facts: [`Imported after the design was approved, asked for in the thread${place.userId ? ` by <@${place.userId}>` : ""}`] }),
    threadTs: place.threadTs,
    channelId: place.channelId,
    workspaceId: place.teamId ?? "",
    startedBy: place.userId ?? "",
  });
  return { status: "started", ref, run, documents: documents.length };
}

// What the thread is told.
export function designImportReply(outcome) {
  switch (outcome?.status) {
    case "started":
      return `UI/UX design: importing the approved screens into Figma unchanged (${outcome.documents} document${outcome.documents === 1 ? "" : "s"}, from commit \`${String(outcome.ref).slice(0, 7)}\`). The approval card for the import is posted in this thread when it is done, with the Figma link.`;
    case "running":
      return "A design run of this project is still going. Its result is posted in this thread; ask again if it stops.";
    case "imported":
      return "The approved design already has its Figma import record, so there is nothing to import. To hand it over, tell the release step to run again.";
    case "no-screens":
      return "There are no screens to import: the project's design/ folder is empty on its default branch.";
    case "problems":
      return `The screens cannot be imported into Figma as they are: ${outcome.problems.slice(0, 3).join("; ")}. Nothing was started.`;
    default:
      return "The import was not started.";
  }
}
