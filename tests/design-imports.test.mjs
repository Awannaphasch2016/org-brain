// Owner, 2026-12-09 (UI/UX v2): the screens eve agents designed and graders
// scored are imported into Figma unchanged by the designer, in a design run
// of kind "import". Karant hands it the screens at one commit of the step's
// pull request, checks that what it sent is exactly those documents, reads
// the new Figma file itself, and records the import beside the screens.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  checkReport, designCommitMessage, designCompliance, DESIGNER_PROMPT_VERSION, designFiles, designGateSummary, designStatusText, FIGMA_LINK_LABEL, importFileName, importMatches, importNote,
  newRunKey, openDesignPullRequest, PROVENANCE_FILE, provenanceRecord, readImportNote, readScreens, receiveReport, restartDesignRun, runInputs, startDesignRun,
} from "../lib/design-runs.mjs";
import { forwardedSlackPrincipal, slackPlaceFromAuth } from "../lib/phase-actor.mjs";
import { assertUiuxPath, figmaPlacement, JOURNEYS_PAGE, journeysProblems, screensFolderProblems, screensOrder, screensProblems } from "../lib/uiux-step.mjs";
import { platformFixture } from "./platform-harness.mjs";

const FILE = "KWpHnNk3aSqidbvzvc61M3";
const REF = "a".repeat(40);
const sha256 = (text) => createHash("sha256").update(String(text), "utf8").digest("hex");
const settings = { task: "trig_0123abc", token: "start-key", base: "https://karant.example", figmaToken: "figma-token" };

const screen = (name, width, body = "<h1>Pick a time</h1>") => `<section class="screen" aria-label="${name}" data-width="${width}">${body}</section>`;
const doc = (title, ...screens) => `<!doctype html>\n<html><head><title>${title}</title><style>section.screen[data-width="390"] { width: 390px } section.screen[data-width="1280"] { width: 1280px }</style></head>\n<body>\n${screens.join("\n")}\n</body></html>\n`;
const SCREENS = doc("Booking page screens", screen("Booking – phone", 390), screen("Booking – desktop", 1280));
const STATES = doc("Booking page states", screen("Booking – error – phone", 390, "<p>That time was just taken. Pick another.</p>"));
const part = (name, kind) => `<section class="journeys" aria-label="${name}" data-part="${kind}" data-width="1440"><h2>${name}</h2></section>`;
const JOURNEYS_DOC = doc("Booking page journeys", part("Journeys", "journeys"), part("J1 · Book a cut", "journey-sitemap"), part("Sitemap", "sitemap"), part("Shared pieces", "shared"));
const DOCUMENTS = [{ path: "design/screens.html", html: SCREENS }, { path: "design/states.html", html: STATES }];
const readImport = async (project, ref) => (project === "booking-page" && ref === REF ? DOCUMENTS : []);

// Figma's interface and Claude Code's start address, in memory.
// figmaPages: the file's pages, each { id, name, children } (frames with ids).
function services({ figmaPages = null } = {}) {
  const calls = [];
  const pages = figmaPages ?? [{ id: "0:1", name: "Screens", children: [{ id: "8:8", name: "Section - Booking – phone (Booking page screens)" }, { id: "9:8" }, { id: "10:8" }] }];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const respond = (status, body) => ({ ok: status < 400, status, json: async () => body });
    if (String(url).startsWith("https://api.anthropic.com/")) return respond(200, { claude_code_session_url: "https://claude.ai/code/session_2" });
    if (/\/v1\/files\/[^/]+\?depth=1$/.test(url)) return respond(200, { name: "booking-page", version: "77", lastModified: "2026-12-09T10:04:00Z", document: { children: pages.map((page) => ({ id: page.id, name: page.name })) } });
    if (/\/v1\/files\/[^/]+\/nodes\?ids=/.test(url)) return respond(200, { nodes: Object.fromEntries(pages.map((page) => [page.id, { document: page }])) });
    return respond(404, {});
  };
  return { calls, fetchImpl };
}

const imported = (overrides = {}) => [
  { path: "design/screens.html", sha256: sha256(SCREENS), nodeIds: ["8:8", "9:8"], importedAt: "2026-12-09T10:03:00Z" },
  { path: "design/states.html", sha256: sha256(STATES), nodeIds: ["10:8"] },
].map((entry) => ({ ...entry, ...(overrides[entry.path] ?? {}) }));

