// Plan #347 (owner, 2026-12-08): a project's UI/UX design is drawn in Figma
// by a Claude Code task, the "designer", that holds the Figma connector.
// Figma accepts Claude Code as a client and refuses Karant's own sign-in, so
// the drawing happens there; everything else stays with Karant.
//
//   1. Karant records a run and starts the designer with a one-time key.
//   2. The designer reads its inputs from Karant with that key.
//   3. It draws, then reports back with the same key: the Figma file, every
//      script it ran in Figma, and the design document.
//   4. Karant reads the file's version, last edit and page content from
//      Figma itself, with its own token, so the record of what was drawn
//      does not rest on the designer's word.
//
// The designer never writes to GitHub. Karant puts the design document, the
// scripts and the provenance record in the project's repository.
//
// Owner, 2026-12-09 (UI/UX v2): the designer also imports screens that eve
// agents designed and graders scored. A run of kind "import" reads them from
// the step's pull request at one commit, imports each document into a new
// Figma file unchanged with Figma's html_to_figma, and reports the sha256 of
// what it sent; Karant checks that against the documents at that commit and
// records the import beside them.
//
// This file talks to the platform's database through the store, to Claude
// Code and to Figma through the fetch it is given.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { assertInsideProject, commitToStepRun, readRepoTextFile } from "./github.mjs";
import { PHASE_REQUEST_URL } from "./orchestrator.mjs";
import { renderGateCard, withCardLink } from "./slack-gate.mjs";
import { trace } from "./trace.mjs";
import { DESIGN_DOCUMENTS_LIMIT, figmaPlacement, JOURNEYS_FORMAT, JOURNEYS_PAGE, JOURNEYS_SELECTOR, SCREEN_SELECTOR, SCREENS_FOLDER, SCREENS_PAGE, SCREENS_LIMITS, isJourneysPath, isScreensPath, screensOrder } from "./uiux-step.mjs";

