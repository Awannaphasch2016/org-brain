import { listRequirementIds } from "./srs-validate.mjs";
const BLOCK = /^## (ISS-\d{3})\s*$/gm;

// A value may start on the line below its name. When that line is itself a
// field or a heading, the named field is empty and counts as missing.
const EMPTY_FIELD = "\\s*\\n\\s*(?:#{1,6}\\s|(?:[-*]\\s+)?(?:Title|Source|Requirements|Depends|Acceptance):)";

function field(body, name) {
  const match = body.match(new RegExp(`^\\s*(?:[-*]\\s+)?${name}:(?!${EMPTY_FIELD})\\s*(.+)$`, "im"));
  return match ? match[1].trim() : null;
}

export function parseIssues(markdown) {
  const matches = [...markdown.matchAll(BLOCK)];
  return matches.map((match, index) => {
    const start = match.index + match[0].length;
    const end = matches[index + 1]?.index ?? markdown.length;
    const body = markdown.slice(start, end);
    const dependsRaw = field(body, "Depends") ?? "";
    const depends =
      dependsRaw.toLowerCase() === "none"
        ? []
        : (dependsRaw.match(/\bISS-\d{3}\b/g) ?? []);
    return {
      id: match[1],
      title: field(body, "Title"),
      source: field(body, "Source"),
      requirements: field(body, "Requirements"),
      depends,
      acceptance: field(body, "Acceptance"),
      body,
    };
  });
}

// Agreed 13 Nov (Phase 4 A3): every architecture component is built by at
// least one issue, and each issue names the SRS requirements it delivers, so
// the trace runs FR/NFR -> C-nnn -> ISS-nnn.
export function validateFeatureIssues({ issuesMarkdown = "", architecture = "", srs = "" }) {
  const errors = [];
  const issues = parseIssues(issuesMarkdown);
  if (issues.length === 0) errors.push("no ISS-nnn issues were found");
  const ids = new Set();
  const components = new Set([...architecture.matchAll(/\bC-\d{3}\b/g)].map((match) => match[0]));
  const declared = new Set([...architecture.matchAll(/^### (C-\d{3})\b/gm)].map((match) => match[1]));
  const knownRequirements = new Set(srs ? listRequirementIds(srs) : []);
  for (const issue of issues) {
    if (ids.has(issue.id)) errors.push(`duplicate issue id: ${issue.id}`);
    ids.add(issue.id);
    if (!issue.title) errors.push(`${issue.id} is missing a Title`);
    if (!issue.acceptance) errors.push(`${issue.id} is missing Acceptance`);
    const sources = issue.source?.match(/\bC-\d{3}\b/g) ?? [];
    if (sources.length === 0) errors.push(`${issue.id} is missing a component Source`);
    for (const source of sources) {
      if (!components.has(source)) errors.push(`${issue.id} cites unknown component ${source}`);
    }
    const requirements = issue.requirements?.match(/\b(?:FR|NFR)-\d{3}\b/g) ?? [];
    if (requirements.length === 0) errors.push(`${issue.id} is missing Requirements (FR-nnn or NFR-nnn)`);
    for (const requirement of requirements) {
      if (knownRequirements.size > 0 && !knownRequirements.has(requirement)) errors.push(`${issue.id} cites unknown requirement ${requirement}`);
    }
    if (/shall\s+(?:support|provide|allow)\s+external customer/i.test(issue.body)) {
      errors.push(`${issue.id} reintroduces external customer access`);
    }
  }
  const built = new Set(issues.flatMap((issue) => issue.source?.match(/\bC-\d{3}\b/g) ?? []));
  for (const component of declared) {
    if (!built.has(component)) errors.push(`no issue builds component ${component}`);
  }
  for (const issue of issues) {
    for (const dependency of issue.depends) {
      if (!ids.has(dependency)) errors.push(`${issue.id} depends on unknown ${dependency}`);
      if (dependency === issue.id) errors.push(`${issue.id} depends on itself`);
    }
  }
  const order = [];
  const pending = new Map(issues.map((issue) => [issue.id, new Set(issue.depends)]));
  while (pending.size > 0) {
    const ready = [...pending.entries()].filter(([, deps]) => [...deps].every((dep) => !pending.has(dep)));
    if (ready.length === 0) {
      errors.push(`dependency cycle among ${[...pending.keys()].join(", ")}`);
      break;
    }
    for (const [id] of ready) {
      order.push(id);
      pending.delete(id);
    }
  }
  const ok = errors.length === 0;
  return {
    ok,
    errors,
    warnings: [],
    order,
    issues,
    report: ["# Issue-plan validation report", "", `Result: ${ok ? "pass" : "fail"}`, "", "## Errors", "", ...(errors.length ? errors.map((error) => `- ${error}`) : ["- none"]), ""].join("\n"),
  };
}

export function planGithubIssueWrites({ fixture, merged, issues }) {
  if (fixture) return { ok: false, error: "Refusing to create GitHub issues from a fixture." };
  if (!merged) return { ok: false, error: "Refusing to create GitHub issues before the plan pull request is merged." };
  return {
    ok: true,
    requests: issues.map((issue) => ({
      method: "POST",
      path: "/issues",
      title: issue.title,
    })),
  };
}