test("a screens document Figma can import as it is, and what keeps one from it", () => {
  assert.deepEqual(screensProblems(SCREENS), []);
  assert.deepEqual(screensFolderProblems({ "design/screens.html": SCREENS, "design/states.html": STATES, "design/journeys.html": JOURNEYS_DOC }), []);
  assert.match(screensFolderProblems({ "design/screens.html": SCREENS }).join(), /design\/journeys\.html is missing/);
  const with_ = (extra) => SCREENS.replace("</body>", `${extra}</body>`);
  const one = (html) => screensProblems(html);
  assert.match(one(with_("<script>alert(1)</script>")).join(), /has a <script>/);
  assert.match(one(with_('<link rel="stylesheet" href="x.css">')).join(), /loads a stylesheet/);
  assert.match(one(SCREENS.replace("<style>", "<style>@import url(x.css);")).join(), /loads a stylesheet/);
  assert.match(one(with_('<img src="https://example.com/a.png" alt="">')).join(), /loads a file \(src="https:\/\/example\.com\/a\.png"\)/);
  assert.match(one(with_('<img src="logo.png" alt="">')).join(), /inline it as SVG or a data: URL/, "a file beside the document is not imported either");
  assert.deepEqual(one(with_('<img src="data:image/png;base64,AAAA" alt="">')), [], "a data: URL is inline");
  assert.match(one(SCREENS.replace("<style>", "<style>body { background: url(https://example.com/bg.png) }")).join(), /in its CSS/);
  assert.match(one(with_("<canvas></canvas>")).join(), /which Figma cannot import/);
  assert.match(one(SCREENS.replace("<title>Booking page screens</title>", "")).join(), /has no <title>/);
  assert.match(one(doc("Empty")).join(), /has no <section class="screen">/);
  assert.match(one(SCREENS.replace(' aria-label="Booking – phone"', "")).join(), /screen 1 has no aria-label/);
  assert.match(one(SCREENS.replace("Booking – desktop", "Booking – phone")).join(), /two screens are named "Booking – phone"/);
  assert.match(one(SCREENS.replace('aria-label="Booking – desktop" data-width="1280"', 'aria-label="Booking – desktop" data-width="1024"')).join(), /screen "Booking – desktop" has no data-width of 390 or 1280/);
  const many = doc("Many", ...Array.from({ length: 21 }, (_, index) => screen(`Screen ${index + 1}`, 390)));
  assert.match(one(many).join(), /has 21 screens; Figma imports at most 20 from one document/);
  assert.match(screensFolderProblems({ "design/states.html": STATES }).join(), /design\/screens\.html is missing/);
  const folder = (names) => ({ ...Object.fromEntries(names.map((name) => [`design/${name}.html`, SCREENS])), "design/journeys.html": JOURNEYS_DOC });
  assert.match(screensFolderProblems(folder(["screens", "b", "c", "d", "e", "f", "g", "h", "i"])).join(), /design\/ has 9 screens documents; at most 8, besides design\/journeys\.html/);
  assert.deepEqual(screensFolderProblems(folder(["screens", "b", "c", "d", "e", "f"])), [], "six documents import: over a hundred frames need them (live 2026-12-14)");
  assert.match(screensFolderProblems(Object.fromEntries(["screens"].map((name) => [`design/${name}.html`, SCREENS]))).join(), /design\/journeys\.html is missing/);
  assert.deepEqual(screensFolderProblems({ "design/screens.html": SCREENS }, { requireJourneys: false }), [], "a design approved before the journeys page still imports");
  assert.deepEqual(screensOrder(["design/journeys.html", "design/b.html", "design/screens.html", "design/a.html", "design/notes.md"]), ["design/screens.html", "design/a.html", "design/b.html", "design/journeys.html"]);
  // Owner, 2026-12-15: the journeys document is the "User Journeys & Sitemaps" page.
  assert.deepEqual(journeysProblems(JOURNEYS_DOC), []);
  assert.deepEqual(screensProblems(JOURNEYS_DOC, { path: "design/journeys.html" }), [], "the journeys document is checked by its own rules");
  assert.match(journeysProblems(doc("Empty")).join(), /has no <section class="journeys">/);
  assert.match(journeysProblems(JOURNEYS_DOC.replace(part("Sitemap", "sitemap"), "")).join(), /no section with data-part="sitemap"/);
  assert.match(journeysProblems(JOURNEYS_DOC.replace('data-part="shared"', 'data-part="other"')).join(), /section "Shared pieces" has no data-part/);
  assert.match(journeysProblems(JOURNEYS_DOC.replace('aria-label="Sitemap" data-part="sitemap" data-width="1440"', 'aria-label="Sitemap" data-part="sitemap" data-width="1280"')).join(), /section "Sitemap" has no data-width of 1440/);
  assert.match(journeysProblems(JOURNEYS_DOC.replace("</body>", `${screen("Booking – phone", 390)}</body>`)).join(), /the screens go in the other documents/);
  assert.match(journeysProblems(JOURNEYS_DOC.replace("<script>", "").replace("</body>", "<script></script></body>")).join(), /has a <script>/);
  assert.deepEqual(figmaPlacement("design/journeys.html"), { page: JOURNEYS_PAGE, selector: "section.journeys" });
  assert.deepEqual(figmaPlacement("design/screens.html"), { page: "Screens", selector: "section.screen" });
  // The builder writes the screens and the design document, nothing else.
  assert.equal(assertUiuxPath("/workspace/projects/shop-1/design/screens.html"), "projects/shop-1/design/screens.html");
  assert.equal(assertUiuxPath("projects/shop-1/docs/uiux-design.md"), "projects/shop-1/docs/uiux-design.md");
  for (const refused of ["projects/shop-1/ui/index.html", "projects/shop-1/design/sub/x.html", "projects/shop-1/design/style.css", "projects/shop-1/design/../docs/srs.md", "projects/shop-1/docs/srs.md"]) {
    assert.throws(() => assertUiuxPath(refused), /the UI\/UX builder writes only/, refused);
  }
});

