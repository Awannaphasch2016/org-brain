// Standards and output formats as configuration (lib/standards.mjs,
// harness/README.md "Standards and output formats"). Owner, 2026-12-09:
// "make sure standard + content structure can be configed". Each test below
// changes configuration only, never code, and shows what the change does.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { resolveHarness, STANDARD_LAYER_KEYS, validateRegistry } from "../lib/harness.mjs";
import { ALL_STEPS } from "../lib/phases.mjs";
import { coverageErrors, resolveStandardScope, stepBrief, stepRequirements, validateStandards, workflowCoverage, workflowStepIds } from "../lib/standards.mjs";
import { WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";
import { loadRegistry, workflowScopes } from "../scripts/prepare-harness.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const DECISIONS = readdirSync(new URL("../knowledge/decisions/", import.meta.url)).filter((name) => /^CD-\d{3}\.md$/.test(name)).map((name) => name.slice(0, -3));
const KNOWN = { workflows: Object.keys(WORKFLOW_DEFINITIONS), steps: [...ALL_STEPS.map((step) => step.id), "reviewer", "change-control"], decisions: DECISIONS };
const ISO_STEPS = workflowStepIds(WORKFLOW_DEFINITIONS.iso.phases);
const UIUX_STEPS = workflowStepIds(WORKFLOW_DEFINITIONS.uiux.phases);
// A copy of the harness to change, so a test never touches the real files.
const copy = async () => structuredClone(await loadRegistry());

test("the starting ISO/IEC 29110 structure: two processes, ten activities, fourteen objectives, and typed requirements that cite where they come from", async () => {
  const registry = await loadRegistry();
  const { baseline, standards, workProducts } = registry.standards;
  assert.equal(baseline.standard, "iso-29110-basic");
  const iso = standards["iso-29110-basic"];
  assert.equal(iso.status, "draft", "a draft until the owner has checked it against the standard");
  assert.deepEqual(
    iso.processes.map((process) => [process.id, process.activities.map((activity) => activity.id), process.objectives.map((objective) => objective.id)]),
    [
      ["PM", ["PM.1", "PM.2", "PM.3", "PM.4"], ["PM.O1", "PM.O2", "PM.O3", "PM.O4", "PM.O5", "PM.O6", "PM.O7"]],
      ["SI", ["SI.1", "SI.2", "SI.3", "SI.4", "SI.5", "SI.6"], ["SI.O1", "SI.O2", "SI.O3", "SI.O4", "SI.O5", "SI.O6", "SI.O7"]],
    ],
  );
  assert.equal(iso.requirements.length, 45);
  assert.deepEqual([...new Set(iso.requirements.map((requirement) => requirement.kind))].sort(), ["output", "process"]);
  for (const requirement of iso.requirements) assert.match(requirement.cites, /^ISO\/IEC 29110-5-1-2:2025, (PM|SI)\.(\d|O\d) \(to verify\)$/, requirement.id);
  // The standard's work products are the company's, one for one.
  assert.deepEqual(new Set(Object.values(iso.workProducts)), new Set(Object.keys(workProducts)));
  assert.deepEqual(validateStandards(registry, KNOWN), []);
});

test("the ISO workflow claims the baseline and covers all of it; the other workflows are reported, not enforced", async () => {
  const registry = await loadRegistry();
  const iso = workflowCoverage(registry, { workflow: "iso", steps: ISO_STEPS });
  assert.equal(iso.claims, true);
  assert.equal(iso.answered, iso.total);
  assert.deepEqual([iso.missing, iso.unplaced, coverageErrors(iso)], [[], [], []]);
  // The pilot: the SRS step answers for requirements analysis (SI.2) and
  // writes it in the ISO layout.
  const srs = iso.steps.find((entry) => entry.step === "srs");
  assert.deepEqual(srs.scope.formats, { "requirements-specification": "iso-srs", "traceability-record": "iso-srs" });
  for (const id of ["29110B-SI2-01", "29110B-SI2-02", "29110B-SI2-03", "29110B-SI2-04", "29110B-SI2-05", "29110B-SI2-06"]) assert.deepEqual(iso.answeredBy[id], ["srs"], id);
  for (const { key, steps } of workflowScopes()) {
    if (key === "iso") continue;
    const coverage = workflowCoverage(registry, { workflow: key, steps });
    assert.equal(coverage.claims, false, key);
    assert.ok(coverage.answered < coverage.total, key);
    assert.deepEqual(coverageErrors(coverage), [], `${key} claims nothing, so its gaps are reported only`);
  }
});

test("replacing the standard is configuration: add its catalogue, change one line in the baseline, close the gaps the check lists", async () => {
  const registry = await copy();
  const { standards } = registry;
  standards.workProducts["security-plan"] = { title: "Security plan", today: null };
  standards.standards["stub-standard"] = {
    title: "A stand-in standard",
    status: "draft",
    processes: [{ id: "X", title: "Everything", activities: [{ id: "X.1", title: "Specify" }], objectives: [] }],
    requirements: [
      { id: "STUB-1", activity: "X.1", kind: "output", governs: "requirements-specification", checkedBy: "grader", cites: "Stub, X.1", says: "The specification has a glossary." },
      { id: "STUB-2", activity: "X.1", kind: "process", governs: "project-plan", checkedBy: "gate", cites: "Stub, X.1", says: "The plan is approved before work starts." },
      { id: "STUB-3", activity: "X.1", kind: "process", governs: "security-plan", checkedBy: "review", cites: "Stub, X.1", says: "Threats are assessed." },
    ],
  };
  standards.baseline.standard = "stub-standard";
  assert.deepEqual(validateStandards(registry, KNOWN), []);

  let coverage = workflowCoverage(registry, { workflow: "iso", steps: ISO_STEPS });
  assert.equal(coverage.total, 3);
  assert.deepEqual(coverage.answeredBy, { "STUB-1": ["srs"], "STUB-2": ["project-plan"] });
  const gaps = coverageErrors(coverage).join("\n");
  assert.match(gaps, /no step answers for STUB-3: give a step the responsibility for its work product \(harness\/bindings\.mjs\), or tailor it out/);
  assert.match(gaps, /the iso-srs format of step srs has no section for STUB-1: name its section in meets \(harness\/formats\/iso-srs\.mjs\)/);

  // Closing both is configuration again: a section for STUB-1, and the
  // owner's decision for STUB-3.
  standards.formats["iso-srs"].meets["STUB-1"] = ["4"];
  standards.baseline.claims.iso.tailoring["STUB-3"] = { decision: DECISIONS[0], reason: "No security plan in this profile" };
  assert.deepEqual(validateStandards(registry, KNOWN), []);
  coverage = workflowCoverage(registry, { workflow: "iso", steps: ISO_STEPS });
  assert.deepEqual([coverageErrors(coverage), coverage.tailored], [[], ["STUB-3"]]);
  assert.match(
    stepBrief(registry, resolveStandardScope(registry, { step: "srs", workflow: "iso" })),
    /^## The standard you work to: A stand-in standard \(draft\)[\s\S]*- STUB-1: The specification has a glossary\. \(ISO 29148 requirements specification, section 4\)/,
  );
});

test("the content structure is configuration: a step's output format is chosen in the bindings, for each work product", async () => {
  const registry = await copy();
  const scope = (workflow) => resolveStandardScope(registry, { step: "srs", workflow });
  assert.equal(scope("iso").formats["requirements-specification"], "iso-srs");
  assert.deepEqual([scope("uiux").formats["requirements-specification"], scope("uiux").domain], ["web-design-spec", "web-app"]);

  // The UI/UX specification in the ISO layout instead: one line.
  registry.bindings.workflowSteps["uiux/srs"].formats = ["iso-srs"];
  const placed = Object.fromEntries(stepRequirements(registry, scope("uiux")).output.map((requirement) => [requirement.id, requirement.sections]));
  assert.deepEqual(placed["29110B-SI2-01"], ["8", "10", "11", "14"]);
  // The web app's accessibility target and screen widths have no section in
  // the ISO layout. The report shows it; a claiming workflow would fail.
  assert.deepEqual([placed["WEB-01"], placed["WEB-02"]], [[], []]);
  let coverage = workflowCoverage(registry, { workflow: "uiux", steps: UIUX_STEPS });
  assert.deepEqual(coverage.unplaced.map((entry) => entry.id), ["WEB-01", "WEB-02"]);
  assert.deepEqual(coverageErrors(coverage), []);
  registry.standards.baseline.claims.uiux = { tailoring: {} };
  coverage = workflowCoverage(registry, { workflow: "uiux", steps: UIUX_STEPS });
  assert.equal(coverageErrors(coverage).filter((message) => /has no section for WEB-0[12]/.test(message)).length, 2);

  // A new layout is a new file in harness/formats/: here, one held in memory.
  registry.standards.formats["one-pager"] = {
    title: "One-page specification",
    covers: ["requirements-specification"],
    sections: [{ id: "A", heading: "What it does" }, { id: "B", heading: "How we know" }],
    meets: { "29110B-SI2-01": ["A"], "29110B-SI2-02": ["B"] },
  };
  registry.bindings.workflowSteps["uiux/srs"].formats = ["one-pager"];
  assert.deepEqual(validateStandards(registry, KNOWN), []);
  // A layer lays out only the work products its formats cover: the
  // traceability record keeps the layout an earlier layer (steps.srs) gave it.
  assert.deepEqual(scope("uiux").formats, { "requirements-specification": "one-pager", "traceability-record": "iso-srs" });
  assert.match(stepBrief(registry, scope("uiux")), /- 29110B-SI2-02: .* \(One-page specification, section B\)[\s\S]*- 29110B-SI2-06: .* \(ISO 29148 requirements specification, section 16\)/);
});

test("a layer adds and removes responsibilities, replaces the domain and lays out work products; a misspelt name fails the check", async () => {
  const registry = await copy();
  registry.organizations = { acme: { workflowSteps: { "iso/srs": { remove: { responsibilities: ["verification"] }, domain: "web-app", formats: ["web-design-spec"] } } } };
  const acme = resolveStandardScope(registry, { step: "srs", workflow: "iso", organization: "acme" });
  assert.deepEqual([acme.responsibilities, acme.domain, acme.formats["requirements-specification"]], [["requirements-specification"], "web-app", "web-design-spec"]);
  assert.deepEqual(resolveStandardScope(registry, { step: "srs", workflow: "iso" }).responsibilities, ["verification", "requirements-specification"], "the platform's own layers are unchanged");
  registry.organizations.acme.workflowSteps["iso/srs"] = { domain: null, formats: null };
  const cleared = resolveStandardScope(registry, { step: "srs", workflow: "iso", organization: "acme" });
  assert.deepEqual([cleared.domain, cleared.formats], [null, {}]);
  assert.deepEqual(validateRegistry(registry, KNOWN), [], "the harness accepts the three keys and remove.responsibilities");

  const bad = await copy();
  bad.bindings.steps.srs.responsibilities = ["requirement-specification"];
  bad.bindings.steps.srs.formats = ["iso-sr"];
  bad.bindings.workflowSteps["uiux/srs"].domain = "webapp";
  bad.bindings.steps.architecture.formats = ["iso-srs", "web-design-spec"];
  bad.standards.formats["iso-srs"].meets["29110B-SI2-05"] = ["10"];
  bad.standards.formats["iso-srs"].meets["29110B-SI2-01"] = ["17"];
  const errors = validateStandards(bad, KNOWN).join("\n");
  assert.match(errors, /steps\.srs: unknown responsibility "requirement-specification"/);
  assert.match(errors, /steps\.srs: unknown format "iso-sr"/);
  assert.match(errors, /workflowSteps\["uiux\/srs"\]: unknown domain "webapp"/);
  assert.match(errors, /steps\.architecture: formats iso-srs and web-design-spec both lay out requirements-specification/);
  assert.match(errors, /iso-srs\.mjs: 29110B-SI2-05 is a process requirement; meets places output requirements only/);
  assert.match(errors, /iso-srs\.mjs: 29110B-SI2-01 names section 17, which is not in sections/);
});

test("tailoring a requirement out of a claimed standard takes an owner decision that exists", async () => {
  const registry = await copy();
  const { tailoring } = registry.standards.baseline.claims.iso;
  tailoring["29110B-PM2-04"] = { reason: "GitHub keeps the copies" };
  tailoring["29110B-NOPE"] = { decision: "CD-999", reason: "A typo" };
  const errors = validateStandards(registry, KNOWN).join("\n");
  assert.match(errors, /tailoring 29110B-PM2-04 needs the owner's decision that excludes it \(CD-nnn\)/);
  assert.match(errors, /tailoring names 29110B-NOPE, which is not a requirement of iso-29110-basic/);
  assert.match(errors, /tailoring 29110B-NOPE names CD-999, which is not in knowledge\/decisions\//);

  delete tailoring["29110B-NOPE"];
  tailoring["29110B-PM2-04"] = { decision: DECISIONS[0], reason: "GitHub keeps the copies" };
  assert.deepEqual(validateStandards(registry, KNOWN), []);
  // Without the monitoring responsibility, its other requirements are gaps.
  registry.bindings.steps["project-plan"].responsibilities = ["project-planning"];
  const coverage = workflowCoverage(registry, { workflow: "iso", steps: ISO_STEPS });
  assert.deepEqual([coverage.tailored, coverage.missing], [["29110B-PM2-04"], ["29110B-PM2-01", "29110B-PM2-03", "29110B-PM3-01"]]);
});

test("each output format's sections match the layout its agent learns, so the two cannot drift apart", async () => {
  const { formats } = (await loadRegistry()).standards;
  const table = [...read(formats["iso-srs"].source).matchAll(/^\| (\d+) \| ([^|]+?) \|/gm)].map(([, id, heading]) => ({ id, heading }));
  assert.deepEqual(formats["iso-srs"].sections, table);
  const headings = [...read(formats["web-design-spec"].source).matchAll(/`## (\d+)\. ([^`]+)`/g)].map(([, id, heading]) => ({ id, heading }));
  assert.deepEqual(formats["web-design-spec"].sections, headings);
});

test("the SRS step's brief names its requirements and where its document meets each", async () => {
  const registry = await loadRegistry();
  const brief = stepBrief(registry, resolveStandardScope(registry, { step: "srs", workflow: "uiux" }));
  assert.match(brief, /^## The standard you work to: ISO\/IEC 29110 Basic profile, software engineering \(draft\)\n/);
  assert.match(brief, /How you work:\n\n- 29110B-PMO7-01: [\s\S]*- 29110B-SI2-04: The customer validates/);
  assert.match(brief, /- 29110B-SI2-06: .* \(Web design specification, section 14\)/);
  assert.match(brief, /- WEB-01: .* \(Web design specification, section 9\)/);
  assert.equal(stepBrief(registry, { responsibilities: [], domain: null, formats: {}, produces: [] }), "", "a step that answers for nothing gets no brief");
});

test("responsibilities, domain and formats leave every step's team as it is: nothing reaches an agent yet", async () => {
  const registry = await loadRegistry();
  const stripped = structuredClone(registry);
  const strip = (layer) => {
    if (!layer) return;
    for (const key of STANDARD_LAYER_KEYS) delete layer[key];
    if (layer.remove) delete layer.remove.responsibilities;
  };
  strip(stripped.bindings.all);
  for (const group of ["workflows", "steps", "workflowSteps"]) for (const layer of Object.values(stripped.bindings[group] ?? {})) strip(layer);
  for (const { key, steps } of workflowScopes()) {
    for (const step of steps) assert.deepEqual(resolveHarness(registry, { step, workflow: key }), resolveHarness(stripped, { step, workflow: key }), `${key}/${step}`);
  }
  for (const agent of ["specification", "project-planner", "release"]) assert.doesNotMatch(read(`generated/harness/${agent}.ts`), /29110|iso-srs/, agent);
});