export const DESIGN_PATH = "/eve/v1/design/runs";
// Where the designer reaches those routes. In production, Vercel sends only
// /eve/<agent>/v1/... to each agent, and eve serves an agent's own
// /eve/v1/... routes there (live 2026-12-08: the designer was given
// /eve/v1/design/... and got Vercel's 404, issue #376).
export const DESIGN_PUBLIC_PATH = DESIGN_PATH.replace(/^\/eve\/v1\//, "/eve/specification/v1/");
// Owner, 2026-12-07 (plan #347): how a run's signs of life are read. A sign
// of life is the designer reading its inputs, a check-in, or an edit of the
// Figma file that karant.ai sees itself.
//   notStartedMs    no inputs read this long after the start: never started
//   quietMs         no sign of life this long: quiet, still waited for
//   disconnectedMs  no sign of life this long: stopped responding
//   maxMs           a run never takes longer than this, signs of life or not
export const LIVENESS = Object.freeze({ notStartedMs: 5 * 60 * 1000, quietMs: 5 * 60 * 1000, disconnectedMs: 15 * 60 * 1000, maxMs: 60 * 60 * 1000 });
export const DESIGN_TIMEOUT_MS = LIVENESS.maxMs;
// The statuses a late report is still taken from: a design that arrives is
// never thrown away.
const REPORTABLE = Object.freeze(["started", "inputs-read", "timed-out", "disconnected", "not-started"]);

const log = (run, event, fields = {}) => trace({ project: run?.project_key ?? null, thread: run?.thread_ts || null, step: "design-run", run: run?.id ?? null, event, ...fields });
// What a report may hold, at most.
export const REPORT_LIMITS = Object.freeze({ bytes: 1_000_000, scripts: 50, scriptBytes: 50_000, documentBytes: 200_000 });

const ROUTINE_BETA = "experimental-cc-routine-2026-04-01";
const FILE_KEY = /^[0-9A-Za-z]{22,128}$/;
const COMMIT = /^[0-9a-f]{40}$/;
const SHA256 = /^[0-9a-f]{64}$/;
// first: draw a new design from the brief. revision: edit the project's file
// with the reviewer's note. import: import graded screens unchanged (UI/UX v2).
export const DESIGN_KINDS = Object.freeze(["first", "revision", "import"]);

const sha256 = (text) => createHash("sha256").update(String(text), "utf8").digest("hex");

// What Karant needs to start the designer, from its environment, or null.
//   KARANT_DESIGNER_TASK   the scheduled task's id (trig_...)
//   KARANT_DESIGNER_TOKEN  the task's start key, generated on its page
//   KARANT_PUBLIC_URL      Karant's own address, where the designer reaches it
//                          (default: the production address)
//   FIGMA_TOKEN            a Figma personal token with file_content:read,
//                          file_metadata:read and file_versions:read
export function designerSettings(env = process.env) {
  const task = String(env.KARANT_DESIGNER_TASK ?? "").trim();
  // A value pasted with quotes around it or a "Bearer " in front still works.
  const token = String(env.KARANT_DESIGNER_TOKEN ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").replace(/^Bearer\s+/i, "").trim();
  const base = String(env.KARANT_PUBLIC_URL ?? new URL(PHASE_REQUEST_URL).origin).trim().replace(/\/+$/, "");
  if (!/^trig_[A-Za-z0-9]+$/.test(task) || !token) return null;
  return { task, token, base, figmaToken: String(env.FIGMA_TOKEN ?? "").trim() || null };
}

// A run's one-time key, and what is stored of it.
export function newRunKey(random = randomBytes) {
  const key = random(32).toString("base64url");
  return { key, hash: sha256(key) };
}

export function keyMatches(given, hash) {
  const left = Buffer.from(sha256(String(given ?? "")), "utf8");
  const right = Buffer.from(String(hash ?? ""), "utf8");
  return left.length === right.length && timingSafeEqual(left, right);
}

// The run key of a request, or null. It is read from "Authorization: Bearer
// <key>", or from "X-Run-Key: <key>": a runner whose environment holds a
// saved network credential for this host can lose its Authorization header
// on the way out, so the second header carries the same key.
export function bearerKey(request) {
  const match = String(request?.headers?.get?.("authorization") ?? "").match(/^Bearer\s+(\S+)$/i);
  if (match) return match[1];
  const plain = String(request?.headers?.get?.("x-run-key") ?? "").trim();
  return /^\S+$/.test(plain) ? plain : null;
}

// The message the designer is started with. It names where to read the run
// and where to report; the designer's own instructions say what to do with
// them. Nothing in it is secret except the key, which works for this run only.
export function startText({ runId, key, base, projectKey, kind }) {
  return [
    `Karant design run ${runId} for project ${projectKey} (${kind}).`,
    `Inputs: GET ${base}${DESIGN_PUBLIC_PATH}/${runId}/inputs`,
    `Progress: POST ${base}${DESIGN_PUBLIC_PATH}/${runId}/progress`,
    `Report: POST ${base}${DESIGN_PUBLIC_PATH}/${runId}/report`,
    `Send the run key in a second header on every call as well, "X-Run-Key: <key>". Some environments drop the Authorization header on the way out, and karant.ai then answers "no such run".`,
    `Run key (send as "Authorization: Bearer <key>" on all three): ${key}`,
  ].join("\n");
}

// Starts the designer once. Returns { sessionUrl } or throws.
export async function fireDesigner({ settings, text, fetchImpl = fetch }) {
  const response = await fetchImpl(`https://api.anthropic.com/v1/claude_code/routines/${settings.task}/fire`, {
    method: "POST",
    headers: { authorization: `Bearer ${settings.token}`, "anthropic-beta": ROUTINE_BETA, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ text }),
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    // What Claude Code said, and for a refused key, what to do about it.
    const said = String(body?.error?.message ?? body?.message ?? "").replace(/\s+/g, " ").slice(0, 200);
    const hint = response.status === 401 || response.status === 403
      ? " Claude Code refused the start key: generate a new token on the Karant designer task (Edit, API, Regenerate) and set it as KARANT_DESIGNER_TOKEN on Vercel, with nothing around it."
      : "";
    throw new Error(`the designer could not be started (${response.status}${said ? `: ${said}` : ""}).${hint}`);
  }
  return { sessionUrl: typeof body?.claude_code_session_url === "string" ? body.claude_code_session_url : "" };
}

// Records a run and starts the designer. A failed start is recorded as such.
//   kind      "first", "revision" or "import"; note: the reviewer's words on
//             a revision, importNote(...) on an import
//   figmaFileKey  the project's file, once a first run made one
export async function startDesignRun({ store, settings, projectKey, kind = "first", note = "", figmaFileKey = "", threadTs = "", channelId = "", workspaceId = "", startedBy = "", autoRestart = false, fetchImpl = fetch, random = randomBytes }) {
  if (!settings) throw new Error("the designer is not set up: KARANT_DESIGNER_TASK and KARANT_DESIGNER_TOKEN are missing");
  if (!DESIGN_KINDS.includes(kind)) throw new Error(`unknown design run kind: ${kind}`);
  if (kind === "revision" && !FILE_KEY.test(figmaFileKey)) throw new Error("a revision needs the project's Figma file");
  if (kind === "import" && !readImportNote(note)) throw new Error("an import needs the commit its screens are read from");
  const { key, hash } = newRunKey(random);
  const run = await store.createDesignRun({ projectKey, threadTs, channelId, workspaceId, kind, note, figmaFileKey, keyHash: hash, startedBy, autoRestart });
  try {
    const fired = await fireDesigner({ settings, text: startText({ runId: run.id, key, base: settings.base, projectKey, kind }), fetchImpl });
    log(run, "start-accepted", { kind, auto: Boolean(autoRestart), session: fired.sessionUrl || null });
    return (await store.moveDesignRun(run.id, { from: ["started"], to: "started", sessionUrl: fired.sessionUrl })) ?? run;
  } catch (error) {
    const reason = error instanceof Error ? error.message : "failed";
    log(run, "start-refused", { reason });
    await store.moveDesignRun(run.id, { from: ["started"], to: "failed", error: reason });
    throw error;
  }
}

// What a run's key may read: the brief, the reviewer's note, and where to
// draw; for an import, the screens to import and the name of the new file.
// readBrief(projectKey) -> text | null. readImport(projectKey, ref) ->
// [{ path, html }] (readScreens), for an import.
export async function runInputs({ store, runId, key, readBrief, readImport = null, figma = {} }) {
  const run = await store.designRun(runId);
  if (!run || !keyMatches(key, run.key_hash)) return { status: 404, body: { error: "no such run" } };
  if (!["started", "inputs-read"].includes(run.status)) return { status: 409, body: { error: `this run is ${run.status}` } };
  const brief = await readBrief(run.project_key);
  if (!brief) {
    log(run, "inputs-refused", { reason: "brief not readable" });
    return { status: 409, body: { error: "the project's brief could not be read" } };
  }
  let screens = null;
  if (run.kind === "import") {
    screens = await importedScreens({ run, readImport });
    if (!screens.ok) {
      log(run, "inputs-refused", { reason: screens.error });
      return { status: 409, body: { error: screens.error } };
    }
  }
  await store.moveDesignRun(run.id, { from: ["started"], to: "inputs-read" });
  await store.recordDesignSignal(run.id, { kind: "inputs read", note: screens ? "reading the screens to import" : "reading the brief" });
  log(run, "inputs-read");
  const body = {
    run: run.id,
    project: run.project_key,
    kind: run.kind,
    brief,
    note: run.kind === "import" ? null : run.note || null,
    figma: { fileKey: run.figma_file_key || null, fileName: run.project_key, planKey: figma.planKey ?? null, projectId: figma.projectId ?? null },
  };
  // Owner, 2026-12-15: every design has a "User Journeys & Sitemaps" page. A
  // designer that draws from the brief draws it too, in this format; an
  // import is given it as a document of its own (its page and selector).
  if (!screens) body.requiredPages = [{ name: JOURNEYS_PAGE, format: [...JOURNEYS_FORMAT] }];
  if (screens) {
    body.figma.fileName = importFileName(run);
    body.import = {
      ref: screens.ref,
      revised: screens.revised,
      selector: SCREEN_SELECTOR,
      // Each document goes on its own Figma page: the screens on "Screens",
      // design/journeys.html on "User Journeys & Sitemaps". The frames are
      // the elements its selector matches.
      documents: screens.documents.map((document) => ({ path: document.path, ...figmaPlacement(document.path), sha256: sha256(document.html), html: document.html })),
    };
  }
  return { status: 200, body };
}

// --- UI/UX v2: graded screens imported into Figma ------------------------------------

// An import run's note: the commit of the UI/UX step's pull request whose
// screens are imported, whether they revise an earlier design, and the facts
// about their grading that the approval card shows.
export function importNote({ ref, revised = false, facts = [] }) {
  if (!COMMIT.test(String(ref ?? ""))) throw new Error("an import needs the commit its screens are read from");
  return JSON.stringify({ ref, revised: Boolean(revised), facts: (Array.isArray(facts) ? facts : []).slice(0, 12).map((line) => String(line).slice(0, 300)) });
}

export function readImportNote(note) {
  try {
    const value = JSON.parse(String(note ?? ""));
    if (!COMMIT.test(String(value?.ref ?? ""))) return null;
    return { ref: value.ref, revised: value.revised === true, facts: Array.isArray(value.facts) ? value.facts.map(String) : [] };
  } catch {
    return null;
  }
}

// The new Figma file an import makes: the project's name, and on a revision
// when it was started, so every version stays apart.
export function importFileName(run) {
  const wanted = readImportNote(run?.note);
  const at = Date.parse(String(run?.started_at ?? ""));
  const when = Number.isFinite(at) ? `${new Date(at).toISOString().slice(0, 16).replace("T", " ")} UTC` : "";
  return wanted?.revised ? `${run.project_key} (revised${when ? ` ${when}` : ""})` : String(run?.project_key ?? "");
}

// The screens of an import, read from the project's repository at the commit
// the import names: every design/<name>.html, design/screens.html first.
// Returns [{ path, html }], path inside the project folder, or [] when none.
export async function readScreens(client, { projectKey, ref, read = readRepoTextFile }) {
  const folder = `projects/${projectKey}/${SCREENS_FOLDER}`;
  const listing = await client.request("GET", `/repos/${client.owner}/${client.repo}/contents/${folder}?ref=${encodeURIComponent(ref)}`, { allowNotFound: true });
  if (!Array.isArray(listing)) return [];
  const paths = screensOrder(listing.filter((entry) => entry?.type === "file").map((entry) => `${SCREENS_FOLDER}/${entry.name}`));
  const documents = [];
  for (const path of paths.slice(0, DESIGN_DOCUMENTS_LIMIT)) {
    const html = await read(client, assertInsideProject(projectKey, `projects/${projectKey}/${path}`), ref);
    if (typeof html === "string") documents.push({ path, html });
  }
  return documents;
}

// The screens an import run names, read again at its commit.
async function importedScreens({ run, readImport }) {
  const wanted = readImportNote(run.note);
  if (!wanted) return { ok: false, error: "this import names no commit to read the screens from" };
  let documents = [];
  try {
    documents = typeof readImport === "function" ? await readImport(run.project_key, wanted.ref) : [];
  } catch (error) {
    return { ok: false, error: `the screens could not be read: ${error instanceof Error ? error.message.slice(0, 200) : "it failed"}` };
  }
  const usable = (Array.isArray(documents) ? documents : []).filter((document) => isScreensPath(document?.path) && typeof document?.html === "string" && document.html.trim());
  if (!usable.length) return { ok: false, error: `no screens were found in ${SCREENS_FOLDER}/ at commit ${wanted.ref.slice(0, 12)}` };
  return { ok: true, ...wanted, documents: usable };
}

// A report as the designer sends it, checked. Returns { ok, report } or { ok: false, error }.
// kind: the run's. An import reports what it imported instead of a design
// document and scripts: { fileKey, imported: [{ path, sha256, nodeIds }] }.
export function checkReport(body, { kind = "first" } = {}) {
  const fail = (error) => ({ ok: false, error });
  if (!body || typeof body !== "object") return fail("the report is not a JSON object");
  const fileKey = String(body.fileKey ?? "");
  if (!FILE_KEY.test(fileKey)) return fail("fileKey is missing or not a Figma file key");
  // The version of the designer's prompt, as the prompt itself states it.
  const promptVersion = typeof body.promptVersion === "string" ? body.promptVersion.trim().slice(0, 60) || null : null;
  if (kind === "import") {
    const imported = Array.isArray(body.imported) ? body.imported : [];
    if (imported.length === 0) return fail("imported is empty: send each document's path, the sha256 of what was sent to Figma, and the node ids Figma answered with");
    if (imported.length > DESIGN_DOCUMENTS_LIMIT) return fail(`at most ${DESIGN_DOCUMENTS_LIMIT} documents`);
    const clean = [];
    for (const [index, entry] of imported.entries()) {
      const path = String(entry?.path ?? "");
      if (!isScreensPath(path)) return fail(`imported ${index + 1}: path is not one of the screens documents (${SCREENS_FOLDER}/<name>.html)`);
      const hash = String(entry?.sha256 ?? "").toLowerCase();
      if (!SHA256.test(hash)) return fail(`imported ${index + 1}: sha256 is missing or not a sha256`);
      const nodeIds = Array.isArray(entry?.nodeIds) ? entry.nodeIds.map(String).filter((id) => /^\d+:\d+$/.test(id)).slice(0, SCREENS_LIMITS.screens) : [];
      // A designer whose prompt does not yet place the journeys document
      // finds no screens in it: the journeys page is then not imported.
      if (nodeIds.length === 0 && isJourneysPath(path)) continue;
      if (nodeIds.length === 0) return fail(`imported ${index + 1}: nodeIds is empty: send the node ids Figma answered with`);
      clean.push({ path, sha256: hash, nodeIds, importedAt: typeof entry?.importedAt === "string" ? entry.importedAt.slice(0, 40) : null });
    }
    return { ok: true, report: { fileKey, fileUrl: `https://www.figma.com/design/${fileKey}`, promptVersion, document: null, scripts: [], imported: clean } };
  }
  const document = String(body.designDocument ?? "");
  if (!document.trim()) return fail("designDocument is empty");
  if (Buffer.byteLength(document) > REPORT_LIMITS.documentBytes) return fail("designDocument is too long");
  const scripts = Array.isArray(body.scripts) ? body.scripts : [];
  if (scripts.length === 0) return fail("scripts is empty: send every script that was run in Figma");
  if (scripts.length > REPORT_LIMITS.scripts) return fail(`at most ${REPORT_LIMITS.scripts} scripts`);
  const clean = [];
  for (const [index, script] of scripts.entries()) {
    const code = String(script?.code ?? "");
    if (!code.trim()) return fail(`script ${index + 1} has no code`);
    if (Buffer.byteLength(code) > REPORT_LIMITS.scriptBytes) return fail(`script ${index + 1} is too long`);
    clean.push({ description: String(script?.description ?? "").slice(0, 500), code, ranAt: typeof script?.ranAt === "string" ? script.ranAt.slice(0, 40) : null });
  }
  return { ok: true, report: { fileKey, fileUrl: `https://www.figma.com/design/${fileKey}`, promptVersion, document, scripts: clean } };
}

// --- Figma, read with Karant's own token ---------------------------------------------

async function figmaGet(path, { token, fetchImpl }) {
  const response = await fetchImpl(`https://api.figma.com${path}`, { headers: { "x-figma-token": token } });
  if (!response.ok) throw new Error(`Figma GET ${path.split("?")[0]} failed (${response.status})`);
  return response.json();
}

// A stable fingerprint of a node tree: the same content gives the same text.
export function nodeFingerprint(node) {
  const sorted = (value) => {
    if (Array.isArray(value)) return value.map(sorted);
    if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])]));
    return value;
  };
  return sha256(JSON.stringify(sorted(node)));
}

