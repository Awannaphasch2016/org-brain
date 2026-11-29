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
    sources: {
      sourceTorCommit: ["tor", "mergeCommit"],
      sourcePlanCommit: ["projectPlan", "mergeCommit"],
      sourcePlanSha256: ["projectPlan", "sha256"],
    },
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
});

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
