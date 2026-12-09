// The baselined project documents, in one place: what each is called, which
// branches its pull requests and recording pull requests use, and which
// earlier baselines it cites when it is recorded. baseline.mjs, github.mjs,
// and recording-pr.mjs read it, so a new phase document is one entry here.
//
// sources: baseline field -> [earlier block, field of that block's baseline].
export const DOCUMENTS = Object.freeze({
  tor: Object.freeze({
    label: "TOR",
    sourcePrefixes: ["tor/{id}/"],
    recordingPrefix: "tor/{id}/baseline/",
    sources: {},
  }),
  projectPlan: Object.freeze({
    label: "project plan",
    sourcePrefixes: ["project-plan/{id}/"],
    recordingPrefix: "project-plan/{id}/baseline/",
    sources: { sourceTorCommit: ["tor", "mergeCommit"] },
  }),
  srs: Object.freeze({
    label: "SRS",
    // A change-control pull request also produces an SRS baseline.
    sourcePrefixes: ["spec/{id}/srs/", "change/{id}/"],
    recordingPrefix: "spec/{id}/srs-baseline/",
    // A project that starts from a brief has no srs block until its SRS is
    // recorded (the UI/UX workflow's web design specification).
    defaultPath: "docs/srs.md",
    sources: {
      sourceTorCommit: ["tor", "mergeCommit"],
      sourcePlanCommit: ["projectPlan", "mergeCommit"],
      sourcePlanSha256: ["projectPlan", "sha256"],
    },
  }),
  // Plan #347 (owner, 2026-12-08): the UI/UX design. On the UI/UX workflow
  // it is the screens the uiux agent built from the approved web design
  // specification, with the design document (agents/uiux). On the first
  // revision of that workflow it was drawn in Figma by the designer, and
  // Karant opened its pull request with the design document, the scripts
  // that drew it, and the provenance record (lib/design-runs.mjs).
  uiux: Object.freeze({
    label: "UI/UX design",
    sourcePrefixes: ["uiux/{id}/"],
    recordingPrefix: "uiux/{id}/baseline/",
    defaultPath: "docs/uiux-design.md",
    sources: {},
  }),
  architecture: Object.freeze({
    label: "architecture",
    sourcePrefixes: ["arch/{id}/"],
    recordingPrefix: "arch/{id}/baseline/",
    sources: { sourceSrsCommit: ["srs", "mergeCommit"] },
  }),
  planning: Object.freeze({
    label: "feature-issue plan",
    sourcePrefixes: ["plan/{id}/"],
    recordingPrefix: "plan/{id}/baseline/",
    sources: { sourceArchCommit: ["architecture", "mergeCommit"] },
  }),
  // Phase 5: one build pull request holds a commit per feature issue. Its
  // hashed document is the implementation report.
  implementation: Object.freeze({
    label: "build",
    sourcePrefixes: ["impl/{id}/"],
    recordingPrefix: "impl/{id}/baseline/",
    defaultPath: "docs/implementation-report.md",
    sources: { sourcePlanningCommit: ["planning", "mergeCommit"] },
  }),
  // Phase 6: system tests, test cases, defects, and the tool-written report.
  testing: Object.freeze({
    label: "test report",
    sourcePrefixes: ["test/{id}/"],
    recordingPrefix: "test/{id}/baseline/",
    defaultPath: "docs/test-report.md",
    sources: { sourceImplementationCommit: ["implementation", "mergeCommit"] },
  }),
  // Phase 7: user acceptance against the TOR's in-scope items and the SRS's
  // acceptance criteria, with the approved test evidence.
  uat: Object.freeze({
    label: "UAT report",
    sourcePrefixes: ["uat/{id}/"],
    recordingPrefix: "uat/{id}/baseline/",
    defaultPath: "docs/uat-report.md",
    sources: { sourceTestingCommit: ["testing", "mergeCommit"] },
  }),
  // Phase 8: delivery of source and docs only. The record is written by the
  // tool from what it checked; nothing is deployed.
  release: Object.freeze({
    label: "Delivery record",
    sourcePrefixes: ["release/{id}/"],
    recordingPrefix: "release/{id}/baseline/",
    defaultPath: "docs/release-verification.md",
    sources: { sourceUatCommit: ["uat", "mergeCommit"] },
  }),
  // Phase 9: closure. What was delivered, what is handed over open, and what
  // the run taught about the workflow.
  closure: Object.freeze({
    label: "Closure report",
    sourcePrefixes: ["closure/{id}/"],
    recordingPrefix: "closure/{id}/baseline/",
    defaultPath: "docs/closure-report.md",
    sources: { sourceReleaseCommit: ["release", "mergeCommit"] },
  }),
});