test("an import names the commit its screens are read from, and each import is a new Figma file", () => {
  const note = importNote({ ref: REF, revised: false, facts: ["Graded 2 rounds", "x".repeat(400)] });
  assert.deepEqual(readImportNote(note), { ref: REF, revised: false, facts: ["Graded 2 rounds", "x".repeat(300)] });
  assert.throws(() => importNote({ ref: "main" }), /an import needs the commit its screens are read from/);
  assert.equal(readImportNote("Make the times bigger."), null, "a revision's note is not an import");
  assert.equal(importFileName({ project_key: "booking-page", note, started_at: "2026-12-09T10:00:00Z" }), "booking-page");
  assert.equal(importFileName({ project_key: "booking-page", note: importNote({ ref: REF, revised: true }), started_at: "2026-12-09T10:00:00Z" }), "booking-page (revised 2026-12-09 10:00 UTC)");
});

test("an import is started like any design run, only with its commit, and says what it does", async () => {
  const { store } = await platformFixture();
  const { calls, fetchImpl } = services();
  await assert.rejects(() => startDesignRun({ store, settings, projectKey: "booking-page", kind: "import", note: "", fetchImpl }), /an import needs the commit its screens are read from/);
  await assert.rejects(() => startDesignRun({ store, settings, projectKey: "booking-page", kind: "draw", fetchImpl }), /unknown design run kind: draw/);
  const run = await startDesignRun({ store, settings, projectKey: "booking-page", kind: "import", note: importNote({ ref: REF }), threadTs: "1.0", channelId: "C1", workspaceId: "T1", startedBy: "U1", fetchImpl });
  assert.deepEqual({ kind: run.kind, status: run.status, thread: run.thread_ts }, { kind: "import", status: "started", thread: "1.0" }, "the database takes the new kind (migration 010)");
  assert.match(JSON.parse(calls[0].init.body).text, new RegExp(`^Karant design run ${run.id} for project booking-page \\(import\\)\\.`));
  const at = Date.parse("2026-12-09T10:00:00Z");
  assert.match(designStatusText({ ...run, kind: "import", progress_note: "imported 1 of 2" }, { state: "active", started: at, last: at }), /^:art: UI\/UX design import into Figma: the designer is working\. Latest: imported 1 of 2\./);

  // Started again after it stopped, an import keeps its commit but goes into
  // a new Figma file: the stopped run's frames are never imported twice.
  const stopped = await store.createDesignRun({ projectKey: "booking-page", kind: "import", note: importNote({ ref: REF }), figmaFileKey: FILE, keyHash: newRunKey().hash, threadTs: "1.0", channelId: "C1" });
  await store.moveDesignRun(stopped.id, { from: ["started"], to: "disconnected" });
  const again = await restartDesignRun({ store, settings, runId: stopped.id, startedBy: "U2", fetchImpl });
  assert.deepEqual({ kind: again.kind, ref: readImportNote(again.note)?.ref, file: again.figma_file_key || "", by: again.started_by }, { kind: "import", ref: REF, file: "", by: "U2" });
});

