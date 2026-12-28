// The checks and answers of lib/standards.mjs on the smallest configuration
// that has one of everything, so each broken entry shows exactly one problem.
// tests/standards.test.mjs covers the company's real configuration.
import assert from "node:assert/strict";
import test from "node:test";
import { coverageErrors, documentRequirements, requirementsFor, resolveStandardScope, stepBrief, stepRequirements, validateStandards, workflowCoverage, workflowStepIds } from "../lib/standards.mjs";

const requirement = (id, extra = {}) => ({ id, kind: "output", governs: "spec", says: `Says ${id}.`, checkedBy: "grader", cites: "clause 1", activity: "A1", ...extra });

// One standard, one domain, one format and one step (srs) that produces "spec".
const small = () => ({
  bindings: { steps: { srs: { responsibilities: ["writing"], domain: "web", formats: ["layout"], requirementsTo: ["agent"] } } },
  standards: {
    baseline: { standard: "std", claims: { iso: {} } },
    workProducts: { spec: { title: "Specification" }, plan: { title: "Plan" } },
    responsibilities: { writing: { description: "Writes the specification", produces: ["spec"] } },
    standards: {
      std: {
        title: "The standard",
        status: "approved",
        processes: [{ id: "P", title: "Process", activities: [{ id: "A1", title: "Activity" }], objectives: [{ id: "P.O1", says: "Objective" }] }],
        requirements: [requirement("R-1"), requirement("R-2", { kind: "process", checkedBy: "review" })],
      },
    },
    domains: { web: { description: "Web", status: "approved", requirements: [requirement("W-1", { cites: undefined, activity: undefined })] } },
    formats: { layout: { title: "Layout", covers: ["spec"], sections: [{ id: "1", heading: "One" }], meets: { "R-1": "1", "W-1": ["1"] } } },
  },
});

test("each broken entry of the configuration is reported once, with the file it is in", () => {
  assert.deepEqual(validateStandards(small()), []);
  const cases = [
    [(c) => c.standards.std.requirements.push(requirement("R-1")), "harness/standards/std.mjs: requirement R-1 is also defined in harness/standards/std.mjs"],
    [(c) => (c.domains.web.requirements[0].id = "R-2", delete c.formats.layout.meets["W-1"]), "harness/domains.mjs web: requirement R-2 is also defined in harness/standards/std.mjs"],
    [(c) => c.standards.std.requirements.push({ ...requirement("R 3") }), "harness/standards/std.mjs: each requirement needs an id of letters, digits, dots and hyphens"],
    [(c) => (c.standards.std.requirements[1].kind = "both"), "harness/standards/std.mjs R-2: kind must be process or output"],
    [(c) => (c.standards.std.requirements[1].governs = "constructor"), 'harness/standards/std.mjs R-2: governs "constructor", which is not in harness/work-products.mjs'],
    [(c) => (c.standards.std.requirements[1].says = "  "), "harness/standards/std.mjs R-2: says is required: the requirement in the company's own words"],
    [(c) => delete c.standards.std.requirements[1].activity, "harness/standards/std.mjs R-2: name the activity or the objectives it comes from"],
    [(c) => (c.standards.std.requirements[1].objectives = ["P.O9"]), `harness/standards/std.mjs R-2: objective "P.O9" is not one of the standard's objectives`],
    [(c) => (c.standards.std.status = "final"), "harness/standards/std.mjs: status must be draft or approved"],
    [(c) => (c.responsibilities.writing.produces = []), "harness/responsibilities.mjs writing: produces must name at least one work product"],
    [(c) => c.formats.layout.sections.push({ id: "1", heading: "Again" }), "harness/formats/layout.mjs: section 1 appears twice"],
    [(c) => (c.formats.layout.meets["R-1"] = []), "harness/formats/layout.mjs: R-1 must name at least one section"],
    [(c) => (c.formats.layout.meets["R-9"] = "1"), "harness/formats/layout.mjs: meets names R-9, which no standard or domain defines"],
    [(c) => (c.baseline.owner = "me"), 'harness/baseline.mjs: unknown key "owner" (use standard, claims)'],
    [(c) => (c.baseline.claims.iso.tailoring = { "R-1": { decision: "CD-001" } }), "harness/baseline.mjs claims.iso: tailoring R-1 needs a reason"],
  ];
  for (const [breakIt, expected] of cases) {
    const registry = small();
    breakIt(registry.standards);
    assert.deepEqual(validateStandards(registry), [expected]);
  }
});