// Projects set up before a phase existed have no block for it. The first
// recording adds the block (only its own fields), before the last top-level
// key that is not a phase document.
export function ensureDocumentBlock(yaml, block) {
  const doc = documentFor(block);
  const text = String(yaml ?? "");
  if (!doc || new RegExp(`^${block}:\\s*$`, "m").test(text)) return text;
  const lines = [
    `${block}:`,
    `  path: ${doc.defaultPath ?? `docs/${block}.md`}`,
    "  status: none",
    "  pullRequest: null",
    "  baseline:",
    "    mergeCommit: null",
    "    approvedAt: null",
    "    approvedBy: null",
    "    sha256: null",
    ...Object.keys(doc.sources).map((field) => `    ${field}: null`),
  ].join("\n");
  // Phases before delivery go above release; closure comes after it.
  for (const anchor of block === "closure" ? ["authorization"] : ["release", "authorization"]) {
    const at = new RegExp(`^${anchor}:`, "m").exec(text);
    if (at) return `${text.slice(0, at.index)}${lines}\n${text.slice(at.index)}`;
  }
  return `${text.replace(/\n?$/, "\n")}${lines}\n`;
}

// The document's path in project.yaml, or its default for a block written
// before the field existed.
export function documentPathFor(block, project) {
  const path = project?.[block]?.path;
  if (typeof path === "string" && path) return path;
  return documentFor(block)?.defaultPath ?? null;
}

// Older project.yaml files lack a block's sha256 or source fields. Add them as
// null under <block>.baseline so a recording can set them.
export function ensureBaselineFields(yaml, block) {
  const doc = documentFor(block);
  if (!doc) return yaml;
  const lines = String(yaml ?? "").split("\n");
  const start = lines.findIndex((line) => line === `${block}:`);
  if (start < 0) return yaml;
  let end = lines.findIndex((line, index) => index > start && /^\S/.test(line));
  if (end < 0) end = lines.length;
  const baseline = lines.findIndex((line, index) => index > start && index < end && line === "  baseline:");
  if (baseline < 0) return yaml;
  let last = baseline;
  while (last + 1 < end && /^ {4}\S/.test(lines[last + 1])) last += 1;
  const present = new Set(lines.slice(baseline + 1, last + 1).map((line) => line.trim().split(":")[0]));
  const missing = ["sha256", ...Object.keys(doc.sources)].filter((key) => !present.has(key));
  if (missing.length === 0) return yaml;
  lines.splice(last + 1, 0, ...missing.map((key) => `    ${key}: null`));
  return lines.join("\n");
}

export const DOCUMENT_BLOCKS = Object.freeze(Object.keys(DOCUMENTS));

export const SOURCE_FIELDS = Object.freeze([...new Set(Object.values(DOCUMENTS).flatMap((doc) => Object.keys(doc.sources)))]);

export function documentFor(block) {
  return Object.prototype.hasOwnProperty.call(DOCUMENTS, block) ? DOCUMENTS[block] : null;
}

function fill(prefix, projectId) {
  return prefix.replaceAll("{id}", projectId);
}

export function recordingPrefixFor(block, projectId) {
  const doc = documentFor(block);
  return doc ? fill(doc.recordingPrefix, projectId) : null;
}

// A merged pull request may be recorded as this document's baseline only when
// it came from one of the document's own branches, never from a recording
// branch.
export function isSourceBranch(block, projectId, headRef) {
  const doc = documentFor(block);
  if (!doc) return false;
  if (headRef.includes("/baseline/") || headRef.startsWith(fill(doc.recordingPrefix, projectId))) return false;
  return doc.sourcePrefixes.some((prefix) => headRef.startsWith(fill(prefix, projectId)));
}

// The source fields this document's recording writes, read from the earlier
// baselines in project.yaml.
export function sourceFieldsFor(block, project) {
  const doc = documentFor(block);
  const fields = {};
  for (const [field, [from, key]] of Object.entries(doc?.sources ?? {})) {
    fields[field] = project?.[from]?.baseline?.[key] ?? null;
  }
  return fields;
}
