// Standards and output formats as configuration (harness/README.md,
// "Standards and output formats"). Owner, 2026-12-09: a standard and a
// document's content structure are configured, never written into an agent.
//
// A standard is written once, as data, in harness/standards/<id>.mjs: its
// processes, activities and objectives, and numbered requirements. Each
// requirement is a process requirement (how the work is done) or an output
// requirement (what a work product contains), and each governs one of the
// company's work products (harness/work-products.mjs), never an agent.
// A step is configured in harness/bindings.mjs by:
//   responsibilities  harness/responsibilities.mjs: the work products it produces
//   domain            harness/domains.mjs: requirements its context adds
//   formats           harness/formats/<id>.mjs: the content structure of a
//                     document, and the section that meets each output requirement
// harness/baseline.mjs names the company's standard (one line to change) and
// the workflows that claim it.
//
// From these, this module works out which requirements each step answers
// for and where its documents meet them, and checks a claiming workflow:
// every requirement of the standard is answered for by one of its steps, or
// tailored out by an owner decision (CD-nnn), and every output requirement
// has a section in its step's format. scripts/prepare-harness.mjs loads the
// files, fails on any problem, and writes harness/standards-resolved.md.
//
// A step whose bindings set requirementsTo is told its requirements, but only
// once the baseline standard's status is "approved" (owner, 2026-12-09:
// draft wording never reaches an agent). Then requirementsFor gives
// scripts/prepare-harness.mjs the texts it puts in the step's harness
// variant: stepBrief for the step's agent, in its instructions, and
// documentBrief for whoever writes or grades its documents, which the step's
// run passes on. A domain still in draft is left out the same way. Pure: no
// Node.js builtins.
import { layersFor } from "./harness.mjs";

export const REQUIREMENT_KINDS = Object.freeze(["process", "output"]);
// How a requirement is confirmed: a grader's scores, a check in code or CI,
// the owner's approval at a gate, a person's review, or a kept record.
export const CHECKED_BY = Object.freeze(["grader", "check", "gate", "review", "record"]);
// A standard or domain is "draft" until the owner has checked its content.
export const STATUSES = Object.freeze(["draft", "approved"]);
// The agents that are not phases, and the phase whose work each serves: they
// are steps of every workflow that has that phase.
export const SERVING_STEPS = Object.freeze({ reviewer: "implementation", "change-control": "implementation" });
// Who a step's requirements are told to (requirementsTo in harness/bindings.mjs):
//   agent   the step's agent, in its instructions (stepBrief); a writer that
//           the step's run starts gets its documents' requirements
//           (documentBrief), as the ISO SRS's writer does
//   grader  whoever grades the step's documents gets their requirements
//           (documentBrief) to check
export const RECIPIENTS = Object.freeze(["agent", "grader"]);
// The steps whose run passes each recipient its text; null: every step (the
// harness runtime puts the agent's text in every step's instructions). A step
// that names a recipient its run does not serve fails the build, so nothing
// is told to no one.
export const RECIPIENT_STEPS = Object.freeze({ agent: null, grader: Object.freeze(["srs"]) });

const NAME = /^[a-z0-9][a-z0-9-]*$/;
const REQUIREMENT_ID = /^[A-Za-z0-9][A-Za-z0-9.-]*$/;
const DECISION = /^CD-\d{3}$/;
const BASELINE_KEYS = Object.freeze(["standard", "claims"]);

const list = (value) => (Array.isArray(value) ? value.map(String) : typeof value === "string" && value ? [value] : []);
const text = (value) => typeof value === "string" && value.trim().length > 0;
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// The steps of a workflow: its phases, then the agents that serve one of them.
export function workflowStepIds(phases) {
  const steps = [...phases];
  for (const [step, phase] of Object.entries(SERVING_STEPS)) if (phases.includes(phase) && !steps.includes(step)) steps.push(step);
  return steps;
}

// Every requirement of every standard and domain, with where it comes from.
export function allRequirements(config) {
  const out = [];
  for (const [id, standard] of Object.entries(config?.standards ?? {})) for (const requirement of standard?.requirements ?? []) out.push({ ...requirement, source: { kind: "standard", id } });
  for (const [id, domain] of Object.entries(config?.domains ?? {})) for (const requirement of domain?.requirements ?? []) out.push({ ...requirement, source: { kind: "domain", id } });
  return out;
}

