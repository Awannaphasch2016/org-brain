// What a step can be responsible for (harness/README.md, "Standards and
// output formats"): the work products it produces. A step holds
// responsibilities in harness/bindings.mjs, and then answers for every
// requirement of the baseline standard, and of its domain, that governs one
// of those work products. Names are the company's: no standard's ids here.
export default {
  "statement-of-work": { description: "Agree with the customer what the project delivers", produces: ["statement-of-work"] },
  "project-planning": { description: "Plan the project and set up where its work is kept", produces: ["project-plan", "project-repository"] },
  "project-monitoring": { description: "Track progress, hold reviews, record what was agreed, and keep backups", produces: ["progress-status-record", "meeting-record", "project-repository-backup"] },
  "change-control": { description: "Record and assess changes and corrections", produces: ["change-request", "correction-register"] },
  "requirements-specification": { description: "Write, verify and validate the requirements, and start their traceability", produces: ["requirements-specification", "traceability-record"] },
  "software-design": { description: "Design the software", produces: ["software-design"] },
  construction: { description: "Build and unit-test the components", produces: ["software-components"] },
  "integration-and-tests": { description: "Integrate and test the software", produces: ["software", "test-cases-and-procedures", "test-report"] },
  acceptance: { description: "Have the customer validate the product", produces: ["validation-results"] },
  "product-delivery": { description: "Document, baseline and deliver the product", produces: ["software-configuration", "product-operation-guide", "software-user-documentation", "maintenance-documentation"] },
  "project-closure": { description: "Close the project with the customer's acceptance", produces: ["acceptance-record"] },
  verification: { description: "Check the work against its criteria and record the results", produces: ["verification-results"] },
};