// The page each node in a page tree is on, for the given node ids.
function locateNodes(pages, nodes, wanted) {
  const want = new Set(wanted);
  const found = {};
  for (const page of pages) {
    const stack = [nodes?.nodes?.[page.id]?.document ?? null];
    while (stack.length && want.size) {
      const node = stack.pop();
      if (!node || typeof node !== "object") continue;
      if (want.has(node.id)) {
        found[node.id] = page.name;
        want.delete(node.id);
      }
      if (Array.isArray(node.children)) stack.push(...node.children);
    }
  }
  return found;
}

// The file's version, last edit, and one fingerprint per page. locate: node
// ids to find; located then gives the name of the page each one is on.
export async function readFigmaState({ fileKey, token, fetchImpl = fetch, locate = null }) {
  if (!token) throw new Error("FIGMA_TOKEN is not set, so the Figma file cannot be read");
  const file = await figmaGet(`/v1/files/${fileKey}?depth=1`, { token, fetchImpl });
  const pages = (file?.document?.children ?? []).map((page) => ({ id: page.id, name: page.name }));
  const nodes = pages.length ? await figmaGet(`/v1/files/${fileKey}/nodes?ids=${pages.map((page) => encodeURIComponent(page.id)).join(",")}`, { token, fetchImpl }) : { nodes: {} };
  return {
    fileKey,
    name: file?.name ?? null,
    version: String(file?.version ?? ""),
    lastModified: String(file?.lastModified ?? ""),
    pages: pages.map((page) => ({ ...page, sha256: nodeFingerprint(nodes?.nodes?.[page.id]?.document ?? null) })),
    ...(locate ? { located: locateNodes(pages, nodes, locate) } : {}),
  };
}

