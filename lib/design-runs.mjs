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
// This file talks to the platform's database through the store, to Claude
// Code and to Figma through the fetch it is given.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { assertInsideProject, commitToStepRun } from "./github.mjs";
import { PHASE_REQUEST_URL } from "./orchestrator.mjs";
import { renderGateCard, withCardLink } from "./slack-gate.mjs";

export const DESIGN_PATH = "/eve/v1/design/runs";
// How long a run may stay silent before its status says it may have stopped.
export const DESIGN_TIMEOUT_MS = 30 * 60 * 1000;
// What a report may hold, at most.
export const REPORT_LIMITS = Object.freeze({ bytes: 1_000_000, scripts: 50, scriptBytes: 50_000, documentBytes: 200_000 });

const ROUTINE_BETA = "experimental-cc-routine-2026-04-01";
const FILE_KEY = /^[0-9A-Za-z]{22,128}$/;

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
  const token = String(env.KARANT_DESIGNER_TOKEN ?? "").trim();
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

// The bearer key of a request, or null.
export function bearerKey(request) {
  const match = String(request?.headers?.get?.("authorization") ?? "").match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

// The message the designer is started with. It names where to read the run
// and where to report; the designer's own instructions say what to do with
// them. Nothing in it is secret except the key, which works for this run only.
export function startText({ runId, key, base, projectKey, kind }) {
  return [
    `Karant design run ${runId} for project ${projectKey} (${kind}).`,
    `Inputs: GET ${base}${DESIGN_PATH}/${runId}/inputs`,
    `Report: POST ${base}${DESIGN_PATH}/${runId}/report`,
    `Run key (send as "Authorization: Bearer <key>" on both): ${key}`,
  ].join("\n");
}

// Starts the designer once. Returns { sessionUrl } or throws.
export async function fireDesigner({ settings, text, fetchImpl = fetch }) {
  const response = await fetchImpl(`https://api.anthropic.com/v1/claude_code/routines/${settings.task}/fire`, {
    method: "POST",
    headers: { authorization: `Bearer ${settings.token}`, "anthropic-beta": ROUTINE_BETA, "content-type": "application/json" },
    body: JSON.stringify({ text }),
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) throw new Error(`the designer could not be started (${response.status})`);
  return { sessionUrl: typeof body?.claude_code_session_url === "string" ? body.claude_code_session_url : "" };
}

// Records a run and starts the designer. A failed start is recorded as such.
//   kind      "first" or "revision"; note: the reviewer's words on a revision
//   figmaFileKey  the project's file, once a first run made one
export async function startDesignRun({ store, settings, projectKey, kind = "first", note = "", figmaFileKey = "", threadTs = "", channelId = "", workspaceId = "", startedBy = "", fetchImpl = fetch, random = randomBytes }) {
  if (!settings) throw new Error("the designer is not set up: KARANT_DESIGNER_TASK and KARANT_DESIGNER_TOKEN are missing");
  if (!["first", "revision"].includes(kind)) throw new Error(`unknown design run kind: ${kind}`);
  if (kind === "revision" && !FILE_KEY.test(figmaFileKey)) throw new Error("a revision needs the project's Figma file");
  const { key, hash } = newRunKey(random);
  const run = await store.createDesignRun({ projectKey, threadTs, channelId, workspaceId, kind, note, figmaFileKey, keyHash: hash, startedBy });
  try {
    const fired = await fireDesigner({ settings, text: startText({ runId: run.id, key, base: settings.base, projectKey, kind }), fetchImpl });
    return (await store.moveDesignRun(run.id, { from: ["started"], to: "started", sessionUrl: fired.sessionUrl })) ?? run;
  } catch (error) {
    await store.moveDesignRun(run.id, { from: ["started"], to: "failed", error: error instanceof Error ? error.message : "failed" });
    throw error;
  }
}

// What a run's key may read: the brief, the reviewer's note, and where to
// draw. readBrief(projectKey) -> text | null.
export async function runInputs({ store, runId, key, readBrief, figma = {} }) {
  const run = await store.designRun(runId);
  if (!run || !keyMatches(key, run.key_hash)) return { status: 404, body: { error: "no such run" } };
  if (!["started", "inputs-read"].includes(run.status)) return { status: 409, body: { error: `this run is ${run.status}` } };
  const brief = await readBrief(run.project_key);
  if (!brief) return { status: 409, body: { error: "the project's brief could not be read" } };
  await store.moveDesignRun(run.id, { from: ["started"], to: "inputs-read" });
  return {
    status: 200,
    body: {
      run: run.id,
      project: run.project_key,
      kind: run.kind,
      brief,
      note: run.note || null,
      figma: { fileKey: run.figma_file_key || null, fileName: run.project_key, planKey: figma.planKey ?? null, projectId: figma.projectId ?? null },
    },
  };
}

// A report as the designer sends it, checked. Returns { ok, report } or { ok: false, error }.
export function checkReport(body) {
  const fail = (error) => ({ ok: false, error });
  if (!body || typeof body !== "object") return fail("the report is not a JSON object");
  const fileKey = String(body.fileKey ?? "");
  if (!FILE_KEY.test(fileKey)) return fail("fileKey is missing or not a Figma file key");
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
  return { ok: true, report: { fileKey, fileUrl: `https://www.figma.com/design/${fileKey}`, document, scripts: clean } };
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

// The file's version, last edit, and one fingerprint per page.
export async function readFigmaState({ fileKey, token, fetchImpl = fetch }) {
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

// Stores a report once, with Karant's own reading of the Figma file.
export async function receiveReport({ store, runId, key, body, figmaToken, fetchImpl = fetch, now = () => new Date() }) {
  const run = await store.designRun(runId);
  if (!run || !keyMatches(key, run.key_hash)) return { status: 404, body: { error: "no such run" } };
  if (run.status === "reported") return { status: 409, body: { error: "this run has already reported" } };
  // A run noticed as silent may still report: the design is not thrown away.
  if (!["started", "inputs-read", "timed-out"].includes(run.status)) return { status: 409, body: { error: `this run is ${run.status}` } };
  const checked = checkReport(body);
  if (!checked.ok) return { status: 400, body: { error: checked.error } };
  if (run.figma_file_key && run.figma_file_key !== checked.report.fileKey) return { status: 400, body: { error: "a revision must edit the project's existing Figma file" } };
  let figma;
  try {
    figma = await readFigmaState({ fileKey: checked.report.fileKey, token: figmaToken, fetchImpl });
  } catch (error) {
    return { status: 502, body: { error: `the report was not stored: ${error instanceof Error ? error.message : "Figma could not be read"}. Send it again.` } };
  }
  const result = { ...checked.report, figma, readAt: now().toISOString() };
  const moved = await store.moveDesignRun(run.id, { from: ["started", "inputs-read", "timed-out"], to: "reported", result: JSON.stringify(result), figmaFileKey: checked.report.fileKey });
  if (!moved) return { status: 409, body: { error: "this run has already reported" } };
  return { status: 202, body: { stored: true, version: figma.version, pages: figma.pages.length }, run: moved, result };
}

// The provenance record that goes into the project's repository with the
// design: which Figma file, which version, what each page looked like, and
// which scripts drew it.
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
  };
}

export const DESIGN_DOCUMENT = "docs/uiux-design.md";
export const PROVENANCE_FILE = "docs/figma/provenance.json";
export function scriptPath(index) {
  return `docs/figma/scripts/${String(index + 1).padStart(2, "0")}.js`;
}

// The files a design adds to the project's folder, relative to it.
export function designFiles({ projectKey, run, result }) {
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
  return [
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
    body: [
      `The UI/UX design of \`${projectKey}\`, drawn in Figma: ${result.fileUrl}`,
      "",
      `- \`projects/${projectKey}/${DESIGN_DOCUMENT}\`: the design document`,
      `- \`projects/${projectKey}/${PROVENANCE_FILE}\`: the Figma file, version and page fingerprints it was made from`,
      `- \`projects/${projectKey}/docs/figma/scripts/\`: the scripts run in Figma to draw it`,
      "",
      "The decision is made on the approval card in Slack. This pull request does not merge itself.",
    ].join("\n"),
  });
  let card = renderGateCard({
    projectId: projectKey,
    stage: "uiux",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: designGateSummary({ run, result }),
    summary: `The designer drew the screens in Figma. Open them in Figma and read the design document, then decide below. Request revision sends your note to the designer, who edits the same file.`,
  });
  card = withCardLink(card, { label: FIGMA_LINK_LABEL, url: result.fileUrl });
  return { ...opened, card };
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
  await post({ text: `The revision went to the designer, who edits the same <https://www.figma.com/design/${latest.figma_file_key}|Figma file>. A new approval card follows when it reports.` });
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

// --- a run that stays silent ----------------------------------------------------------

export const DESIGN_RESTART = "design_restart";

// What the project's thread says about a run that sent nothing back.
export function silentRunNotice(run) {
  const text = `UI/UX design for \`${run.project_key}\` may have stopped: the designer sent nothing back in 30 minutes. A result that still arrives is used. To try again, press Start the design again.`;
  return {
    text,
    blocks: [
      { type: "section", text: { type: "mrkdwn", text: `:large_orange_circle: ${text}` } },
      { type: "actions", block_id: "design_restart", elements: [{ type: "button", action_id: DESIGN_RESTART, text: { type: "plain_text", text: "Start the design again" }, value: JSON.stringify({ run: run.id, project: run.project_key }) }] },
    ],
  };
}

// Marks the runs that stayed silent too long, once each, and tells their
// threads. post(run, payload) posts in the run's thread.
export async function noticeSilentRuns({ store, post, now = Date.now() }) {
  const noticed = [];
  for (const run of await store.silentDesignRuns(new Date(now - DESIGN_TIMEOUT_MS).toISOString())) {
    const moved = await store.moveDesignRun(run.id, { from: ["started", "inputs-read"], to: "timed-out", error: "no report in 30 minutes" });
    if (!moved) continue;
    noticed.push(moved);
    if (moved.thread_ts && moved.channel_id) await Promise.resolve(post(moved, silentRunNotice(moved))).catch(() => undefined);
  }
  return noticed;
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

// Starts the same run again: the same kind, note and Figma file. Only the
// newest run of the project can be started again, and only once it is
// silent or failed, so two clicks never start two designers.
export async function restartDesignRun({ store, settings, runId, startedBy = "", fetchImpl = fetch, random = randomBytes }) {
  const run = await store.designRun(runId);
  if (!run) throw new Error("this design run is not known");
  const latest = await store.latestDesignRun(run.project_key);
  if (latest?.id !== run.id) throw new Error("a newer design run has started since; its result is posted in this thread");
  if (!["timed-out", "failed"].includes(run.status)) throw new Error(`this design run is ${run.status}, so it is not started again`);
  const claimed = await store.moveDesignRun(run.id, { from: ["timed-out", "failed"], to: "failed", error: "started again" });
  if (!claimed) throw new Error("this design run was just started again");
  return startDesignRun({ store, settings, projectKey: run.project_key, kind: run.kind, note: run.note, figmaFileKey: run.figma_file_key, threadTs: run.thread_ts, channelId: run.channel_id, workspaceId: run.workspace_id, startedBy, fetchImpl, random });
}

// Whether a run has been silent too long.
export function runTimedOut(run, now = Date.now()) {
  return ["started", "inputs-read"].includes(run?.status) && now - new Date(run.started_at).getTime() > DESIGN_TIMEOUT_MS;
}
