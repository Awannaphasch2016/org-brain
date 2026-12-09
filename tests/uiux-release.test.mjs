// Plan #347: a UI/UX project's Release hands over the approved design. It
// starts from the UI/UX step, runs no tests, needs no "How to run", and is
// refused while any Figma page changed after the design was approved.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { figmaAtDelivery, nodeFingerprint } from "../lib/design-runs.mjs";
import { deploymentOnApproval } from "../lib/deployment.mjs";
import { isDesignHandover, noteSectionsFor, releaseGateSummary, releaseSourceBlock, renderDeliveryRecord, validateDelivery } from "../lib/release.mjs";

const FILE = "KWpHnNk3aSqidbvzvc61M3";
const sha256 = (text) => createHash("sha256").update(Buffer.from(String(text))).digest("hex");
const DESIGN = "# Booking page\n\nScreens: Pick a time.\n";
const SCREENS = { id: "0:1", name: "Screens", type: "CANVAS", children: [{ id: "6:8", name: "Booking" }] };

const uiuxProject = { id: "booking-page", workflowDefinition: "uiux", uiux: { status: "approved", baseline: { sha256: sha256(DESIGN), mergeCommit: "m1" } } };
const isoProject = { id: "shop", workflowDefinition: "iso" };

const provenance = (pages = [{ id: "0:1", name: "Screens", sha256: nodeFingerprint(SCREENS) }]) =>
  JSON.stringify({ project: "booking-page", figma: { fileKey: FILE, url: `https://www.figma.com/design/${FILE}`, version: "111", pages } });

const files = (record = provenance()) => ({
  "projects/booking-page/docs/uiux-design.md": DESIGN,
  "projects/booking-page/docs/figma/provenance.json": record,
});

// Figma's interface, in memory: the file as it is now.
function figma(page = SCREENS, { status = 200, version = "222" } = {}) {
  return async (url) => {
    const respond = (code, body) => ({ ok: code < 400, status: code, json: async () => body });
    if (status >= 400) return respond(status, {});
    if (/\?depth=1$/.test(String(url))) return respond(200, { name: "booking-page", version, lastModified: "2026-12-09T10:00:00Z", document: { children: [{ id: page.id, name: page.name }] } });
    return respond(200, { nodes: { [page.id]: { document: page } } });
  };
}

const NOTES = "# Release notes\n\n## What is delivered\n\nThe design in Figma.\n\n## Known limitations\n\nNone.\n";

test("Release starts from the step before it in the project's workflow", () => {
  assert.equal(releaseSourceBlock(uiuxProject), "uiux");
  assert.equal(releaseSourceBlock(isoProject), "uat");
  assert.equal(releaseSourceBlock({}), "uat", "a project with no workflow is ISO, as before");
  assert.equal(isDesignHandover(uiuxProject), true);
  assert.equal(isDesignHandover(isoProject), false);
  // Owner, 2026-12-09: both UI/UX versions end with the design in Figma.
  assert.equal(isDesignHandover({ id: "a", workflowDefinition: "uiux-v1" }), true, "v1: the designer drew it");
  assert.equal(isDesignHandover({ id: "b", workflowDefinition: "uiux", workflowRevision: 2 }), true, "v2: Eve designed it and it was imported");
  assert.equal(releaseSourceBlock({ workflowDefinition: "uiux", workflowRevision: 2 }), "uiux");
  assert.equal(isDesignHandover({ id: "c", workflowDefinition: "prototype" }), false);
  assert.deepEqual(noteSectionsFor(uiuxProject), ["What is delivered", "Known limitations"]);
  assert.deepEqual(noteSectionsFor(isoProject), ["What is delivered", "How to run", "Known limitations"]);
});

test("Karant reads Figma again at delivery and names every page that changed since the approval", async () => {
  const now = () => new Date("2026-12-09T11:00:00Z");
  const same = await figmaAtDelivery({ projectId: "booking-page", files: files(), token: "t", fetchImpl: figma(), now });
  assert.deepEqual(
    { url: same.url, approved: same.approvedVersion, current: same.currentVersion, changed: same.changed, pages: same.pages.length, readAt: same.readAt },
    { url: `https://www.figma.com/design/${FILE}`, approved: "111", current: "222", changed: [], pages: 1, readAt: "2026-12-09T11:00:00.000Z" },
    "a new Figma version alone is not a change: the pages are compared",
  );
  const edited = await figmaAtDelivery({ projectId: "booking-page", files: files(), token: "t", fetchImpl: figma({ ...SCREENS, children: [{ id: "6:8", name: "Booking, bigger buttons" }] }) });
  assert.deepEqual(edited.changed, [{ id: "0:1", name: "Screens", change: "edited" }]);
  assert.match((await figmaAtDelivery({ projectId: "booking-page", files: { "projects/booking-page/docs/uiux-design.md": DESIGN }, token: "t", fetchImpl: figma() })).error, /provenance\.json is missing/);
  assert.match((await figmaAtDelivery({ projectId: "booking-page", files: files(), token: "t", fetchImpl: figma(SCREENS, { status: 403 }) })).error, /failed \(403\)/);
  assert.match((await figmaAtDelivery({ projectId: "booking-page", files: files(), token: null, fetchImpl: figma() })).error, /FIGMA_TOKEN is not set/);
});

