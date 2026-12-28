// Structure 2 of the SRS (docs/agent-architecture/srs.md): the sixteen
// sections modelled on the structure of WP-SR-RS-01 and ISO/IEC/IEEE 29148.
// These are the rules a program can check. Judgement (is a requirement clear,
// is a diagram right) belongs to the SRS Verifier's rubric.

export const SRS_SECTIONS = Object.freeze([
  "Document control",
  "Purpose, background and scope",
  "In scope and out of scope",
  "Definitions",
  "Users, actors and responsibilities",
  "Account lifecycle and access control",
  "Permission matrix",
  "System context and external interfaces",
  "Behaviour and interaction diagrams",
  "Functional requirements",
  "Non-functional requirements",
  "Acceptance criteria and verification",
  "End-to-end reference scenarios",
  "Constraints, assumptions and dependencies",
  "Open items and decisions",
  "Traceability and references",
]);

export const NFR_CATEGORIES = Object.freeze([
  "Performance",
  "Capacity and scalability",
  "Availability",
  "Reliability",
  "Security",
  "Authentication and authorization",
  "Privacy and data protection",
  "Usability and accessibility",
  "Browser and device compatibility",
  "Data retention and recovery",
  "Logging and monitoring",
  "Maintainability and operational support",
]);

export const NFR_DECISIONS = Object.freeze(["specified", "default", "open item", "not applicable"]);
export const PRIORITIES = Object.freeze(["must", "should"]);
export const REQUIREMENT_STATUSES = Object.freeze(["approved", "proposed", "withdrawn"]);
export const VERIFICATION_METHODS = Object.freeze(["test", "inspection", "demonstration", "analysis"]);
const REGISTER_COLUMNS = ["version", "date", "change", "change request", "verification", "validation", "author"];
// Sections that may never be "Not applicable".
const ALWAYS = new Set([1, 2, 3, 4, 5, 8, 10, 11, 12, 14, 15, 16]);

export function usesStructure2(srs) {
  return /^\s*(?:[-*]\s+)?SRS structure:\s*2\s*$/im.test(String(srs ?? ""));
}