// Problems in the standards configuration, as messages naming the file.
// registry: the harness registry, its standards configuration in
// registry.standards. known: { workflows, steps, decisions }.
export function validateStandards(registry, known = {}) {
  const config = registry?.standards ?? {};
  const errors = [];
  if (!config.baseline?.standard && !Object.keys(config.standards ?? {}).length) return errors;
  const workProducts = config.workProducts ?? {};
  const isWorkProduct = (name) => typeof name === "string" && Object.hasOwn(workProducts, name);
  const named = (where, name) => {
    if (!NAME.test(name)) errors.push(`${where}: names are lowercase letters, digits and hyphens`);
  };

  for (const [name, product] of Object.entries(workProducts)) {
    const where = `harness/work-products.mjs ${name}`;
    named(where, name);
    if (!text(product?.title)) errors.push(`${where}: a title is required`);
    if (product?.today != null && !text(product.today)) errors.push(`${where}: today says where a project keeps it today, or is null`);
  }

  for (const [name, responsibility] of Object.entries(config.responsibilities ?? {})) {
    const where = `harness/responsibilities.mjs ${name}`;
    named(where, name);
    if (!text(responsibility?.description)) errors.push(`${where}: a description is required`);
    const produces = list(responsibility?.produces);
    if (!produces.length) errors.push(`${where}: produces must name at least one work product`);
    for (const product of produces) if (!isWorkProduct(product)) errors.push(`${where}: unknown work product "${product}"`);
  }

  const seen = new Map();
  const checkRequirement = (where, requirement, scope = null) => {
    const id = requirement?.id;
    if (!REQUIREMENT_ID.test(String(id ?? ""))) {
      errors.push(`${where}: each requirement needs an id of letters, digits, dots and hyphens`);
      return;
    }
    if (seen.has(id)) errors.push(`${where}: requirement ${id} is also defined in ${seen.get(id)}`);
    seen.set(id, where);
    if (!REQUIREMENT_KINDS.includes(requirement.kind)) errors.push(`${where} ${id}: kind must be ${REQUIREMENT_KINDS.join(" or ")}`);
    if (!isWorkProduct(requirement.governs)) errors.push(`${where} ${id}: governs "${requirement.governs}", which is not in harness/work-products.mjs`);
    if (!text(requirement.says)) errors.push(`${where} ${id}: says is required: the requirement in the company's own words`);
    if (!CHECKED_BY.includes(requirement.checkedBy)) errors.push(`${where} ${id}: checkedBy must be one of ${CHECKED_BY.join(", ")}`);
    if (!scope) return;
    if (!text(requirement.cites)) errors.push(`${where} ${id}: cites is required: the clause the requirement comes from`);
    if (requirement.activity != null && !scope.activities.has(requirement.activity)) errors.push(`${where} ${id}: activity "${requirement.activity}" is not one of the standard's activities`);
    for (const objective of list(requirement.objectives)) if (!scope.objectives.has(objective)) errors.push(`${where} ${id}: objective "${objective}" is not one of the standard's objectives`);
    if (requirement.activity == null && !list(requirement.objectives).length) errors.push(`${where} ${id}: name the activity or the objectives it comes from`);
  };

  for (const [id, standard] of Object.entries(config.standards ?? {})) {
    const where = `harness/standards/${id}.mjs`;
    named(where, id);
    if (!text(standard?.title)) errors.push(`${where}: a title is required`);
    if (!STATUSES.includes(standard?.status)) errors.push(`${where}: status must be ${STATUSES.join(" or ")}`);
    const scope = { activities: new Set(), objectives: new Set() };
    for (const process of standard?.processes ?? []) {
      if (!text(process?.id) || !text(process?.title)) errors.push(`${where}: each process needs an id and a title`);
      for (const activity of process?.activities ?? []) {
        if (!text(activity?.id) || !text(activity?.title)) errors.push(`${where} ${process?.id}: each activity needs an id and a title`);
        scope.activities.add(activity?.id);
      }
      for (const objective of process?.objectives ?? []) {
        if (!text(objective?.id) || !text(objective?.says)) errors.push(`${where} ${process?.id}: each objective needs an id and what it says`);
        scope.objectives.add(objective?.id);
      }
    }
    for (const [name, product] of Object.entries(standard?.workProducts ?? {})) {
      if (!isWorkProduct(product)) errors.push(`${where}: its work product "${name}" maps to "${product}", which is not in harness/work-products.mjs`);
    }
    if (!Array.isArray(standard?.requirements) || !standard.requirements.length) errors.push(`${where}: requirements must be a list of at least one`);
    for (const requirement of standard?.requirements ?? []) checkRequirement(where, requirement, scope);
  }

  for (const [id, domain] of Object.entries(config.domains ?? {})) {
    const where = `harness/domains.mjs ${id}`;
    named(where, id);
    if (!text(domain?.description)) errors.push(`${where}: a description is required`);
    if (!STATUSES.includes(domain?.status)) errors.push(`${where}: status must be ${STATUSES.join(" or ")}`);
    for (const requirement of domain?.requirements ?? []) checkRequirement(where, requirement);
  }

  const requirements = new Map(allRequirements(config).map((requirement) => [requirement.id, requirement]));
  for (const [id, format] of Object.entries(config.formats ?? {})) {
    const where = `harness/formats/${id}.mjs`;
    named(where, id);
    if (!text(format?.title)) errors.push(`${where}: a title is required`);
    if (format?.source !== undefined && !text(format.source)) errors.push(`${where}: source is the file that teaches the agent this layout`);
    const covers = list(format?.covers);
    if (!covers.length) errors.push(`${where}: covers must name the work products it lays out`);
    for (const product of covers) if (!isWorkProduct(product)) errors.push(`${where}: covers unknown work product "${product}"`);
    const sections = new Set();
    for (const section of format?.sections ?? []) {
      const sectionId = String(section?.id ?? "");
      if (!text(sectionId) || !text(section?.heading)) errors.push(`${where}: each section needs an id and a heading`);
      else if (sections.has(sectionId)) errors.push(`${where}: section ${sectionId} appears twice`);
      sections.add(sectionId);
    }
    if (!sections.size) errors.push(`${where}: sections must list the layout's sections`);
    for (const [requirementId, places] of Object.entries(format?.meets ?? {})) {
      const requirement = requirements.get(requirementId);
      if (!requirement) {
        errors.push(`${where}: meets names ${requirementId}, which no standard or domain defines`);
        continue;
      }
      if (requirement.kind !== "output") errors.push(`${where}: ${requirementId} is a process requirement; meets places output requirements only`);
      if (!covers.includes(requirement.governs)) errors.push(`${where}: ${requirementId} governs ${requirement.governs}, which this format does not cover`);
      const at = list(places);
      if (!at.length) errors.push(`${where}: ${requirementId} must name at least one section`);
      for (const section of at) if (!sections.has(section)) errors.push(`${where}: ${requirementId} names section ${section}, which is not in sections`);
    }
  }

  const baseline = config.baseline ?? {};
  for (const key of Object.keys(baseline)) if (!BASELINE_KEYS.includes(key)) errors.push(`harness/baseline.mjs: unknown key "${key}" (use ${BASELINE_KEYS.join(", ")})`);
  const standard = config.standards?.[baseline.standard];
  if (!standard) errors.push(`harness/baseline.mjs: standard "${baseline.standard}" is not in harness/standards/`);
  const ids = new Set((standard?.requirements ?? []).map((requirement) => requirement.id));
  for (const [workflow, claim] of Object.entries(baseline.claims ?? {})) {
    const where = `harness/baseline.mjs claims.${workflow}`;
    if (known.workflows && !known.workflows.includes(workflow)) errors.push(`${where}: unknown workflow "${workflow}"`);
    for (const key of Object.keys(claim ?? {})) if (key !== "tailoring") errors.push(`${where}: unknown key "${key}" (use tailoring)`);
    for (const [requirementId, tailoring] of Object.entries(claim?.tailoring ?? {})) {
      if (!ids.has(requirementId)) errors.push(`${where}: tailoring names ${requirementId}, which is not a requirement of ${baseline.standard}`);
      if (!DECISION.test(String(tailoring?.decision ?? ""))) errors.push(`${where}: tailoring ${requirementId} needs the owner's decision that excludes it (CD-nnn)`);
      else if (known.decisions && !known.decisions.includes(tailoring.decision)) errors.push(`${where}: tailoring ${requirementId} names ${tailoring.decision}, which is not in knowledge/decisions/`);
      if (!text(tailoring?.reason)) errors.push(`${where}: tailoring ${requirementId} needs a reason`);
    }
  }

  for (const [step, phase] of Object.entries(SERVING_STEPS)) {
    if (known.steps && (!known.steps.includes(step) || !known.steps.includes(phase))) errors.push(`lib/standards.mjs SERVING_STEPS: ${step} serves ${phase}, and both must be steps`);
  }

  const checkLayer = (where, layer) => {
    if (!layer || typeof layer !== "object") return;
    for (const name of [...list(layer.responsibilities), ...list(layer.remove?.responsibilities)]) {
      if (!Object.hasOwn(config.responsibilities ?? {}, name)) errors.push(`${where}: unknown responsibility "${name}"`);
    }
    if (layer.domain != null && !Object.hasOwn(config.domains ?? {}, layer.domain)) errors.push(`${where}: unknown domain "${layer.domain}"`);
    if (layer.requirementsTo != null && !Array.isArray(layer.requirementsTo)) errors.push(`${where}: requirementsTo must be a list of ${RECIPIENTS.join(" and ")}, or null`);
    for (const recipient of list(layer.requirementsTo)) if (!RECIPIENTS.includes(recipient)) errors.push(`${where}: requirementsTo names "${recipient}"; use ${RECIPIENTS.join(" or ")}`);
    // One layer lays out a work product with one format: two would leave the
    // choice to the order they are listed in.
    const laidOut = new Map();
    for (const id of list(layer.formats)) {
      if (!Object.hasOwn(config.formats ?? {}, id)) {
        errors.push(`${where}: unknown format "${id}"`);
        continue;
      }
      for (const product of list(config.formats[id].covers)) {
        if (laidOut.has(product)) errors.push(`${where}: formats ${laidOut.get(product)} and ${id} both lay out ${product}`);
        laidOut.set(product, id);
      }
    }
  };
  const scopes = [["harness/bindings.mjs", registry?.bindings], ...Object.entries(registry?.organizations ?? {}).map(([key, value]) => [`harness/organizations/${key}.mjs`, value])];
  for (const [file, bindings] of scopes) {
    if (!bindings) continue;
    checkLayer(`${file} all`, bindings.all);
    for (const [key, layer] of Object.entries(bindings.workflows ?? {})) checkLayer(`${file} workflows.${key}`, layer);
    for (const [key, layer] of Object.entries(bindings.steps ?? {})) checkLayer(`${file} steps.${key}`, layer);
    for (const [key, layer] of Object.entries(bindings.workflowSteps ?? {})) checkLayer(`${file} workflowSteps["${key}"]`, layer);
  }
  // A recipient a step's run does not serve, wherever in the layers it was set.
  if (known.steps && known.workflows) {
    const refused = new Set();
    for (const organization of [null, ...Object.keys(registry?.organizations ?? {})]) {
      for (const workflow of [null, ...known.workflows]) {
        for (const step of known.steps) {
          for (const recipient of resolveStandardScope(registry, { step, workflow, organization }).requirementsTo) {
            const served = RECIPIENT_STEPS[recipient];
            if (served && !served.includes(step)) refused.add(`step ${step}: requirementsTo names "${recipient}", but this step's run does not pass a ${recipient} its requirements yet (lib/standards.mjs RECIPIENT_STEPS: ${served.join(", ")})`);
          }
        }
      }
    }
    errors.push(...refused);
  }
  return errors;
}