test("the designer reads the screens at the import's commit, each with its sha256, and the new file's name", async () => {
  const { store } = await platformFixture();
  const { key, hash } = newRunKey();
  const run = await store.createDesignRun({ projectKey: "booking-page", kind: "import", note: importNote({ ref: REF, facts: ["Graded"] }), keyHash: hash });
  const readBrief = async () => "# Booking page";
  const read = await runInputs({ store, runId: run.id, key, readBrief, readImport });
  assert.equal(read.status, 200);
  assert.equal(read.body.kind, "import");
  assert.equal(read.body.note, null, "the import's own record is not a note for the designer");
  assert.equal(read.body.figma.fileName, "booking-page");
  assert.deepEqual(read.body.import, {
    ref: REF,
    revised: false,
    selector: "section.screen",
    // Owner, 2026-12-15: each document names its Figma page and which of its elements become frames.
    documents: DOCUMENTS.map((document) => ({ path: document.path, page: "Screens", selector: "section.screen", sha256: sha256(document.html), html: document.html })),
  });
  assert.equal((await store.designRun(run.id)).status, "inputs-read");
  // Nothing to import, or the repository cannot be read: refused, and said.
  const empty = newRunKey();
  const nothing = await store.createDesignRun({ projectKey: "other", kind: "import", note: importNote({ ref: REF }), keyHash: empty.hash });
  assert.deepEqual(await runInputs({ store, runId: nothing.id, key: empty.key, readBrief, readImport }), { status: 409, body: { error: `no screens were found in design/ at commit ${REF.slice(0, 12)}` } });
  assert.deepEqual(await runInputs({ store, runId: nothing.id, key: empty.key, readBrief, readImport: async () => { throw new Error("GitHub said 502"); } }), { status: 409, body: { error: "the screens could not be read: GitHub said 502" } });
  assert.equal((await store.designRun(nothing.id)).status, "started");
});