export function srsSections(srs) {
  const text = String(srs ?? "");
  const heads = [...text.matchAll(/^## (\d{1,2})\. (.+?)\s*$/gm)];
  return heads.map((head, index) => ({
    number: Number(head[1]),
    title: head[2],
    body: text.slice(head.index + head[0].length, heads[index + 1]?.index ?? text.length).trim(),
  }));
}

function notApplicable(body) {
  return /^Not applicable:\s*\S.{9,}/im.test(body);
}

function tables(body) {
  const out = [];
  let current = null;
  for (const line of String(body ?? "").split("\n")) {
    if (/^\s*\|.*\|\s*$/.test(line)) {
      const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
      if (!current) {
        current = { header: cells.map((cell) => cell.toLowerCase()), rows: [] };
        out.push(current);
      } else if (!cells.every((cell) => /^:?-{2,}:?$/.test(cell))) {
        current.rows.push(cells);
      }
    } else {
      current = null;
    }
  }
  return out;
}

function requirementBlocks(srs) {
  const text = String(srs ?? "");
  const heads = [...text.matchAll(/^#{2,4} ((?:FR|NFR|AC)-\d{3})\b.*$/gm)];
  return heads.map((head, index) => {
    const end = text.slice(head.index + head[0].length).search(/^#{1,4} /m);
    const stop = end === -1 ? text.length : head.index + head[0].length + end;
    return { id: head[1], body: text.slice(head.index + head[0].length, Math.min(stop, heads[index + 1]?.index ?? text.length)) };
  });
}

// A value may start on the line below its name. When that line is itself a
// field or a heading, the named field is empty and counts as missing.
const EMPTY_FIELD = "\\s*\\n\\s*(?:#{1,6}\\s|(?:[-*]\\s+)?(?:Category|Source|Priority|Verification|Status|Checked by)\\s*:)";

function field(body, name) {
  return body.match(new RegExp(`^\\s*(?:[-*]\\s+)?${name}\\s*:(?!${EMPTY_FIELD})\\s*(.+)$`, "im"))?.[1]?.trim() ?? null;
}

// Who or what checks an acceptance criterion. An automated test runs in the
// build and test phases; Browser runs in the project check's verification
// (scripts/project-verify.mjs); Hosting needs the deployed environment; Person
// needs someone to look. Hosting and Person are shown at the SRS gate.
export const CHECKERS = Object.freeze(["automated test", "browser", "hosting", "person"]);

export function acceptanceCheckers(srs) {
  const out = [];
  for (const block of requirementBlocks(srs)) {
    if (!block.id.startsWith("AC-")) continue;
    out.push({ id: block.id, checker: String(field(block.body, "Checked by") ?? "").toLowerCase() });
  }
  return out;
}

export function structureErrors(srs) {
  const errors = [];
  if (!usesStructure2(srs)) {
    errors.push('the SRS must declare "SRS structure: 2" in its document control section');
    return errors;
  }
  const sections = srsSections(srs);
  const byNumber = new Map(sections.map((section) => [section.number, section]));
  SRS_SECTIONS.forEach((title, index) => {
    const number = index + 1;
    const section = byNumber.get(number);
    if (!section) {
      errors.push(`missing section ${number}. ${title}`);
      return;
    }
    if (section.title.toLowerCase() !== title.toLowerCase()) errors.push(`section ${number} must be titled "${title}"`);
    if (!section.body) errors.push(`section ${number}. ${title} is empty; write it, or "Not applicable: <reason>"`);
    else if (notApplicable(section.body) && ALWAYS.has(number)) errors.push(`section ${number}. ${title} cannot be "Not applicable"`);
  });
  const body = (number) => byNumber.get(number)?.body ?? "";
  const multiple = /^\s*(?:[-*]\s+)?Users:\s*multiple\b/im.test(String(srs));

  // 1. Version register.
  const register = tables(body(1)).find((table) => REGISTER_COLUMNS.every((column) => table.header.includes(column)));
  if (!register) errors.push(`section 1 needs a version register table with the columns: ${REGISTER_COLUMNS.join(", ")}`);
  else if (register.rows.length === 0) errors.push("the version register has no version row");

  // 6 and 7. Accounts and permissions, when there is more than one user.
  if (multiple) {
    if (notApplicable(body(6))) errors.push("section 6 cannot be \"Not applicable\" when Users: multiple; say how accounts are created, changed, and removed");
    {
      const matrix = tables(body(7)).find((table) => table.header[0] === "action" && table.header.includes("source") && table.header.length >= 3);
      if (!matrix || matrix.rows.length === 0) errors.push("section 7 needs a permission matrix table (Action, one column per role, Source) when Users: multiple");
    }
  }

  // 8. A context diagram and the external interfaces.
  if (!/```mermaid\b[\s\S]+?```/.test(body(8))) errors.push("section 8 needs a system context diagram (a mermaid block)");
  if (!tables(body(8)).some((table) => table.header.includes("interface") && table.header.includes("source"))) {
    errors.push("section 8 needs an external interfaces table (External party, Interface, Source)");
  }

  // 9. Each diagram names the requirements it shows.
  const known = new Set(requirementBlocks(srs).map((block) => block.id));
  if (byNumber.has(9) && !notApplicable(body(9))) {
    const parts = body(9).split(/```mermaid\b/).slice(1);
    if (parts.length === 0) errors.push("section 9 needs at least one diagram (a mermaid block), or \"Not applicable: <reason>\"");
    parts.forEach((part, index) => {
      const after = part.slice(part.indexOf("```") + 3).split(/```mermaid\b|^### /m)[0];
      const shows = after.match(/^\s*Shows:\s*(.+)$/im)?.[1] ?? "";
      const ids = shows.match(/\b(?:FR|NFR|AC)-\d{3}\b/g) ?? [];
      if (ids.length === 0) errors.push(`diagram ${index + 1} in section 9 needs a "Shows:" line naming the requirements it shows`);
      for (const id of ids) if (!known.has(id)) errors.push(`diagram ${index + 1} in section 9 shows unknown ${id}`);
    });
  }

  // 10 and 11. Fields of every requirement.
  const acceptance = new Set([...known].filter((id) => id.startsWith("AC-")));
  for (const block of requirementBlocks(srs)) {
    if (block.id.startsWith("AC-")) continue;
    const status = String(field(block.body, "Status") ?? "").toLowerCase();
    if (!REQUIREMENT_STATUSES.includes(status)) errors.push(`${block.id} needs Status: Approved, Proposed, or Withdrawn`);
    if (status === "withdrawn") continue;
    if (!field(block.body, "Category")) errors.push(`${block.id} needs a Category`);
    if (!PRIORITIES.includes(String(field(block.body, "Priority") ?? "").toLowerCase())) errors.push(`${block.id} needs Priority: Must or Should`);
    const verification = field(block.body, "Verification") ?? "";
    const cited = verification.match(/\bAC-\d{3}\b/g) ?? [];
    const method = VERIFICATION_METHODS.some((name) => new RegExp(`\\b${name}\\b`, "i").test(verification));
    if (cited.length === 0 && !method) errors.push(`${block.id} needs a Verification: an AC-nnn, or Test, Inspection, Demonstration, or Analysis`);
    for (const id of cited) if (!acceptance.has(id)) errors.push(`${block.id} Verification cites unknown ${id}`);
  }

  // 12. Who or what checks each acceptance criterion. Live 2026-11-30: nine
  // criteria could only be checked on a live deployment or a person's phone,
  // and that first showed at UAT, where the owner was asked to check them.
  for (const block of requirementBlocks(srs)) {
    if (!block.id.startsWith("AC-")) continue;
    const checker = String(field(block.body, "Checked by") ?? "").toLowerCase();
    if (!CHECKERS.includes(checker)) errors.push(`${block.id} needs "Checked by: Automated test, Browser, Hosting, or Person"`);
  }

  // 11. Every non-functional category has an applicability decision.
  const applicability = tables(body(11)).find((table) => table.header[0] === "category" && table.header.includes("decision"));
  if (!applicability) {
    errors.push("section 11 needs an applicability table (Category, Decision, Reference or reason)");
  } else {
    const decisionAt = applicability.header.indexOf("decision");
    const rows = new Map(applicability.rows.map((row) => [row[0].toLowerCase(), row]));
    for (const category of NFR_CATEGORIES) {
      const row = rows.get(category.toLowerCase());
      if (!row) {
        errors.push(`section 11 applicability table has no row for ${category}`);
        continue;
      }
      if (!NFR_DECISIONS.includes(String(row[decisionAt] ?? "").toLowerCase())) errors.push(`${category}: Decision must be Specified, Default, Open item, or Not applicable`);
      else if (!row.slice(decisionAt + 1).some((cell) => cell)) errors.push(`${category}: give the requirement, default, open item, or reason`);
    }
  }
  return errors;
}

export function sectionStatus(srs) {
  const byNumber = new Map(srsSections(srs).map((section) => [section.number, section]));
  return SRS_SECTIONS.map((title, index) => {
    const section = byNumber.get(index + 1);
    return { number: index + 1, title, state: !section?.body ? "missing" : notApplicable(section.body) ? "not applicable" : "present" };
  });
}