// A step's place under the standard, from the same layers as its harness:
//   { responsibilities, domain, formats: { <work product>: <format> }, produces, requirementsTo }
// Each layer adds responsibilities (remove.responsibilities takes them away),
// may replace the domain (null clears it), lays out each work product its
// formats cover, over what an earlier layer set (null clears them all), and
// may replace who is told the step's requirements (null: no one).
export function resolveStandardScope(registry, { step, workflow = null, organization = null }) {
  const config = registry?.standards ?? {};
  const responsibilities = [];
  let domain = null;
  let formats = {};
  let requirementsTo = [];
  for (const { layer } of layersFor(registry, { step, workflow, organization })) {
    for (const name of list(layer.remove?.responsibilities)) {
      const index = responsibilities.indexOf(name);
      if (index >= 0) responsibilities.splice(index, 1);
    }
    for (const name of list(layer.responsibilities)) if (!responsibilities.includes(name)) responsibilities.push(name);
    if (layer.domain !== undefined) domain = layer.domain ?? null;
    if (layer.formats === null) formats = {};
    for (const id of list(layer.formats)) for (const product of list(config.formats?.[id]?.covers)) formats[product] = id;
    if (layer.requirementsTo !== undefined) requirementsTo = [...new Set(list(layer.requirementsTo))];
  }
  const produces = [...new Set(responsibilities.flatMap((name) => list(config.responsibilities?.[name]?.produces)))];
  return { responsibilities, domain, formats, produces, requirementsTo };
}