test("an import's report is stored only when every graded document was sent unchanged", async () => {
  // The report's own shape.
  assert.equal(checkReport({ fileKey: FILE, imported: imported() }, { kind: "import" }).ok, true);
  assert.match(checkReport({ fileKey: FILE, imported: [] }, { kind: "import" }).error, /imported is empty/);
  assert.match(checkReport({ fileKey: FILE, imported: imported({ "design/screens.html": { path: "ui/index.html" } }) }, { kind: "import" }).error, /imported 1: path is not one of the screens documents/);
  assert.match(checkReport({ fileKey: FILE, imported: imported({ "design/screens.html": { sha256: "abc" } }) }, { kind: "import" }).error, /imported 1: sha256 is missing/);
  assert.match(checkReport({ fileKey: FILE, imported: imported({ "design/states.html": { nodeIds: [] } }) }, { kind: "import" }).error, /imported 2: nodeIds is empty/);
  assert.match(checkReport({ fileKey: FILE, imported: imported() }).error, /designDocument is empty/, "a drawing still needs its design document");
  // Against the graded documents.
  assert.deepEqual(importMatches(DOCUMENTS, imported()), { ok: true, journeysImported: null });
  // A designer whose prompt does not yet place the journeys document: the import goes on without that page, and says so.
  const withJourneys = [...DOCUMENTS, { path: "design/journeys.html", html: JOURNEYS_DOC }];
  const journeysEntry = (nodeIds) => ({ path: "design/journeys.html", sha256: sha256(JOURNEYS_DOC), nodeIds });
  assert.deepEqual(importMatches(withJourneys, imported()), { ok: true, journeysImported: false });
  assert.deepEqual(importMatches(withJourneys, [...imported(), journeysEntry(["9:1"])]), { ok: true, journeysImported: true });
  const oldDesigner = checkReport({ fileKey: FILE, imported: [...imported(), journeysEntry([])] }, { kind: "import" });
  assert.equal(oldDesigner.ok, true);
  assert.deepEqual(oldDesigner.report.imported.map((entry) => entry.path), imported().map((entry) => entry.path), "a journeys document with no frames counts as not imported");
  const withoutJourneys = designGateSummary({ run: { kind: "import" }, result: { figma: { version: "7", pages: [] }, imported: oldDesigner.report.imported, import: { ref: REF, journeysImported: false } } });
  assert.match(withoutJourneys, /"User Journeys & Sitemaps" page was not imported/);
  assert.match(importMatches(DOCUMENTS, imported({ "design/screens.html": { sha256: sha256(`${SCREENS}<!-- tidied -->`) } })).error, /design\/screens\.html was changed before it was sent to Figma/);
  assert.match(importMatches(DOCUMENTS, imported().slice(0, 1)).error, /not imported: design\/states\.html/);
  assert.match(importMatches(DOCUMENTS.slice(0, 1), imported()).error, /design\/states\.html is not one of the screens of this import/);

  const { store } = await platformFixture();
  const { key, hash } = newRunKey();
  const facts = ["Graded 2 rounds by 3 independent graders: 8/8 metrics at 8 or more, kept round 2, total 70/80", "Below 8: none"];
  const run = await store.createDesignRun({ projectKey: "booking-page", kind: "import", note: importNote({ ref: REF, facts }), keyHash: hash, threadTs: "1.0", channelId: "C1" });
  const { fetchImpl } = services();
  const send = (body) => receiveReport({ store, runId: run.id, key, body, figmaToken: "t", readImport, fetchImpl, now: () => new Date("2026-12-09T10:05:00Z") });
  assert.equal((await send({ fileKey: FILE, imported: imported({ "design/screens.html": { sha256: sha256("changed") } }) })).status, 400);
  const unreadable = await receiveReport({ store, runId: run.id, key, body: { fileKey: FILE, imported: imported() }, figmaToken: "t", readImport: async () => [], fetchImpl });
  assert.equal(unreadable.status, 502);
  assert.match(unreadable.body.error, /cannot be checked\. Send it again\.$/);
  assert.equal((await store.designRun(run.id)).status, "started", "nothing was stored");
  const stored = await send({ fileKey: FILE, promptVersion: DESIGNER_PROMPT_VERSION, imported: imported() });
  assert.equal(stored.status, 202);
  assert.deepEqual(stored.result.import, { ref: REF, revised: false, facts });
  assert.equal((await store.designRun(run.id)).figma_file_key, FILE);

  // Only the provenance record is added: the screens and the design
  // document are already in the pull request, as graded.
  const saved = await store.designRun(run.id);
  const files = designFiles({ projectKey: "booking-page", run: saved, result: stored.result });
  assert.deepEqual(files.map((file) => file.path), [PROVENANCE_FILE]);
  const record = JSON.parse(files[0].content);
  assert.deepEqual(record.imported, {
    commit: REF,
    revised: false,
    selector: "section.screen",
    journeysSelector: "section.journeys",
    documents: [
      { path: "design/screens.html", page: "Screens", sha256: sha256(SCREENS), nodeIds: ["8:8", "9:8"], importedAt: "2026-12-09T10:03:00Z" },
      { path: "design/states.html", page: "Screens", sha256: sha256(STATES), nodeIds: ["10:8"], importedAt: null },
    ],
  });
  assert.deepEqual(record.scripts, []);
  assert.equal(record.figma.version, "77");
  assert.deepEqual(provenanceRecord({ projectKey: "booking-page", run: saved, result: stored.result }), record);
  const message = designCommitMessage({ projectKey: "booking-page", run: saved, result: stored.result });
  assert.match(message, /^UI\/UX design of booking-page imported into Figma version 77\n\nScreens designed by the uiux agent and graded, from commit a{40}, imported into Figma unchanged by design run /);
  assert.match(message, new RegExp(`- projects/booking-page/design/screens\\.html ${sha256(SCREENS)} \\(2 frames\\)`));
  const summary = designGateSummary({ run: saved, result: stored.result });
  assert.match(summary, /^Graded 2 rounds by 3 independent graders/, "the grading facts come first");
  assert.match(summary, /Imported into Figma unchanged from commit aaaaaaa: 2 documents, 3 frames/);

  // The same pull request gets the commit, and the card has the Figma link.
  const commits = [];
  const commit = async (_client, input) => {
    commits.push(input);
    return { url: "https://github.com/acme/booking-page/pull/9", number: 9, branch: "uiux/booking-page/20261209T090000Z", headSha: "d".repeat(40), reused: true };
  };
  const opened = await openDesignPullRequest({ owner: "acme", repo: "booking-page" }, { projectKey: "booking-page", baseBranch: "main", stamp: "20261209T100500Z", run: saved, result: stored.result, commit });
  assert.equal(commits[0].branchPrefix, "uiux/booking-page/", "the UI/UX step's own pull request");
  assert.deepEqual(commits[0].files.map((file) => file.path), [`projects/booking-page/${PROVENANCE_FILE}`]);
  const text = JSON.stringify(opened.card.blocks);
  assert.ok(text.includes(`<https://www.figma.com/design/${FILE}|${FIGMA_LINK_LABEL}>`));
  assert.match(text, /Eve agents designed the screens from the approved specification and graders scored them; the designer imported them into Figma unchanged\./);
  assert.match(text, /Request revision sends your note to the UI\/UX agent/);
  assert.match(commits[0].body, /designed by the uiux agent, graded, and imported into Figma unchanged/);
});

