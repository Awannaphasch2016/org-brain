// The company's own names for what a project produces (harness/README.md,
// "Standards and output formats"). A standard maps its work products onto
// these names (harness/standards/<id>.mjs), and a step answers for the ones
// its responsibilities produce (harness/responsibilities.mjs): a standard
// and an agent never name each other, so either can change alone.
//   title  how people call it
//   today  where a project keeps it today; null when no step writes it yet
export default {
  "statement-of-work": { title: "Statement of work", today: "docs/tor.md, the Terms of Reference" },
  "project-plan": { title: "Project plan", today: "docs/project-plan.md" },
  "project-repository": { title: "Project repository", today: "the project's GitHub repository, created at setup" },
  "project-repository-backup": { title: "Project repository backup", today: null },
  "progress-status-record": { title: "Progress status record", today: null },
  "meeting-record": { title: "Meeting record", today: null },
  "change-request": { title: "Change request", today: "the change requests the Change control agent reviews" },
  "correction-register": { title: "Correction register", today: null },
  "acceptance-record": { title: "Acceptance record", today: null },
  "requirements-specification": { title: "Requirements specification", today: "docs/srs.md" },
  "traceability-record": { title: "Traceability record", today: "docs/traceability.md, and the specification's traceability section" },
  "software-design": { title: "Software design", today: "docs/architecture.md" },
  "test-cases-and-procedures": { title: "Test cases and test procedures", today: "the system tests the Testing agent writes" },
  "software-components": { title: "Software components", today: "the code in the project's repository" },
  software: { title: "Software", today: "the built product" },
  "test-report": { title: "Test report", today: "docs/test-report.md" },
  "product-operation-guide": { title: "Product operation guide", today: null },
  "software-user-documentation": { title: "Software user documentation", today: null },
  "maintenance-documentation": { title: "Maintenance documentation", today: null },
  "software-configuration": { title: "Software configuration", today: "the release: docs/release-notes.md and the commit it names" },
  "verification-results": { title: "Verification results", today: "grading records, verifier results and review findings" },
  "validation-results": { title: "Validation results", today: "the gate approvals, and docs/uat-report.md" },
};