// The requirements a step answers for: the standard's and its domain's, for
// the work products it produces. Each output requirement carries the format
// its work product is written in (null: none bound) and the sections of that
// format that meet it (empty: the format has no place for it).
export function stepRequirements(registry, scope, standardId = registry?.standards?.baseline?.standard) {
  const config = registry?.standards ?? {};
  const sources = [[{ kind: "standard", id: standardId }, config.standards?.[standardId]?.requirements ?? []]];
  if (scope.domain) sources.push([{ kind: "domain", id: scope.domain }, config.domains?.[scope.domain]?.requirements ?? []]);
  const process = [];
  const output = [];
  for (const [source, requirements] of sources) {
    for (const requirement of requirements) {
      if (!scope.produces.includes(requirement.governs)) continue;
      if (requirement.kind === "process") {
        process.push({ ...requirement, source });
        continue;
      }
      const format = scope.formats[requirement.governs] ?? null;
      output.push({ ...requirement, source, format, sections: format ? list(config.formats?.[format]?.meets?.[requirement.id]) : [] });
    }
  }
  return { process, output };
}

// One workflow against the baseline standard. steps: the workflow's steps
// (workflowStepIds). Returns which steps answer for each requirement, the
// requirements no step answers for and no tailoring excludes (missing), the
// output requirements a step's format has no section for (unplaced), and
// those whose work product has no format bound yet (noFormat).
export function workflowCoverage(registry, { workflow, steps, organization = null }) {
  const config = registry?.standards ?? {};
  const standardId = config.baseline?.standard;
  const claim = config.baseline?.claims?.[workflow] ?? null;
  const tailoring = claim?.tailoring ?? {};
  const answeredBy = {};
  const unplaced = [];
  const noFormat = [];
  const bySteps = [];
  for (const step of steps) {
    const scope = resolveStandardScope(registry, { step, workflow, organization });
    const requirements = stepRequirements(registry, scope, standardId);
    bySteps.push({ step, scope, requirements });
    for (const requirement of [...requirements.process, ...requirements.output]) {
      if (requirement.source.kind === "standard") (answeredBy[requirement.id] ??= []).push(step);
    }
    for (const requirement of requirements.output) {
      if (!requirement.format) noFormat.push({ id: requirement.id, step, governs: requirement.governs });
      else if (!requirement.sections.length) unplaced.push({ id: requirement.id, step, format: requirement.format, source: requirement.source });
    }
  }
  const all = config.standards?.[standardId]?.requirements ?? [];
  return {
    workflow,
    organization,
    standard: standardId,
    claims: Boolean(claim),
    total: all.length,
    answeredBy,
    answered: all.filter((requirement) => answeredBy[requirement.id]).length,
    tailored: all.filter((requirement) => Object.hasOwn(tailoring, requirement.id)).map((requirement) => requirement.id),
    missing: all.filter((requirement) => !answeredBy[requirement.id] && !Object.hasOwn(tailoring, requirement.id)).map((requirement) => requirement.id),
    unplaced,
    noFormat,
    steps: bySteps,
  };
}