test("the screens are read from the repository at the import's commit, design/screens.html first", async () => {
  const requests = [];
  const client = {
    owner: "acme",
    repo: "booking-page",
    async request(method, path, options) {
      requests.push({ method, path, options });
      return [
        { type: "file", name: "states.html" },
        { type: "file", name: "screens.html" },
        { type: "file", name: "notes.md" },
        { type: "dir", name: "old" },
      ];
    },
  };
  const read = async (_client, path, ref) => `${path}@${ref}`;
  const documents = await readScreens(client, { projectKey: "booking-page", ref: REF, read });
  assert.deepEqual(requests[0], { method: "GET", path: `/repos/acme/booking-page/contents/projects/booking-page/design?ref=${REF}`, options: { allowNotFound: true } });
  assert.deepEqual(documents, [
    { path: "design/screens.html", html: `projects/booking-page/design/screens.html@${REF}` },
    { path: "design/states.html", html: `projects/booking-page/design/states.html@${REF}` },
  ]);
  assert.deepEqual(await readScreens({ ...client, request: async () => null }, { projectKey: "booking-page", ref: REF, read }), [], "no design/ folder");
});

test("a phase session knows the Slack thread it works for, as the hop forwarded it", () => {
  const { current } = forwardedSlackPrincipal({ userId: "U0CFRUV378D", teamId: "T0ABC", channelId: "C0X", threadTs: "1700000000.000100" });
  assert.deepEqual(slackPlaceFromAuth(current), { userId: "U0CFRUV378D", teamId: "T0ABC", channelId: "C0X", threadTs: "1700000000.000100" });
  assert.equal(slackPlaceFromAuth(forwardedSlackPrincipal({ userId: "U0CFRUV378D", teamId: "T0ABC" }).current), null, "no thread: nowhere to post");
  assert.equal(slackPlaceFromAuth(null), null);
});

test("the UI/UX v2 run checks its screens, imports the kept version, and lets the import post the card", async () => {
  const tool = await readFile(new URL("../agents/uiux/agent/tools/run_uiux_build.ts", import.meta.url), "utf8");
  assert.match(tool, /required: \[MAIN_SCREENS, JOURNEYS, "docs\/uiux-design\.md"\]/);
  assert.match(tool, /let problems = await checkScreens\(ctx, projectId\);\n\s+for \(let fix = 1; problems\.length && fix <= SCREENS_FIXES; fix \+= 1\) \{/, "broken screens go back to the builder before grading");
  assert.match(tool, /const keptProblems = await checkScreens\(ctx, projectId\);/, "the kept version is checked before it is imported");
  assert.match(tool, /: await startImport\(\{ projectId, headSha: opened\.headSha, revised: Boolean\(revisionReason\) \|\| Boolean\(run\.pullNumber\), facts, place \}\);/);
  assert.match(tool, /kind: "import",\n\s+note: importNote\(\{ ref: input\.headSha, revised: input\.revised, facts: input\.facts \}\),/);
  assert.match(tool, /\.\.\.\(figma\.import === "started" \? \{\} : \{ card \}\),/, "the card is returned only when no import will post it");
  assert.match(tool, /const place = slackPlaceFromAuth\(ctx\.session\.auth\.current\);/);
  const design = await readFile(new URL("../agents/specification/agent/channels/design.ts", import.meta.url), "utf8");
  assert.match(design, /runInputs\(\{ store: await platform\(\), runId: params\.runId, key: bearerKey\(request\), readBrief, readImport \}\)/);
  assert.match(design, /figmaToken: designerSettings\(\)\?\.figmaToken \?\? process\.env\.FIGMA_TOKEN \?\? null, readImport \}\)/);
});