// The pages that differ between two readings, by name, for the Release check.
export function changedPages(recorded, current) {
  const now = new Map((current?.pages ?? []).map((page) => [page.id, page]));
  const out = [];
  for (const page of recorded?.pages ?? []) {
    const found = now.get(page.id);
    if (!found) out.push({ id: page.id, name: page.name, change: "removed" });
    else if (found.sha256 !== page.sha256) out.push({ id: page.id, name: found.name, change: "edited" });
  }
  const before = new Set((recorded?.pages ?? []).map((page) => page.id));
  for (const page of current?.pages ?? []) if (!before.has(page.id)) out.push({ id: page.id, name: page.name, change: "added" });
  return out;
}

// A check-in from the designer while it works: what it is doing, and the
// Figma file once it has one. A check-in on a run karant.ai had called
// stopped brings it back, unless someone has started it again since.
export const NOTE_LIMIT = 300;
export async function receiveProgress({ store, runId, key, body }) {
  let run = await store.designRun(runId);
  if (!run || !keyMatches(key, run.key_hash)) return { status: 404, body: { error: "no such run" } };
  const note = String(body?.note ?? "").replace(/\s+/g, " ").trim().slice(0, NOTE_LIMIT);
  const fileKey = body?.fileKey == null || body.fileKey === "" ? null : String(body.fileKey);
  if (fileKey !== null && !FILE_KEY.test(fileKey)) return { status: 400, body: { error: "fileKey is not a Figma file key" } };
  if (fileKey && run.figma_file_key && run.figma_file_key !== fileKey) return { status: 400, body: { error: "this run draws in another Figma file" } };
  if (run.status === "disconnected") {
    run = (await store.moveDesignRun(run.id, { from: ["disconnected"], to: "inputs-read", error: "" })) ?? run;
    if (run.status === "inputs-read") log(run, "back", { after: "disconnected" });
  }
  if (!["started", "inputs-read"].includes(run.status)) {
    log(run, "check-in-refused", { status: run.status });
    const why = run.status === "failed" && run.error === "started again" ? "a newer run replaced this one: stop now" : `this run is ${run.status}`;
    return { status: 409, body: { error: why } };
  }
  await store.recordDesignSignal(run.id, { kind: "check-in", note, figmaFileKey: fileKey });
  log(run, "check-in", { note: note.slice(0, 80) || null, file: fileKey });
  return { status: 202, body: { recorded: true } };
}

// Stores a report once, with Karant's own reading of the Figma file. An
// import's report is checked against the screens at its commit, read again
// with readImport (as for runInputs).
export async function receiveReport({ store, runId, key, body, figmaToken, readImport = null, fetchImpl = fetch, now = () => new Date() }) {
  const run = await store.designRun(runId);
  if (!run || !keyMatches(key, run.key_hash)) return { status: 404, body: { error: "no such run" } };
  if (run.status === "reported") return { status: 409, body: { error: "this run has already reported" } };
  // A run noticed as stopped may still report: the design is not thrown away.
  if (!REPORTABLE.includes(run.status)) {
    log(run, "report-refused", { status: run.status });
    return { status: 409, body: { error: `this run is ${run.status}` } };
  }
  const checked = checkReport(body, { kind: run.kind });
  if (!checked.ok) {
    log(run, "report-refused", { reason: checked.error });
    return { status: 400, body: { error: checked.error } };
  }
  let imported = null;
  let importedDocumentPaths = [];
  if (run.kind === "import") {
    const screens = await importedScreens({ run, readImport });
    if (!screens.ok) {
      log(run, "report-refused", { reason: screens.error });
      return { status: 502, body: { error: `the report was not stored: ${screens.error}, so what was imported cannot be checked. Send it again.` } };
    }
    const unchanged = importMatches(screens.documents, checked.report.imported);
    if (!unchanged.ok) {
      log(run, "report-refused", { reason: unchanged.error });
      return { status: 400, body: { error: unchanged.error } };
    }
    importedDocumentPaths = screens.documents.map((document) => document.path);
    imported = { ref: screens.ref, revised: screens.revised, facts: screens.facts, ...(unchanged.journeysImported == null ? {} : { journeysImported: unchanged.journeysImported }) };
  }
  if (run.figma_file_key && run.figma_file_key !== checked.report.fileKey) {
    const error = run.kind === "revision" ? "a revision must edit the project's existing Figma file" : "the report names another Figma file than this run's check-ins";
    log(run, "report-refused", { reason: error });
    return { status: 400, body: { error } };
  }
  let figma;
  let located = {};
  try {
    const locate = (checked.report.imported ?? []).flatMap((entry) => entry.nodeIds);
    ({ located = {}, ...figma } = await readFigmaState({ fileKey: checked.report.fileKey, token: figmaToken, fetchImpl, locate }));
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Figma could not be read";
    log(run, "report-refused", { reason });
    return { status: 502, body: { error: `the report was not stored: ${reason}. Send it again.` } };
  }
  const compliance = designCompliance({ kind: run.kind, report: checked.report, figma, located, documents: imported ? importedDocumentPaths : [] });
  if (!compliance.followed) log(run, "deviations", { rules: compliance.deviations.map((deviation) => deviation.rule) });
  const result = { ...checked.report, ...(imported ? { import: imported } : {}), figma, compliance, readAt: now().toISOString() };
  const moved = await store.moveDesignRun(run.id, { from: [...REPORTABLE], to: "reported", result: JSON.stringify(result), figmaFileKey: checked.report.fileKey });
  if (!moved) return { status: 409, body: { error: "this run has already reported" } };
  log(moved, "reported", { late: run.status === "started" || run.status === "inputs-read" ? null : run.status, version: figma.version, pages: figma.pages.length });
  return { status: 202, body: { stored: true, version: figma.version, pages: figma.pages.length }, run: moved, result };
}

