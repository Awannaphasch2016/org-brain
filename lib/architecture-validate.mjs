import { listRequirementIds, sha256 } from "./srs-validate.mjs";
import { ciConfigFromArchitecture, technologyErrors } from "./run-config.mjs";

const SECTIONS = [
  "Introduction",
  "Constraints",
  "Components",
  "Interfaces",
  "Data",
  "Decisions and deferrals",
  "Candidates",
  "Prototype and proof",
  "Traceability",
];

// Agreed 13 Nov (Phase 4 A2/A3): each key design decision compares at least
// two options, each risky claim cites proof, and every SRS requirement is
// traced to a component or marked N/A with a reason.
function entries(body, prefix) {
  const heads = [...String(body ?? "").matchAll(new RegExp(`^### (${prefix}-\\d{3})\\b.*$`, "gm"))];
  return heads.map((head, index) => ({
    id: head[1],
    body: body.slice(head.index + head[0].length, heads[index + 1]?.index ?? body.length),
  }));
}

// The fields of a D-nnn decision and a P-nnn proof.
const FIELD_LINE = /^(?:[-*]\s+)?(?:Options|Chosen|Reason|Claim|Method|Result|Evidence):/i;

// A field's value, on its own line or the next one. A field left empty takes
// nothing from the field after it.
function line(body, name) {
  const match = String(body ?? "").match(new RegExp(`^\\s*(?:[-*]\\s+)?${name}:\\s*(.*)$`, "im"));
  if (!match) return null;
  const value = match[1].trim();
  return FIELD_LINE.test(value) ? "" : value;
}

function optionCount(body) {
  const inline = line(body, "Options");
  const bullets = [...String(body ?? "").matchAll(/^\s*[-*]\s+Option\b.*$/gim)].length;
  const listed = inline ? inline.split(/\s*(?:;|\|| vs\.? )\s*/i).filter(Boolean).length : 0;
  return Math.max(bullets, listed);
}

function candidateErrors(architecture) {
  const errors = [];
  const decisions = entries(sectionBody(architecture, "Candidates"), "D");
  if (sectionBody(architecture, "Candidates") !== null && decisions.length === 0) errors.push("Candidates has no D-nnn decision");
  for (const decision of decisions) {
    if (optionCount(decision.body) < 2) errors.push(`${decision.id} compares fewer than two options`);
    if (!line(decision.body, "Chosen")) errors.push(`${decision.id} is missing Chosen`);
    if (!line(decision.body, "Reason")) errors.push(`${decision.id} is missing Reason`);
  }
  return errors;
}

function proofFindings(architecture) {
  const errors = [];
  const pending = [];
  const body = sectionBody(architecture, "Prototype and proof");
  const proofs = entries(body, "P");
  if (body !== null && proofs.length === 0) errors.push("Prototype and proof has no P-nnn entry");
  for (const proof of proofs) {
    for (const name of ["Claim", "Method", "Result"]) {
      if (!line(proof.body, name)) errors.push(`${proof.id} is missing ${name}`);
    }
    const evidence = line(proof.body, "Evidence");
    if (!evidence || /^none\b/i.test(evidence)) errors.push(`${proof.id} is missing Evidence`);
    else if (/^pending\b/i.test(evidence)) pending.push(proof.id);
  }
  return { errors, pending };
}

function traceabilityErrors(architecture, known, components) {
  const body = sectionBody(architecture, "Traceability");
  if (body === null) return [];
  const errors = [];
  const lines = body.split("\n");
  for (const id of known) {
    const rows = lines.filter((text) => new RegExp(`\\b${id}\\b`).test(text));
    if (rows.length === 0) {
      errors.push(`Traceability does not trace ${id}`);
      continue;
    }
    const traced = rows.some((text) => (text.match(/\bC-\d{3}\b/g) ?? []).some((component) => components.has(component)));
    const exempt = rows.some((text) => /\bN\/A\b/.test(text) && text.replace(/[|\s]/g, "").length > `${id}N/A`.length + 3);
    if (!traced && !exempt) errors.push(`Traceability traces ${id} to no component and gives no N/A reason`);
    for (const text of rows) {
      for (const component of text.match(/\bC-\d{3}\b/g) ?? []) {
        if (!components.has(component)) errors.push(`Traceability cites unknown component ${component}`);
      }
    }
  }
  return errors;
}