// Owner, 2026-12-15: karant.ai checks that the designer followed its
// instructions, from its own reading of the Figma file, and the approval card
// says first what was not followed.
test("an import that did not follow the designer's instructions is kept, and the card says what was not followed", async () => {
  const { store } = await platformFixture();
  const { key, hash } = newRunKey();
  const withJourneys = [...DOCUMENTS, { path: "design/journeys.html", html: JOURNEYS_DOC }];
  const run = await store.createDesignRun({ projectKey: "booking-page", kind: "import", note: importNote({ ref: REF, facts: ["Graded"] }), keyHash: hash, threadTs: "1.0", channelId: "C1" });
  // An old prompt: no version, every frame on Figma's first page, no journeys page.
  const { fetchImpl } = services({ figmaPages: [{ id: "0:1", name: "Page 1", children: [{ id: "8:8" }, { id: "9:8" }] }] });
  const stored = await receiveReport({ store, runId: run.id, key, body: { fileKey: FILE, imported: imported() }, figmaToken: "t", readImport: async () => withJourneys, fetchImpl });
  assert.equal(stored.status, 202, "the design is kept");
  const { compliance } = stored.result;
  assert.equal(compliance.followed, false);
  assert.deepEqual(compliance.deviations.map((deviation) => deviation.rule), ["prompt-version", "wrong-page", "frames-missing", "document-not-imported"]);
  assert.match(compliance.deviations.find((deviation) => deviation.rule === "wrong-page").detail, /design\/screens\.html: 2 of 2 frames are on "Page 1", not on "Screens"/);
  assert.match(compliance.deviations.at(-1).detail, /design\/journeys\.html was not imported, so the "User Journeys & Sitemaps" page is not in the file/);
  const summary = designGateSummary({ run: await store.designRun(run.id), result: stored.result });
  assert.match(summary, /^The designer did not follow 4 of its instructions:\n- the designer's prompt states no version/, "deviations come first on the card");
  assert.doesNotMatch(summary, /prompt does not place it yet/);
  const record = provenanceRecord({ projectKey: "booking-page", run: await store.designRun(run.id), result: stored.result });
  assert.equal(record.compliance.deviations.length, 4, "the provenance record keeps them");
});

test("a design drawn from the brief needs its Screens and User Journeys & Sitemaps pages and the current prompt version", () => {
  const figma = (...names) => ({ pages: names.map((name, index) => ({ id: `0:${index}`, name })) });
  const ok = designCompliance({ kind: "first", report: { promptVersion: DESIGNER_PROMPT_VERSION }, figma: figma("Screens", JOURNEYS_PAGE) });
  assert.deepEqual(ok.deviations, []);
  assert.equal(ok.followed, true);
  const off = designCompliance({ kind: "revision", report: { promptVersion: "karant-designer/2026-12-01" }, figma: figma("Page 1") });
  assert.deepEqual(off.deviations.map((deviation) => deviation.detail), [
    `the designer's prompt is version karant-designer/2026-12-01, not ${DESIGNER_PROMPT_VERSION}`,
    'the Figma file has no "Screens" page',
    `the Figma file has no "${JOURNEYS_PAGE}" page`,
  ]);
  assert.deepEqual(checkReport({ fileKey: FILE, promptVersion: ` ${DESIGNER_PROMPT_VERSION} `, designDocument: "# D", scripts: [{ code: "x" }] }).report.promptVersion, DESIGNER_PROMPT_VERSION);
});