// --- Did the designer follow its instructions? -----------------------------------------
//
// Owner, 2026-12-15: instructions are checked, not trusted. The designer's
// prompt lives on the owner's Claude account (its text is kept in
// docs/routines/karant-designer.md); karant.ai cannot see what it says, so it
// checks what the designer did, from its own reading of the Figma file:
// - prompt-version: the report states the prompt's version, and it is this one;
// - page-missing: a page the instructions require is in the file;
// - document-not-imported: every graded document was imported;
// - frames-missing: every frame the designer reported is in the file;
// - wrong-page: each document's frames are on the page it was given.
// A deviation does not refuse the report: the design is kept and the approval
// card says, first, what was not followed, so the approver decides with it.
export const DESIGNER_PROMPT_VERSION = "karant-designer/2026-12-15";

export function designCompliance({ kind, report, figma, located = {}, documents = [] }) {
  const deviations = [];
  const add = (rule, detail) => deviations.push({ rule, detail });
  if (report.promptVersion !== DESIGNER_PROMPT_VERSION) {
    add("prompt-version", report.promptVersion
      ? `the designer's prompt is version ${report.promptVersion}, not ${DESIGNER_PROMPT_VERSION}`
      : `the designer's prompt states no version, so it is older than ${DESIGNER_PROMPT_VERSION}`);
  }
  const pages = new Set((figma?.pages ?? []).map((page) => page.name));
  if (kind !== "import") {
    for (const name of [SCREENS_PAGE, JOURNEYS_PAGE]) if (!pages.has(name)) add("page-missing", `the Figma file has no "${name}" page`);
  } else {
    const byPath = new Map((report.imported ?? []).map((entry) => [entry.path, entry]));
    for (const path of documents) {
      const page = figmaPlacement(path).page;
      const entry = byPath.get(path);
      if (!entry) {
        add("document-not-imported", `${path} was not imported, so the "${page}" page is not in the file`);
        continue;
      }
      const missing = entry.nodeIds.filter((id) => !located[id]);
      const elsewhere = entry.nodeIds.filter((id) => located[id] && located[id] !== page);
      if (missing.length) add("frames-missing", `${path}: ${missing.length} of ${entry.nodeIds.length} reported frames are not in the Figma file`);
      if (elsewhere.length) add("wrong-page", `${path}: ${elsewhere.length} of ${entry.nodeIds.length} frames are on "${located[elsewhere[0]]}", not on "${page}"`);
    }
  }
  return { promptVersion: DESIGNER_PROMPT_VERSION, reported: report.promptVersion ?? null, followed: deviations.length === 0, deviations };
}

// The approval card's lines for deviations: none when every check passed.
export function complianceLines(compliance) {
  if (!compliance || compliance.followed) return [];
  const shown = compliance.deviations.slice(0, 6).map((deviation) => `- ${deviation.detail}`);
  const more = compliance.deviations.length - shown.length;
  return [`The designer did not follow ${compliance.deviations.length === 1 ? "one of its instructions" : `${compliance.deviations.length} of its instructions`}:`, ...shown, ...(more > 0 ? [`- and ${more} more, in docs/figma/provenance.json`] : [])];
}

// Whether an import sent every graded document, each exactly as it was at
// the import's commit. The journeys document is the one exception: a designer
// whose prompt does not place it yet leaves it out, and the import goes on
// without the "User Journeys & Sitemaps" page (journeysImported: false). The sha256 is what the designer computed of what it
// sent; Figma's own reading of the file is the record of what arrived.
export function importMatches(documents, imported) {
  const expected = new Map(documents.map((document) => [document.path, sha256(document.html)]));
  const seen = new Set();
  for (const entry of imported) {
    if (!expected.has(entry.path)) return { ok: false, error: `${entry.path} is not one of the screens of this import` };
    if (seen.has(entry.path)) return { ok: false, error: `${entry.path} is reported twice` };
    seen.add(entry.path);
    if (expected.get(entry.path) !== entry.sha256) return { ok: false, error: `${entry.path} was changed before it was sent to Figma: its sha256 is not the graded document's. Import the documents exactly as given.` };
  }
  const missing = [...expected.keys()].filter((path) => !seen.has(path) && !isJourneysPath(path));
  if (missing.length) return { ok: false, error: `not imported: ${missing.join(", ")}. Import every document.` };
  const journeys = [...expected.keys()].find(isJourneysPath);
  return { ok: true, journeysImported: journeys ? seen.has(journeys) : null };
}

// The provenance record that goes into the project's repository with the
// design: which Figma file, which version, what each page looked like, and
// which scripts drew it, or, for an import, which documents were imported.
export function provenanceRecord({ projectKey, run, result }) {
  return {
    project: projectKey,
    designRun: run.id,
    kind: run.kind,
    figma: {
      fileKey: result.figma.fileKey,
      url: result.fileUrl,
      name: result.figma.name,
      version: result.figma.version,
      lastModified: result.figma.lastModified,
      readAt: result.readAt,
      pages: result.figma.pages,
    },
    scripts: result.scripts.map((script, index) => ({ file: scriptPath(index), description: script.description, ranAt: script.ranAt, sha256: sha256(script.code) })),
    ...(result.compliance ? { compliance: result.compliance } : {}),
    ...(result.imported
      ? {
          imported: {
            commit: result.import?.ref ?? null,
            revised: result.import?.revised === true,
            selector: SCREEN_SELECTOR,
            journeysSelector: JOURNEYS_SELECTOR,
            ...(result.import?.journeysImported === false ? { journeysPage: "not imported" } : {}),
            documents: result.imported.map((entry) => ({ path: entry.path, page: figmaPlacement(entry.path).page, sha256: entry.sha256, nodeIds: entry.nodeIds, importedAt: entry.importedAt })),
          },
        }
      : {}),
  };
}

export const DESIGN_DOCUMENT = "docs/uiux-design.md";
export const PROVENANCE_FILE = "docs/figma/provenance.json";
export function scriptPath(index) {
  return `docs/figma/scripts/${String(index + 1).padStart(2, "0")}.js`;
}

// The files a design adds to the project's folder, relative to it. An import
// adds only its provenance record: the screens and the design document are
// already in the pull request, as they were graded.
export function designFiles({ projectKey, run, result }) {
  if (run.kind === "import") return [{ path: PROVENANCE_FILE, content: `${JSON.stringify(provenanceRecord({ projectKey, run, result }), null, 2)}\n` }];
  return [
    { path: DESIGN_DOCUMENT, content: result.document.endsWith("\n") ? result.document : `${result.document}\n` },
    { path: PROVENANCE_FILE, content: `${JSON.stringify(provenanceRecord({ projectKey, run, result }), null, 2)}\n` },
    ...result.scripts.map((script, index) => ({ path: scriptPath(index), content: script.code.endsWith("\n") ? script.code : `${script.code}\n` })),
  ];
}

// --- the design's pull request and approval card ---------------------------------