// What stops a claiming workflow: pnpm check fails on each. A workflow that
// claims nothing has none: its coverage is reported, not enforced.
export function coverageErrors(coverage) {
  if (!coverage.claims) return [];
  const where = `workflow ${coverage.workflow}${coverage.organization ? ` for organisation ${coverage.organization}` : ""} claims ${coverage.standard}`;
  return [
    ...coverage.missing.map((id) => `${where}, but no step answers for ${id}: give a step the responsibility for its work product (harness/bindings.mjs), or tailor it out by an owner decision (harness/baseline.mjs)`),
    ...coverage.unplaced.map(({ id, step, format }) => `${where}, but the ${format} format of step ${step} has no section for ${id}: name its section in meets (harness/formats/${format}.mjs)`),
  ];
}

// Where a document meets an output requirement: its format and sections.
function placeOf(config, requirement) {
  const format = requirement.format ? config.formats?.[requirement.format] : null;
  if (!format) return "no layout set yet";
  return requirement.sections.length ? `${format.title}, ${requirement.sections.length > 1 ? "sections" : "section"} ${requirement.sections.join(", ")}` : `${format.title}: no section for it yet`;
}

// The text a step's agent gets for the standard: how it works, what it
// delivers, and where its documents meet each output requirement. Empty when
// the step answers for nothing.
export function stepBrief(registry, scope, standardId = registry?.standards?.baseline?.standard) {
  const config = registry?.standards ?? {};
  const standard = config.standards?.[standardId];
  const { process, output } = stepRequirements(registry, scope, standardId);
  if (!standard || (!process.length && !output.length)) return "";
  const product = (name) => config.workProducts?.[name]?.title ?? name;
  const lines = [`## The standard you work to: ${standard.title}${standard.status === "draft" ? " (draft)" : ""}`, ""];
  lines.push(`You answer for: ${scope.produces.map(product).join(", ")}.`, "");
  if (process.length) {
    lines.push("How you work:", "");
    for (const requirement of process) lines.push(`- ${requirement.id}: ${requirement.says}`);
    lines.push("");
  }
  if (output.length) {
    lines.push("What you deliver, and where your document meets it:", "");
    for (const requirement of output) lines.push(`- ${requirement.id}: ${requirement.says} (${placeOf(config, requirement)})`);
    lines.push("");
  }
  return lines.join("\n");
}