function sectionBody(markdown, title) {
  const pattern = new RegExp(`^# ${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "im");
  const match = pattern.exec(markdown);
  if (!match) return null;
  const rest = markdown.slice(match.index + match[0].length);
  const next = rest.search(/^# /m);
  return next === -1 ? rest : rest.slice(0, next);
}

// structure 2 (T2): the Technology decisions table is required and nothing in
// it may be deferred. A document declares it with "Architecture structure: 2";
// the architecture unit always validates with it.
export function usesArchitectureStructure2(architecture) {
  return /^Architecture structure:\s*2\s*$/m.test(String(architecture ?? ""));
}

export function validateArchitecture({ architecture = "", srs = "", structure = 1 }) {
  const errors = [];
  const warnings = [];
  const structure2 = structure === 2 || usesArchitectureStructure2(architecture);
  if (structure === 2 && !usesArchitectureStructure2(architecture)) errors.push('the architecture must declare "Architecture structure: 2" in its Introduction');
  if (structure2) errors.push(...technologyErrors(architecture));
  for (const title of SECTIONS) {
    if (sectionBody(architecture, title) === null) errors.push(`missing required section: ${title}`);
  }
  const known = new Set(listRequirementIds(srs));
  if (known.size === 0) errors.push("the SRS has no functional or nonfunctional requirement ids");
  const components = [...architecture.matchAll(/^### (C-\d{3})\b.*$/gm)];
  if (components.length === 0) errors.push("architecture has no C-nnn components");
  const seen = new Set();
  const covered = new Set();
  for (let index = 0; index < components.length; index += 1) {
    const id = components[index][1];
    if (seen.has(id)) errors.push(`duplicate component id: ${id}`);
    seen.add(id);
    const start = components[index].index + components[index][0].length;
    const end = components[index + 1]?.index ?? architecture.length;
    const body = architecture.slice(start, end);
    const source = body.match(/^\s*(?:[-*]\s+)?Source:\s*(.+)$/im);
    if (!source) {
      errors.push(`${id} is missing a Source`);
    } else {
      const refs = source[1].match(/\b(?:FR|NFR)-\d{3}\b/g) ?? [];
      if (refs.length === 0) errors.push(`${id} Source must cite an FR or NFR id`);
      for (const ref of refs) {
        if (known.has(ref)) covered.add(ref);
        else errors.push(`${id} cites unknown requirement ${ref}`);
      }
    }
    if (/shall\s+(?:support|provide|allow)\s+external customer/i.test(body)) {
      errors.push(`${id} reintroduces external customer access`);
    }
  }
  errors.push(...candidateErrors(architecture));
  const proof = proofFindings(architecture);
  errors.push(...proof.errors);
  for (const id of proof.pending) warnings.push(`${id} evidence is pending`);
  errors.push(...traceabilityErrors(architecture, known, seen));
  const cited = architecture.match(/SRS baseline:\s*([a-f0-9]{64})/i);
  const actual = sha256(srs);
  if (!cited) errors.push("architecture is missing an SRS baseline sha256");
  else if (cited[1] !== actual) errors.push("SRS baseline hash does not match the supplied SRS");
  const ok = errors.length === 0;
  const report = [
    "# Architecture validation report",
    "",
    `Result: ${ok ? "pass" : "fail"}`,
    "",
    "## Errors",
    "",
    ...(errors.length ? errors.map((error) => `- ${error}`) : ["- none"]),
    "",
    "## Warnings",
    "",
    ...(warnings.length ? warnings.map((warning) => `- ${warning}`) : ["- none"]),
    "",
  ].join("\n");
  return {
    ok,
    errors,
    warnings,
    report,
    srsSha256: actual,
    components: [...seen],
    requirements: [...known],
    covered: [...covered],
    decisions: entries(sectionBody(architecture, "Candidates"), "D").map((entry) => entry.id),
    proofsPending: proof.pending,
    structure: structure2 ? 2 : 1,
    ciConfig: structure2 ? ciConfigFromArchitecture(architecture) : null,
  };
}