// Owner, 2026-12-06 (plan #347): the commit says which Figma file and which
// version of it the design was made from, what each page looked like, and
// which scripts drew it, so the source of truth can be traced from the
// repository even after the Figma file changes.
export function designCommitMessage({ projectKey, run, result }) {
  const { figma } = result;
  if (run.kind === "import") {
    return [
      `UI/UX design of ${projectKey} imported into Figma version ${figma.version}`,
      "",
      `${result.import?.revised ? "Revised screens" : "Screens"} designed by the uiux agent and graded, from commit ${result.import?.ref ?? "unknown"}, imported into Figma unchanged by design run ${run.id}.`,
      `Figma file: ${result.fileUrl}${figma.name ? ` (${figma.name})` : ""}`,
      `Figma version: ${figma.version}, last edited ${figma.lastModified || "unknown"}, read by Karant at ${result.readAt}`,
      "Pages, as read from Figma (sha256 of each page's content):",
      ...figma.pages.map((page) => `- ${page.name} (${page.id}) ${page.sha256}`),
      "Documents imported, unchanged (sha256 of each as sent to Figma):",
      ...result.imported.map((entry) => `- projects/${projectKey}/${entry.path} ${entry.sha256} (${entry.nodeIds.length} frame${entry.nodeIds.length === 1 ? "" : "s"})`),
      `Provenance record: projects/${projectKey}/${PROVENANCE_FILE}`,
    ].join("\n");
  }
  return [
    `UI/UX design of ${projectKey} from Figma version ${figma.version}`,
    "",
    run.kind === "revision" ? `Revision drawn by design run ${run.id}${run.note ? ` for: ${String(run.note).slice(0, 300)}` : ""}.` : `First design, drawn by design run ${run.id}.`,
    `Figma file: ${result.fileUrl}${figma.name ? ` (${figma.name})` : ""}`,
    `Figma version: ${figma.version}, last edited ${figma.lastModified || "unknown"}, read by Karant at ${result.readAt}`,
    "Pages, as read from Figma (sha256 of each page's content):",
    ...figma.pages.map((page) => `- ${page.name} (${page.id}) ${page.sha256}`),
    "Scripts run in Figma to draw it, in order:",
    ...result.scripts.map((script, index) => `- projects/${projectKey}/${scriptPath(index)}${script.description ? `: ${script.description.slice(0, 120)}` : ""}`),
    `Provenance record: projects/${projectKey}/${PROVENANCE_FILE}`,
  ].join("\n");
}

// The facts on the approval card, one per line.
export function designGateSummary({ run, result }) {
  const { figma } = result;
  const names = figma.pages.map((page) => page.name).join(", ");
  if (run.kind === "import") {
    const frames = result.imported.reduce((sum, entry) => sum + entry.nodeIds.length, 0);
    return [
      ...complianceLines(result.compliance),
      ...(result.import?.facts ?? []),
      `Imported into Figma unchanged from commit ${String(result.import?.ref ?? "").slice(0, 7)}: ${result.imported.length} document${result.imported.length === 1 ? "" : "s"}, ${frames} frame${frames === 1 ? "" : "s"}`,
      !result.compliance && result.import?.journeysImported === false ? `The "${JOURNEYS_PAGE}" page was not imported: the designer's prompt does not place it yet` : null,
      `Figma version ${figma.version}${figma.lastModified ? `, last edited ${figma.lastModified}` : ""}`,
      "Approve merges the design. Release checks that the Figma pages have not changed since.",
    ].filter(Boolean).join("\n");
  }
  return [
    ...complianceLines(result.compliance),
    run.kind === "revision" && run.note ? `Revised for: ${String(run.note).slice(0, 300)}` : null,
    `Figma version ${figma.version}${figma.lastModified ? `, last edited ${figma.lastModified}` : ""}`,
    `${figma.pages.length} page${figma.pages.length === 1 ? "" : "s"}${names ? `: ${names.slice(0, 300)}` : ""}`,
    `${result.scripts.length} Figma script${result.scripts.length === 1 ? "" : "s"} and the provenance record are kept with the design`,
    "Approve merges the design. Release checks that these pages have not changed since.",
  ].filter(Boolean).join("\n");
}

export const FIGMA_LINK_LABEL = "Open in Figma";

// Puts a reported design in the project's repository: one uiux/<id>/<stamp>
// pull request per design, and a revision adds a commit to it (CD-029).
// Returns the pull request and its approval card.
export async function openDesignPullRequest(client, { projectKey, baseBranch, stamp, run, result, commit = commitToStepRun }) {
  const files = designFiles({ projectKey, run, result }).map((file) => ({ path: assertInsideProject(projectKey, `projects/${projectKey}/${file.path}`), content: file.content }));
  const opened = await commit(client, {
    branchPrefix: `uiux/${projectKey}/`,
    branch: `uiux/${projectKey}/${stamp}`,
    baseBranch,
    message: designCommitMessage({ projectKey, run, result }),
    files,
    title: `UI/UX design of ${projectKey}`,
    body: designPullRequestBody({ projectKey, run, result }),
  });
  let card = renderGateCard({
    projectId: projectKey,
    stage: "uiux",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: designGateSummary({ run, result }),
    summary: run.kind === "import"
      ? "Eve agents designed the screens from the approved specification and graders scored them; the designer imported them into Figma unchanged. Open them in Figma and read the design document, then decide below. Request revision sends your note to the UI/UX agent, which designs the screens again; the new version is imported into a new Figma file."
      : "The designer drew the screens in Figma. Open them in Figma and read the design document, then decide below. Request revision sends your note to the designer, who edits the same file.",
  });
  card = withCardLink(card, { label: FIGMA_LINK_LABEL, url: result.fileUrl });
  return { ...opened, card };
}

function designPullRequestBody({ projectKey, run, result }) {
  if (run.kind === "import") {
    return [
      `The UI/UX design of \`${projectKey}\`, designed by the uiux agent, graded, and imported into Figma unchanged: ${result.fileUrl}`,
      "",
      `- \`projects/${projectKey}/${SCREENS_FOLDER}/\`: the screens documents, as graded and imported`,
      `- \`projects/${projectKey}/${DESIGN_DOCUMENT}\`: the design document`,
      `- \`projects/${projectKey}/docs/uiux-grading.md\`: the grading record`,
      `- \`projects/${projectKey}/${PROVENANCE_FILE}\`: the Figma file, version and page fingerprints, and the sha256 of each document imported`,
      "",
      "The decision is made on the approval card in Slack. This pull request does not merge itself.",
    ].join("\n");
  }
  return [
    `The UI/UX design of \`${projectKey}\`, drawn in Figma: ${result.fileUrl}`,
    "",
    `- \`projects/${projectKey}/${DESIGN_DOCUMENT}\`: the design document`,
    `- \`projects/${projectKey}/${PROVENANCE_FILE}\`: the Figma file, version and page fingerprints it was made from`,
    `- \`projects/${projectKey}/docs/figma/scripts/\`: the scripts run in Figma to draw it`,
    "",
    "The decision is made on the approval card in Slack. This pull request does not merge itself.",
  ].join("\n");
}