// The output requirements a grader checks in a step's documents: those
// checked by a grader, for the work products its formats lay out, each with
// the sections that meet it.
export function documentRequirements(registry, scope, standardId = registry?.standards?.baseline?.standard) {
  return stepRequirements(registry, scope, standardId).output.filter((requirement) => requirement.checkedBy === "grader" && requirement.format);
}

// The text a step's documents are written and graded to: what its writer is
// given and its grader checks. Empty when a grader checks nothing in them.
export function documentBrief(registry, scope, standardId = registry?.standards?.baseline?.standard) {
  const config = registry?.standards ?? {};
  const standard = config.standards?.[standardId];
  const requirements = documentRequirements(registry, scope, standardId);
  if (!standard || !requirements.length) return "";
  const from = [`${standard.title}${standard.status === "draft" ? " (draft)" : ""}`, ...(requirements.some((requirement) => requirement.source.kind === "domain") ? [`the ${scope.domain} domain`] : [])].join(" and ");
  return [
    "## The company standard's requirements for this document",
    "",
    `From ${from}. The document meets each requirement below in the sections named. A grader checks each one: a requirement the document does not meet is a required revision, named by its id.`,
    "",
    ...requirements.map((requirement) => `- ${requirement.id}: ${requirement.says} (${placeOf(config, requirement)})`),
    "",
  ].join("\n");
}

// What a step is told once the baseline standard is approved, whatever its
// status now: who its requirementsTo names, the text for its agent and the
// text for its documents. A domain still in draft is left out (leftOut names
// it and its requirements). null when the step names no one or answers for
// nothing.
export function plannedRequirements(registry, { step, workflow = null, organization = null }) {
  const config = registry?.standards ?? {};
  const standardId = config.baseline?.standard;
  if (!config.standards?.[standardId]) return null;
  const scope = resolveStandardScope(registry, { step, workflow, organization });
  if (!scope.requirementsTo.length) return null;
  const draftDomain = scope.domain && config.domains?.[scope.domain]?.status !== "approved" ? scope.domain : null;
  const told = draftDomain ? { ...scope, domain: null } : scope;
  const agent = stepBrief(registry, told, standardId) || null;
  const document = documentBrief(registry, told, standardId) || null;
  if (!agent && !document) return null;
  const leftOut = draftDomain ? { domain: draftDomain, ids: (config.domains[draftDomain].requirements ?? []).filter((requirement) => scope.produces.includes(requirement.governs)).map((requirement) => requirement.id) } : null;
  return { to: [...scope.requirementsTo], agent, document, leftOut };
}

// What a step's harness variant carries (scripts/prepare-harness.mjs):
//   { to, agent, document }
// null while the baseline standard is not approved, so draft wording never
// reaches an agent, and for a step that names no one.
export function requirementsFor(registry, { step, workflow = null, organization = null }) {
  const config = registry?.standards ?? {};
  if (config.standards?.[config.baseline?.standard]?.status !== "approved") return null;
  const planned = plannedRequirements(registry, { step, workflow, organization });
  return planned ? { to: planned.to, agent: planned.agent, document: planned.document } : null;
}

