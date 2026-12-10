// The TOR step on the step runner (lib/step-runs.mjs): what the TOR agent's
// Eve tools do, with the same library functions, for a step run.
//   load_tor_workspace       inputs(): the project's files, at the step's
//                            open pull request's head, else at the default
//                            branch (loadProjectFiles, its access check
//                            included), with the files earlier runs of the
//                            step reported over them
//   validate_intake          check(): validateIntake
//   open_items               the register in inputs(), and the report's
//                            add and resolve operations (applyRegisterOps)
//   create_tor_pull_request  open(): issueTorWriteGrant, then openTorDraft,
//                            which validates again, commits the three
//                            documents and the register, and returns the card
// Everything that reaches GitHub is given, so tests run without it.
import { findOpenStepRun, readRepoTextFile } from "./github.mjs";
import { validateIntake } from "./intake-validate.mjs";
import { parseOpenItems, REGISTER_FILE } from "./open-items.mjs";
import { loadProjectFiles } from "./project-files.mjs";
import { applyRegisterOps, draftFilesOf, mergeFiles } from "./step-runs.mjs";
import { openTorDraft } from "./tor-draft.mjs";
import { issueTorWriteGrant } from "./tor-guard.mjs";

const DOCS = Object.freeze(["tor.md", "tor-analysis.md", "tor-elicitation-log.md"]);
export const TOR_STRUCTURE = "guidelines/tor-structure.md";

// The files a TOR run writes: the ones create_tor_pull_request commits.
export function torWritable(projectId) {
  return DOCS.map((name) => `projects/${projectId}/docs/${name}`);
}

const textOf = (files, path) => files.find((file) => file.path === path)?.content ?? "";
const stampOf = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

//   createClient(projectKey) -> the project's GitHub client
//   workersOf(run)           -> who may work in the project (a platform list)
//   knowledgeText(path)      -> a file of the step's company knowledge, or null
export function torStepAdapter({ createClient, workersOf, knowledgeText, now = () => new Date(), load = loadProjectFiles, open = openTorDraft, grant = issueTorWriteGrant, findOpen = findOpenStepRun, readText = readRepoTextFile }) {
  const structure = async () => {
    const text = await knowledgeText(TOR_STRUCTURE);
    if (!text) throw new Error(`the TOR structure guideline (${TOR_STRUCTURE}) is not in the TOR step's company knowledge`);
    return text;
  };
  const branchPrefix = (projectId) => `tor/${projectId}/`;
  const defaultBranch = async (client) => {
    const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
    if (typeof repository?.default_branch !== "string" || !repository.default_branch) throw new Error("the project's repository has no default branch");
    return repository.default_branch;
  };
  return {
    writable: (run) => torWritable(run.project_key),

    async inputs(run) {
      const client = await createClient(run.project_key);
      const base = await defaultBranch(client);
      const pull = await findOpen(client, { branchPrefix: branchPrefix(run.project_key) });
      const loaded = await load(client, { projectId: run.project_key, ref: pull?.branch ?? base, userId: run.started_by || null, allowedUserIds: await workersOf(run) });
      if (loaded.denied) return { stop: `the project's files were not loaded: the person who started this run (${run.started_by || "nobody"}) may not work in project ${run.project_key} (${loaded.reason ?? "refused"})` };
      if (loaded.stop) return { stop: `the project's files were not loaded: ${loaded.reason ?? "refused"}` };
      const files = mergeFiles(Object.entries(loaded.files ?? {}).map(([path, content]) => ({ path, content })), draftFilesOf(run));
      return { files, register: parseOpenItems(textOf(files, `projects/${run.project_key}/${REGISTER_FILE}`)), ref: loaded.sha ?? null, pr: pull?.number ?? null };
    },

    async check(run, files) {
      const root = `projects/${run.project_key}/docs`;
      const result = validateIntake({ tor: textOf(files, `${root}/tor.md`), analysis: textOf(files, `${root}/tor-analysis.md`), elicitationLog: textOf(files, `${root}/tor-elicitation-log.md`), structureMarkdown: await structure() });
      return result.ok ? [] : [...result.errors];
    },

    async open(run, result, { answered }) {
      const projectId = run.project_key;
      const client = await createClient(projectId);
      const issued = await grant(client, projectId);
      if (!issued.ok) throw new Error(issued.reason);
      const base = await defaultBranch(client);
      // The register the pull request starts from: its own branch's, when the
      // step has an open pull request, else the default branch's.
      let openItems = "";
      if (result.register?.length) {
        const pull = await findOpen(client, { branchPrefix: branchPrefix(projectId) });
        const current = (await readText(client, `projects/${projectId}/${REGISTER_FILE}`, pull?.branch ?? base)) ?? "";
        openItems = applyRegisterOps(current, { projectId, stage: run.stage, ops: result.register, answered, workers: await workersOf(run) });
      }
      const root = `projects/${projectId}/docs`;
      const opened = await open(client, {
        projectId,
        openItems,
        stamp: stampOf(now()),
        grant: issued.grant,
        baseBranch: base,
        structureMarkdown: await structure(),
        tor: textOf(result.files, `${root}/tor.md`),
        analysis: textOf(result.files, `${root}/tor-analysis.md`),
        elicitationLog: textOf(result.files, `${root}/tor-elicitation-log.md`),
      });
      return { card: opened.card, number: opened.number, url: opened.url ?? null };
    },
  };
}