// After a report: the design goes into the project's repository and its
// approval card into the project's thread. deliver is deliverPhaseOutput
// with the thread's helpers already given.
export function designStamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export async function handOverDesign({ run, result, createClient, post, deliver, now = () => new Date(), open = openDesignPullRequest }) {
  const client = await createClient(run.project_key);
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  const opened = await open(client, { projectKey: run.project_key, baseBranch: repository?.default_branch ?? "main", stamp: designStamp(now()), run, result });
  const actor = run.started_by && run.workspace_id ? { userId: run.started_by, teamId: run.workspace_id, channelId: run.channel_id, threadTs: run.thread_ts } : null;
  await deliver({ cards: [opened.card], threadTs: run.thread_ts, post, actor });
  return opened;
}

// Request revision on a design card starts the designer again on the same
// Figma file, with the reviewer's words as its note. Its report adds a
// commit to the same pull request, and a new card follows.
export async function reviseDesignRun({ store, settings, decision, channelId = "", threadTs = "", post, startRun = startDesignRun, now = Date.now }) {
  const projectKey = String(decision?.projectId ?? "");
  const note = String(decision?.reason ?? "").trim();
  if (!store || !settings) {
    await post({ text: "The revision is recorded, but the designer is not set up on this platform, so nobody was started to make it." });
    return { status: "no-designer" };
  }
  const latest = await store.latestDesignRun(projectKey);
  if (!latest?.figma_file_key) {
    await post({ text: `The revision is recorded, but no Figma file is recorded for \`${projectKey}\`, so the designer has nothing to edit.` });
    return { status: "no-design" };
  }
  if (["started", "inputs-read"].includes(latest.status) && !runTimedOut(latest, now())) return { status: "running", run: latest };
  const actor = String(decision?.decidedBy ?? "").match(/^slack:[^:\s]+:([UW][A-Z0-9]+)$/);
  let run;
  try {
    run = await startRun({
      store,
      settings,
      projectKey,
      kind: "revision",
      note,
      figmaFileKey: latest.figma_file_key,
      threadTs: latest.thread_ts || threadTs || "",
      channelId: latest.channel_id || channelId || "",
      workspaceId: latest.workspace_id || "",
      startedBy: actor ? actor[1] : latest.started_by || "",
    });
  } catch (error) {
    await post({ text: `The revision is recorded, but the designer could not be started: ${error instanceof Error ? error.message.slice(0, 200) : "it failed"}. karant.ai tries again in a few minutes.` });
    return { status: "failed" };
  }
  const sent = await post({ text: `The revision went to the designer, who edits the same <https://www.figma.com/design/${latest.figma_file_key}|Figma file>. A new approval card follows when it reports.` });
  // That message becomes the run's status message (watchDesignRuns).
  if (sent?.ts) await store.setDesignStatus(run.id, { ts: sent.ts });
  return { status: "sent", run };
}

// Release of a UI/UX project (plan #347): the Figma file is read again and
// compared, page by page, with the provenance record that was approved with
// the design. files: the project's files, as Release loaded them. Returns
// what was read, and the pages that changed, or { error }.
export async function figmaAtDelivery({ projectId, files, token, fetchImpl = fetch, now = () => new Date() }) {
  let recorded;
  try {
    recorded = JSON.parse(files?.[`projects/${projectId}/${PROVENANCE_FILE}`] ?? "");
  } catch {
    return { error: `${PROVENANCE_FILE} is missing or not JSON, so the approved Figma pages are not known` };
  }
  const fileKey = String(recorded?.figma?.fileKey ?? "");
  if (!FILE_KEY.test(fileKey)) return { error: `${PROVENANCE_FILE} names no Figma file` };
  let current;
  try {
    current = await readFigmaState({ fileKey, token, fetchImpl });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Figma could not be read" };
  }
  return {
    fileKey,
    url: recorded.figma.url || `https://www.figma.com/design/${fileKey}`,
    approvedVersion: String(recorded.figma.version ?? ""),
    currentVersion: current.version,
    lastModified: current.lastModified,
    readAt: now().toISOString(),
    pages: current.pages,
    changed: changedPages(recorded.figma, current),
  };
}

// --- signs of life: active, quiet, stopped ---------------------------------------------

export const DESIGN_RESTART = "design_restart";

const ms = (value) => {
  const at = Date.parse(String(value ?? ""));
  return Number.isFinite(at) ? at : null;
};
// A time as Slack shows it, in the reader's own time zone.
const slackTime = (at) => `<!date^${Math.floor(at / 1000)}^{time}|${new Date(at).toISOString().slice(11, 16)} UTC>`;

// Where an open run is, at a moment:
//   "starting"      started, inputs not read yet, within notStartedMs
//   "not-started"   inputs never read within notStartedMs
//   "active"        a sign of life within quietMs
//   "quiet"         no sign of life for quietMs to disconnectedMs
//   "disconnected"  no sign of life for longer than disconnectedMs
//   "over-time"     running longer than maxMs, signs of life or not
export function livenessOf(run, now = Date.now(), limits = LIVENESS) {
  const started = ms(run?.started_at) ?? now;
  const last = Math.max(started, ms(run?.last_signal_at) ?? 0);
  if (now - started > limits.maxMs) return { state: "over-time", started, last };
  if (run?.status === "started") return { state: now - started > limits.notStartedMs ? "not-started" : "starting", started, last };
  if (now - last > limits.disconnectedMs) return { state: "disconnected", started, last };
  if (now - last > limits.quietMs) return { state: "quiet", started, last };
  return { state: "active", started, last };
}

// The run's status message, kept in its thread and edited in place. It only
// changes when something happened, so the times in it are fixed points.
export function designStatusText(run, liveness, limits = LIVENESS) {
  const { state, started, last } = liveness;
  const what = run.kind === "revision" ? "UI/UX design revision" : run.kind === "import" ? "UI/UX design import into Figma" : "UI/UX design";
  if (state === "starting") {
    return run.auto_restart
      ? `:hourglass_flowing_sand: ${what}: the designer did not start the first time, so karant.ai asked it once more at ${slackTime(started)}. Waiting for it to start.`
      : `:hourglass_flowing_sand: ${what}: waiting for the designer to start (asked at ${slackTime(started)}).`;
  }
  const latest = run.progress_note ? ` Latest: ${run.progress_note}.` : "";
  const sign = `${slackTime(last)}${run.last_signal_kind ? ` (${run.last_signal_kind})` : ""}`;
  if (state === "active") return `:art: ${what}: the designer is working.${latest} Last sign of life ${sign}.`;
  if (state === "quiet") return `:hourglass: ${what}: no news from the designer since ${sign}.${latest} Still waiting; with no sign of life by ${slackTime(last + limits.disconnectedMs)}, karant.ai calls it stopped.`;
  return null;
}

const REASONS = Object.freeze({
  "not-started": "the designer never started: nothing was read 5 minutes after the request",
  "not-started-again": "the designer never started, twice. An admin has to check the Karant designer task first (its Figma connector and its API start key): starting it again before that fails the same way",
  disconnected: "the designer stopped responding: no sign of life for 15 minutes",
  "over-time": "the designer has worked for 60 minutes without finishing",
});