test("a baseline that names no standard on file is reported, and a harness with no standards at all is accepted", () => {
  const registry = small();
  registry.standards.baseline = { standard: "gone" };
  assert.deepEqual(validateStandards(registry), ['harness/baseline.mjs: standard "gone" is not in harness/standards/']);
  assert.deepEqual([validateStandards(undefined), validateStandards({ bindings: {} })], [[], []]);
});

test("a workflow with the implementation phase also has the steps that serve it, each once", () => {
  assert.deepEqual(workflowStepIds(["srs", "implementation"]), ["srs", "implementation", "reviewer", "change-control"]);
  assert.deepEqual(workflowStepIds(["reviewer", "implementation"]), ["reviewer", "implementation", "change-control"]);
  const phases = Object.freeze(["srs"]);
  assert.deepEqual(workflowStepIds(phases), ["srs"]);
});

test("a step answers only for the work products it produces, and a requirement says when it has no format or no section", () => {
  const registry = small();
  registry.standards.standards.std.requirements.push(requirement("R-3", { governs: "plan" }));
  delete registry.standards.formats.layout.meets["R-1"];
  const scope = resolveStandardScope(registry, { step: "srs" });
  const { process, output } = stepRequirements(registry, scope);
  assert.deepEqual(process.map((entry) => entry.id), ["R-2"]);
  assert.deepEqual(output.map((entry) => [entry.id, entry.source.kind, entry.format, entry.sections]), [["R-1", "standard", "layout", []], ["W-1", "domain", "layout", ["1"]]]);
  const unbound = { ...scope, formats: {} };
  assert.deepEqual(stepRequirements(registry, unbound).output.map((entry) => entry.format), [null, null]);
  assert.deepEqual(documentRequirements(registry, unbound), [], "a grader is given nothing to check where no layout is set");
  assert.equal(stepBrief(registry, resolveStandardScope(registry, { step: "testing" })), "");
});

test("a claiming workflow is stopped by each unanswered and each unplaced requirement; one that claims nothing is only reported", () => {
  const registry = small();
  registry.standards.standards.std.requirements.push(requirement("R-3", { governs: "plan" }));
  delete registry.standards.formats.layout.meets["W-1"];
  const iso = workflowCoverage(registry, { workflow: "iso", steps: ["srs"], organization: "acme" });
  assert.deepEqual([iso.total, iso.answered, iso.missing, iso.unplaced.map((entry) => entry.id), iso.answeredBy], [3, 2, ["R-3"], ["W-1"], { "R-1": ["srs"], "R-2": ["srs"] }]);
  const errors = coverageErrors(iso);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /^workflow iso for organisation acme claims std, but no step answers for R-3:/);
  assert.match(errors[1], /the layout format of step srs has no section for W-1:/);
  const other = workflowCoverage(registry, { workflow: "uiux", steps: ["srs"] });
  assert.deepEqual([other.claims, other.missing, coverageErrors(other)], [false, ["R-3"], []]);
});

test("a step that answers for nothing is told nothing, even when its bindings name someone to tell", () => {
  const registry = small();
  assert.deepEqual(requirementsFor(registry, { step: "srs" }).to, ["agent"]);
  registry.bindings.steps.testing = { requirementsTo: ["agent"] };
  assert.equal(requirementsFor(registry, { step: "testing" }), null);
  registry.standards.standards.std.status = "draft";
  assert.equal(requirementsFor(registry, { step: "srs" }), null, "draft wording is never told");
});