test("a design hand-over needs no tests and no How to run, and is refused while the Figma pages changed", async () => {
  const unchanged = await figmaAtDelivery({ projectId: "booking-page", files: files(), token: "t", fetchImpl: figma() });
  const ok = validateDelivery({ projectId: "booking-page", project: uiuxProject, files: files(), notes: NOTES, run: null, figma: unchanged });
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.baselines.map((row) => [row.block, row.matches]), [["uiux", true]]);

  const edited = await figmaAtDelivery({ projectId: "booking-page", files: files(), token: "t", fetchImpl: figma({ ...SCREENS, children: [] }) });
  assert.deepEqual(validateDelivery({ projectId: "booking-page", project: uiuxProject, files: files(), notes: NOTES, run: null, figma: edited }).errors, [
    "the Figma pages changed after the design was approved (Screens: edited); a changed design needs a new design run and approval, not a delivery",
  ]);
  assert.match(validateDelivery({ projectId: "booking-page", project: uiuxProject, files: files(), notes: NOTES, run: null, figma: null }).errors[0], /Figma file was not read/);
  assert.match(validateDelivery({ projectId: "booking-page", project: uiuxProject, files: files(), notes: NOTES, run: null, figma: { error: "Figma GET /v1/files failed (403)" } }).errors[0], /could not be checked: Figma GET/);
  assert.deepEqual(validateDelivery({ projectId: "booking-page", project: uiuxProject, files: files(), notes: "## What is delivered\n\nx\n", run: null, figma: unchanged }).errors, ['docs/release-notes.md has no "## Known limitations" section']);
  // The design must still be the approved one.
  assert.match(validateDelivery({ projectId: "booking-page", project: uiuxProject, files: { ...files(), "projects/booking-page/docs/uiux-design.md": "changed" }, notes: NOTES, run: null, figma: unchanged }).errors[0], /does not match its approved uiux baseline/);

  // The record and the card say what was checked, and nothing about tests.
  const record = renderDeliveryRecord({ projectId: "booking-page", validation: ok, manifest: [{ path: "docs/uiux-design.md", bytes: 10, sha256: "s" }], run: null });
  assert.match(record, /^Delivery: the approved UI\/UX design and its documents\. Nothing is built or deployed\.$/m);
  assert.match(record, /^Version approved: 111\. Version read at delivery: 222/m);
  assert.match(record, /^Pages unchanged since approval: 1\/1\.$/m);
  assert.doesNotMatch(record, /Test run|Acceptance/);
  const summary = releaseGateSummary({ validation: ok, manifest: [{ path: "docs/uiux-design.md", bytes: 10, sha256: "s" }] });
  assert.match(summary, /^Figma pages unchanged since approval: 1\/1 \(version 222\)$/m);
  assert.doesNotMatch(summary, /source and docs only/);
});

test("an ISO delivery is checked as before: tests, How to run and UAT", () => {
  const result = validateDelivery({ projectId: "shop", project: isoProject, files: {}, notes: "## What is delivered\n\nx\n", run: { ok: false } });
  assert.ok(result.errors.includes('docs/release-notes.md has no "## How to run" section'));
  assert.ok(result.errors.includes("the tests do not pass at delivery"));
  assert.equal(result.figma, undefined);
});

test("the Release tools start from the project's own previous step and run no tests for a design", async () => {
  const loader = await readFile(new URL("../agents/release/agent/tools/load_release_workspace.ts", import.meta.url), "utf8");
  assert.match(loader, /block: releaseSourceBlock,/);
  assert.match(loader, /handover: "design"/);
  const tool = await readFile(new URL("../agents/release/agent/tools/create_release_pull_request.ts", import.meta.url), "utf8");
  assert.match(tool, /const run = handover \? null : await runAllTests\(sandbox, projectId\);/);
  const instructions = await readFile(new URL("../agents/release/agent/core.md", import.meta.url), "utf8");
  assert.match(instructions, /## A UI\/UX project: the design hand-over/);
  assert.match(instructions, /Do not write How to run and do not call `run_tests`/);
  const closure = await readFile(new URL("../agents/closure/agent/core.md", import.meta.url), "utf8");
  assert.match(closure, /A UI\/UX project .* has no production link: do not ask for one\./);
});

test("approving a release with no architecture says nothing about hosting", async () => {
  const onApproved = deploymentOnApproval({ createClient: async () => ({}), readText: async () => null, hosts: {} });
  assert.equal(await onApproved({ decision: { stage: "release", projectId: "booking-page" }, mergeCommit: "m2" }), null);
});