// A notice that the run stopped, with a way to start it again. A design
// that still arrives is used.
// started: false for a run the designer never received, where no late
// design can arrive.
export function stoppedRunNotice(run, reason, { started = true } = {}) {
  const why = String(REASONS[reason] ?? reason).replace(/\.$/, "");
  const text = started
    ? `UI/UX design for \`${run.project_key}\` stopped: ${why}. A design that still arrives is used. Anyone on the project can press Start the design again.`
    : `UI/UX design for \`${run.project_key}\` did not start: ${why}. The project exists. Once the cause is fixed, press Start the design again.`;
  return {
    text,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `:large_orange_circle: ${text}` } },
      { type: "actions", block_id: "design_restart", elements: [{ type: "button", action_id: DESIGN_RESTART, text: { type: "plain_text", text: "Start the design again" }, value: JSON.stringify({ run: run.id, project: run.project_key }) }] },
    ],
  };
}

// The Figma file's last edit, read with karant.ai's own token. The first
// reading is only a starting point; a later change is a sign of life.
async function lookAtFigma({ store, run, token, fetchImpl }) {
  if (!token || !run.figma_file_key || run.status !== "inputs-read") return run;
  let lastModified;
  try {
    const file = await figmaGet(`/v1/files/${run.figma_file_key}?depth=1`, { token, fetchImpl });
    lastModified = String(file?.lastModified ?? "");
  } catch (error) {
    log(run, "figma-unreadable", { reason: error instanceof Error ? error.message : "failed" });
    return run;
  }
  if (!lastModified || lastModified === run.figma_last_modified) return run;
  const first = !run.figma_last_modified;
  const updated = await store.recordDesignSignal(run.id, { kind: "Figma edited", figmaLastModified: lastModified, signal: !first });
  if (!first) log(run, "figma-edited", { at: lastModified });
  return updated ?? run;
}

// The phase watch, every 2 minutes: each open run is read for signs of life,
// its status message follows, and a run that stopped is said once.
//   post(run, payload) -> { ts }      posts in the run's thread
//   edit(run, ts, payload)            edits a message there
//   restart(run) -> new run           starts a run that never started once more
export async function watchDesignRuns({ store, post, edit, restart = null, figmaToken = null, fetchImpl = fetch, now = Date.now(), limits = LIVENESS }) {
  const changes = [];
  for (const open of await store.openDesignRuns()) {
    const run = await lookAtFigma({ store, run: open, token: figmaToken, fetchImpl });
    const liveness = livenessOf(run, now, limits);
    const stopped = { "not-started": "not-started", disconnected: "disconnected", "over-time": "timed-out" }[liveness.state];
    if (stopped) {
      const moved = await store.moveDesignRun(run.id, { from: ["started", "inputs-read"], to: stopped, error: REASONS[liveness.state] });
      if (!moved) continue;
      log(run, "stopped", { state: liveness.state, lastSign: new Date(liveness.last).toISOString() });
      changes.push({ run: run.id, state: liveness.state });
      if (!run.thread_ts || !run.channel_id) continue;
      // Issue #376: the run's one status message becomes what happened, so a
      // stop is never a second message beside it.
      const show = (payload) => (run.status_ts ? Promise.resolve(edit(run, run.status_ts, payload)).then(() => ({ ts: run.status_ts })) : Promise.resolve(post(run, payload))).catch(() => null);
      // Owner, 2026-12-07: a run that never started is started once more by
      // itself; nothing was drawn, so nothing is lost. Anything else waits
      // for a person.
      if (liveness.state === "not-started" && !run.auto_restart && typeof restart === "function") {
        try {
          const again = await restart(moved);
          log(again, "auto-restarted", { from: run.id });
          const startedAgain = ms(again.started_at) ?? now;
          const text = designStatusText({ ...again, auto_restart: true }, { state: "starting", started: startedAgain, last: startedAgain }, limits);
          const shown = await show({ text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] });
          await store.setDesignStatus(again.id, { ts: shown?.ts ?? null, text });
          continue;
        } catch (error) {
          log(run, "auto-restart-failed", { reason: error instanceof Error ? error.message : "failed" });
        }
      }
      const reason = liveness.state === "not-started" && run.auto_restart ? "not-started-again" : liveness.state;
      await show(stoppedRunNotice(run, reason));
      continue;
    }
    const text = designStatusText(run, liveness, limits);
    if (!text || text === run.status_text || !run.thread_ts || !run.channel_id) continue;
    if (liveness.state !== "starting" || run.status_text) log(run, "state", { state: liveness.state });
    changes.push({ run: run.id, state: liveness.state });
    const payload = { text, blocks: [{ type: "context", elements: [{ type: "mrkdwn", text }] }] };
    if (run.status_ts) {
      await Promise.resolve(edit(run, run.status_ts, payload)).catch(() => undefined);
      await store.setDesignStatus(run.id, { text });
    } else {
      const sent = await Promise.resolve(post(run, payload)).catch(() => null);
      await store.setDesignStatus(run.id, { ts: sent?.ts ?? null, text });
    }
  }
  return changes;
}

// What a click on Start the design again means, or null.
export function restartAction(action) {
  if (action?.actionId !== DESIGN_RESTART) return null;
  try {
    const value = JSON.parse(String(action.value ?? ""));
    return typeof value?.run === "string" && typeof value?.project === "string" ? { run: value.run, project: value.project } : null;
  } catch {
    return null;
  }
}

export const RESTARTABLE = Object.freeze(["timed-out", "failed", "disconnected", "not-started"]);

// Starts the same run again: the same kind, note and Figma file. An import
// starts again into a new Figma file, so frames the stopped run may already
// have imported are never imported twice into one file. Only the newest run
// of the project can be started again, and only once it stopped, so two
// clicks never start two designers. auto: the watch's one restart of a run
// that never started.
export async function restartDesignRun({ store, settings, runId, startedBy = "", auto = false, fetchImpl = fetch, random = randomBytes }) {
  const run = await store.designRun(runId);
  if (!run) throw new Error("this design run is not known");
  const latest = await store.latestDesignRun(run.project_key);
  if (latest?.id !== run.id) throw new Error("a newer design run has started since; its result is posted in this thread");
  if (!RESTARTABLE.includes(run.status)) throw new Error(`this design run is ${run.status}, so it is not started again`);
  const claimed = await store.moveDesignRun(run.id, { from: [...RESTARTABLE], to: "failed", error: "started again" });
  if (!claimed) throw new Error("this design run was just started again");
  log(run, "restart", { by: auto ? "karant.ai" : startedBy || null, was: run.status });
  return startDesignRun({ store, settings, projectKey: run.project_key, kind: run.kind, note: run.note, figmaFileKey: run.kind === "import" ? "" : run.figma_file_key, threadTs: run.thread_ts, channelId: run.channel_id, workspaceId: run.workspace_id, startedBy: startedBy || run.started_by, autoRestart: auto, fetchImpl, random });
}

// Whether a run has been silent too long.
export function runTimedOut(run, now = Date.now()) {
  return ["started", "inputs-read"].includes(run?.status) && now - new Date(run.started_at).getTime() > DESIGN_TIMEOUT_MS;
}