const cell = (value) => String(value ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const row = (values) => `| ${values.map(cell).join(" | ")} |`;
const header = (titles) => [row(titles), `|${titles.map(() => "---").join("|")}|`];

// harness/standards-resolved.md: the configuration as each step sees it, for
// review. workflows: [{ key, title, steps }].
export function standardsReport(registry, { workflows, headerLine }) {
  const config = registry?.standards ?? {};
  const standardId = config.baseline?.standard;
  const standard = config.standards?.[standardId];
  const product = (name) => config.workProducts?.[name]?.title ?? name;
  const order = new Map(allRequirements(config).map((requirement, index) => [requirement.id, index]));
  const inOrder = (ids) => [...ids].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
  const label = ({ key, title }) => `${title}, \`${key}\``;
  const coverages = workflows.map((workflow) => ({ ...workflow, coverage: workflowCoverage(registry, { workflow: workflow.key, steps: workflow.steps }) }));
  const approved = standard?.status === "approved";
  const out = [`<!-- ${headerLine} -->`, "", "# Standards and output formats, as each step sees them", ""];
  out.push(
    `Generated from \`harness/baseline.mjs\`, \`harness/standards/\`, \`harness/formats/\`, \`harness/work-products.mjs\`, \`harness/responsibilities.mjs\`, \`harness/domains.mjs\`, and the \`responsibilities\`, \`domain\`, \`formats\` and \`requirementsTo\` of each step in \`harness/bindings.mjs\` (see \`harness/README.md\`, "Standards and output formats"). ${approved ? "The steps whose `requirementsTo` names someone are told their requirements: see \"What each step is told\"." : "The baseline standard is a draft, so no agent is told any of this yet. Once its status is `approved`, the steps whose `requirementsTo` names someone are told what \"What each step is told\" shows."}`,
    "",
  );
  if (!standard) return `${out.join("\n")}\nNo baseline standard is set.\n`;
  out.push(`**Baseline standard:** ${standard.title} (\`${standardId}\`), status **${standard.status}**.`, "");
  if (standard.note) out.push(`> ${standard.note}`, "");
  for (const reference of standard.references ?? []) out.push(`- ${reference.id}: ${reference.title}${reference.url ? ` (${reference.url})` : ""}${reference.note ? `. ${reference.note}` : ""}`);
  if (standard.references?.length) out.push("");

  out.push("## Coverage by workflow", "");
  out.push(...header(["Workflow", "Claims the baseline", "Requirements answered for", "Answered for by no step", "Tailored out", "Output requirements with no section", "Output requirements with no format yet"]));
  for (const scope of coverages) {
    const { coverage } = scope;
    const unique = (entries) => new Set(entries.map((entry) => entry.id)).size;
    out.push(row([label(scope), coverage.claims ? "yes: enforced by pnpm check" : "no: reported only", `${coverage.answered} of ${coverage.total}`, coverage.missing.length, coverage.tailored.length, unique(coverage.unplaced), unique(coverage.noFormat)]));
  }
  out.push("");

  out.push("## Steps by workflow", "");
  for (const scope of coverages) {
    const { coverage } = scope;
    out.push(`### ${label(scope)}`, "");
    out.push(...header(["Step", "Responsibilities", "Domain", "Formats", "Answers for", "Told to"]));
    for (const { step, scope, requirements } of coverage.steps) {
      const formats = Object.entries(scope.formats).map(([name, format]) => `${product(name)}: \`${format}\``).join("; ");
      const ids = inOrder([...requirements.process, ...requirements.output].map((requirement) => requirement.id));
      out.push(row([step, scope.responsibilities.join(", ") || "none", scope.domain ?? "none", formats || "none", ids.length ? `${plural(ids.length, "requirement")}: ${ids.join(", ")}` : "nothing", scope.requirementsTo.join(", ") || "no one"]));
    }
    out.push("");
    if (coverage.claims && coverage.missing.length) out.push(`Answered for by no step: ${coverage.missing.join(", ")}.`, "");
    if (coverage.unplaced.length) out.push(`No section in the step's format: ${coverage.unplaced.map(({ id, step, format }) => `${id} (${step}, \`${format}\`)`).join(", ")}.`, "");
  }

  const iso = coverages.find(({ coverage }) => coverage.claims) ?? coverages[0];
  out.push("## Requirements of the baseline standard", "");
  out.push(`In the company's words, never the standard's. The last column is the step that answers for each in the ${iso ? `${iso.title} workflow` : "first workflow"}.`, "");
  for (const process of standard.processes ?? []) {
    out.push(`### ${process.id}: ${process.title}`, "");
    if (process.purpose) out.push(process.purpose, "");
    if (process.objectives?.length) {
      out.push("Objectives:", "");
      for (const objective of process.objectives) out.push(`- ${objective.id}: ${objective.says}`);
      out.push("");
    }
    const activities = process.activities ?? [];
    const own = (standard.requirements ?? []).filter((requirement) => (requirement.activity ? activities.some((activity) => activity.id === requirement.activity) : list(requirement.objectives).some((objective) => objective.startsWith(`${process.id}.`))));
    out.push(...header(["Id", "Activity", "Kind", "Governs", "Requirement", "Checked by", "Answered for by"]));
    for (const requirement of own) {
      const activity = activities.find((entry) => entry.id === requirement.activity);
      out.push(row([requirement.id, activity ? `${activity.id} ${activity.title}` : list(requirement.objectives).join(", "), requirement.kind, product(requirement.governs), requirement.says, requirement.checkedBy, (iso?.coverage.answeredBy[requirement.id] ?? []).join(", ") || "no step"]));
    }
    out.push("");
  }
  const domains = Object.entries(config.domains ?? {});
  if (domains.length) {
    out.push("## Domain requirements", "");
    for (const [id, domain] of domains) {
      out.push(`### \`${id}\`: ${domain.description} (${domain.status})`, "");
      out.push(...header(["Id", "Kind", "Governs", "Requirement", "Checked by"]));
      for (const requirement of domain.requirements ?? []) out.push(row([requirement.id, requirement.kind, product(requirement.governs), requirement.says, requirement.checkedBy]));
      out.push("");
    }
  }

  out.push("## Output formats", "");
  for (const [id, format] of Object.entries(config.formats ?? {})) {
    out.push(`### \`${id}\`: ${format.title}`, "");
    out.push(`Lays out ${list(format.covers).map(product).join(" and ")}${format.file ? `, in \`${format.file}\`` : ""}.${format.source ? ` The agent learns the layout from \`${format.source}\`.` : ""}`, "");
    out.push(...header(["Section", "Heading", "Meets"]));
    for (const section of format.sections ?? []) {
      const meets = Object.entries(format.meets ?? {}).filter(([, places]) => list(places).includes(String(section.id))).map(([requirementId]) => requirementId);
      out.push(row([section.id, section.heading, meets.join(", ")]));
    }
    out.push("");
  }

  out.push("## Work products", "");
  out.push(...header(["Work product", "Id", "Where a project keeps it today", `Name in ${standardId}`]));
  for (const [name, entry] of Object.entries(config.workProducts ?? {})) {
    const theirs = Object.entries(standard.workProducts ?? {}).filter(([, mapped]) => mapped === name).map(([title]) => title);
    out.push(row([entry.title, `\`${name}\``, entry.today ?? "nowhere yet", theirs.join(", ")]));
  }
  out.push("");

  const told = coverages.flatMap((workflow) => workflow.coverage.steps.map(({ step }) => ({ workflow, step, planned: plannedRequirements(registry, { step, workflow: workflow.key }) })).filter((entry) => entry.planned));
  if (told.length) {
    out.push("## What each step is told", "");
    out.push(
      approved
        ? "Each step whose `requirementsTo` names someone, and the texts its harness carries: the agent's goes at the end of its instructions, and the document's goes to the writer its run starts and to the graders of its documents (lib/standards.mjs)."
        : "Each step whose `requirementsTo` names someone, and the texts it will be told once the baseline standard's status is `approved`. No agent is told them while it is a draft.",
      "",
    );
    const whom = { agent: "its agent", grader: "its grader" };
    for (const { workflow, step, planned } of told) {
      out.push(`### ${step}, in ${label(workflow)}`, "");
      out.push(`Told to ${planned.to.map((recipient) => whom[recipient] ?? recipient).join(" and ")}${approved ? "." : ", once the standard is approved."}${planned.leftOut ? ` The \`${planned.leftOut.domain}\` domain is a draft, so its requirements${planned.leftOut.ids.length ? ` (${planned.leftOut.ids.join(", ")})` : ""} are left out until it is approved.` : ""}`, "");
      if (planned.to.includes("agent") && planned.agent) out.push("For its agent's instructions:", "", "```markdown", planned.agent.trimEnd(), "```", "");
      const documentTo = [...(planned.to.includes("agent") ? ["writer"] : []), ...(planned.to.includes("grader") ? ["graders"] : [])];
      if (planned.document) out.push(`For its documents' ${documentTo.join(" and ")}:`, "", "```markdown", planned.document.trimEnd(), "```", "");
    }
  }
  return `${out.join("\n").trimEnd()}\n`;
}
