// ISO/IEC 29110 Basic profile: a starting structure, to be checked against
// the standard (owner, 2026-12-09: "doesn't need to be correct; make sure
// standard + content structure can be configured").
//
// Built from public summaries of the standard, not from its text: the
// catalogue pages of ISO/IEC 29110-5-1-2:2025, papers on the Basic profile,
// and what is widely published about it. Every requirement is in the
// company's own words, never the standard's, and cites the activity or
// objective it comes from, marked "to verify". Do not paste the standard's
// text here.
//
// Shape (lib/standards.mjs checks it):
//   processes     each process with its activities and objectives
//   roles         the profile's roles (for people; no step uses them yet)
//   workProducts  the standard's work product names, mapped onto the
//                 company's (harness/work-products.mjs)
//   requirements  { id, activity, objectives, kind: process | output,
//                 governs: a company work product, says, cites, checkedBy }
const cites = (where) => `ISO/IEC 29110-5-1-2:2025, ${where} (to verify)`;

export default {
  title: "ISO/IEC 29110 Basic profile, software engineering",
  status: "draft",
  note: "A starting structure from public summaries, not yet checked against the standard. Activity and objective ids follow the profile's published numbering; every wording is the company's own.",
  references: [
    { id: "ISO/IEC 29110-4-1:2018", title: "Profile specifications: generic profile group, which specifies the Basic profile", url: "https://www.iso.org/standard/67223.html", note: "Check whether a later edition exists" },
    { id: "ISO/IEC 29110-5-1-2:2025", title: "Software engineering guidelines for the generic Basic profile, first edition, February 2025", url: "https://www.iso.org/standard/82669.html", note: "It replaces the technical report ISO/IEC TR 29110-5-1-2:2011" },
  ],
  // In the 2025 guide but not modelled here yet.
  notModelled: ["the support process (annex A)", "the additional testing and accessibility tasks", "the security addition (annex D)", "the deployment packages (annex E)", "the status each work product passes through (for example verified, validated, baselined)"],
  roles: { CUS: "Customer", PM: "Project Manager", TL: "Technical Leader", AN: "Analyst", DES: "Designer", PR: "Programmer", WT: "Work Team" },
  processes: [
    {
      id: "PM",
      title: "Project Management",
      purpose: "Sets up the project and carries out its tasks in a systematic way, so that it meets its objectives in quality, time and cost.",
      activities: [
        { id: "PM.1", title: "Project Planning" },
        { id: "PM.2", title: "Project Plan Execution" },
        { id: "PM.3", title: "Project Assessment and Control" },
        { id: "PM.4", title: "Project Closure" },
      ],
      objectives: [
        { id: "PM.O1", says: "A project plan built from the statement of work is agreed with the customer, with its tasks and resources sized and estimated." },
        { id: "PM.O2", says: "Progress is tracked against the plan and recorded." },
        { id: "PM.O3", says: "Change requests are received and analysed for their effect on cost, schedule and the product." },
        { id: "PM.O4", says: "The work team and the customer hold reviews; agreements are recorded and followed up." },
        { id: "PM.O5", says: "Risks are identified as they arise, throughout the project." },
        { id: "PM.O6", says: "A version control strategy is set; the items it names are identified, baselined, controlled and made available." },
        { id: "PM.O7", says: "Quality assurance confirms that work products and processes follow the plan and the requirements specification." },
      ],
    },
    {
      id: "SI",
      title: "Software Implementation",
      purpose: "Analyses, designs, builds, integrates and tests new or changed software in a systematic way, to the agreed requirements.",
      activities: [
        { id: "SI.1", title: "Software Implementation Initiation" },
        { id: "SI.2", title: "Software Requirements Analysis" },
        { id: "SI.3", title: "Software Architectural and Detailed Design" },
        { id: "SI.4", title: "Software Construction" },
        { id: "SI.5", title: "Software Integration and Tests" },
        { id: "SI.6", title: "Product Delivery" },
      ],
      objectives: [
        { id: "SI.O1", says: "Implementation tasks are carried out as the current plan says." },
        { id: "SI.O2", says: "Software requirements are defined, checked for correctness and testability, approved by the customer, baselined and shared." },
        { id: "SI.O3", says: "The architectural and detailed design is made and baselined, describes the components and their interfaces, and traces to the requirements." },
        { id: "SI.O4", says: "The components the design defines are built and unit-tested, and trace to the requirements and the design." },
        { id: "SI.O5", says: "The software is integrated and tested with test cases and procedures; results are recorded, defects corrected, and traceability kept." },
        { id: "SI.O6", says: "A software configuration that meets the agreed requirements, with its user, operation and maintenance documentation, is baselined and stored; needed changes start change requests." },
        { id: "SI.O7", says: "The required work products are verified and validated against defined criteria; defects are corrected and the results recorded." },
      ],
    },
  ],
  workProducts: {
    "Statement of Work": "statement-of-work",
    "Project Plan": "project-plan",
    "Project Repository": "project-repository",
    "Project Repository Backup": "project-repository-backup",
    "Progress Status Record": "progress-status-record",
    "Meeting Record": "meeting-record",
    "Change Request": "change-request",
    "Correction Register": "correction-register",
    "Acceptance Record": "acceptance-record",
    "Requirements Specification": "requirements-specification",
    "Traceability Record": "traceability-record",
    "Software Design": "software-design",
    "Test Cases and Test Procedures": "test-cases-and-procedures",
    "Software Component": "software-components",
    Software: "software",
    "Test Report": "test-report",
    "Product Operation Guide": "product-operation-guide",
    "Software User Documentation": "software-user-documentation",
    "Maintenance Documentation": "maintenance-documentation",
    "Software Configuration": "software-configuration",
    "Verification Results": "verification-results",
    "Validation Results": "validation-results",
  },
  requirements: [
    // PM.1 Project Planning
    { id: "29110B-PM1-01", activity: "PM.1", objectives: ["PM.O1"], kind: "process", governs: "statement-of-work", checkedBy: "gate", cites: cites("PM.1"), says: "Before planning, the team reviews the statement of work with the customer. Where the customer has none, the team writes one and the customer agrees to it." },
    { id: "29110B-PM1-02", activity: "PM.1", objectives: ["PM.O1"], kind: "output", governs: "project-plan", checkedBy: "grader", cites: cites("PM.1"), says: "The plan breaks the work into tasks, each with its estimated duration, effort and cost, the resources it needs, and its start and end dates." },
    { id: "29110B-PM1-03", activity: "PM.1", objectives: ["PM.O1"], kind: "output", governs: "project-plan", checkedBy: "grader", cites: cites("PM.1"), says: "The plan states the product, its scope and objectives, the deliverables, and the delivery instructions agreed with the customer." },
    { id: "29110B-PM1-04", activity: "PM.1", objectives: ["PM.O1"], kind: "output", governs: "project-plan", checkedBy: "grader", cites: cites("PM.1"), says: "The plan names the roles in the work team and who fills each." },
    { id: "29110B-PM1-05", activity: "PM.1", objectives: ["PM.O5"], kind: "output", governs: "project-plan", checkedBy: "grader", cites: cites("PM.1"), says: "The plan lists the risks known at the start and how each is handled." },
    { id: "29110B-PM1-06", activity: "PM.1", objectives: ["PM.O6"], kind: "output", governs: "project-plan", checkedBy: "grader", cites: cites("PM.1"), says: "The plan sets out the version control strategy: which items are kept, how they are identified and versioned, and how they are backed up and restored." },
    { id: "29110B-PM1-07", activity: "PM.1", objectives: ["PM.O1"], kind: "process", governs: "project-plan", checkedBy: "gate", cites: cites("PM.1"), says: "The team checks the plan, and the customer accepts it before the work starts. The acceptance is recorded." },
    { id: "29110B-PM1-08", activity: "PM.1", objectives: ["PM.O6"], kind: "process", governs: "project-repository", checkedBy: "check", cites: cites("PM.1"), says: "The project repository is set up as the version control strategy says, before the work starts." },
    // PM.2 Project Plan Execution
    { id: "29110B-PM2-01", activity: "PM.2", objectives: ["PM.O2"], kind: "process", governs: "progress-status-record", checkedBy: "record", cites: cites("PM.2"), says: "Progress against the plan is recorded as the work goes: tasks done, their results, effort and dates." },
    { id: "29110B-PM2-02", activity: "PM.2", objectives: ["PM.O3"], kind: "process", governs: "change-request", checkedBy: "review", cites: cites("PM.2"), says: "Each change request is recorded and analysed for its effect on cost, schedule and the product before it is accepted or refused." },
    { id: "29110B-PM2-03", activity: "PM.2", objectives: ["PM.O4", "PM.O5"], kind: "process", governs: "meeting-record", checkedBy: "record", cites: cites("PM.2"), says: "The work team reviews progress regularly, and the customer is consulted at agreed points. Problems, risks and agreements are recorded and followed up until closed." },
    { id: "29110B-PM2-04", activity: "PM.2", objectives: ["PM.O6"], kind: "process", governs: "project-repository-backup", checkedBy: "check", cites: cites("PM.2"), says: "The repository is backed up as the version control strategy says, and restored from the backup when needed." },
    // PM.3 Project Assessment and Control
    { id: "29110B-PM3-01", activity: "PM.3", objectives: ["PM.O2"], kind: "process", governs: "progress-status-record", checkedBy: "review", cites: cites("PM.3"), says: "At agreed points, actual progress, effort and cost are compared with the plan." },
    { id: "29110B-PM3-02", activity: "PM.3", objectives: ["PM.O2"], kind: "process", governs: "correction-register", checkedBy: "record", cites: cites("PM.3"), says: "Each deviation or problem gets a corrective action, recorded and tracked until it is closed." },
    { id: "29110B-PM3-03", activity: "PM.3", objectives: ["PM.O3"], kind: "process", governs: "project-plan", checkedBy: "review", cites: cites("PM.3"), says: "An accepted change, or a corrective action that changes the plan, is reflected in an updated plan." },
    // PM.4 Project Closure
    { id: "29110B-PM4-01", activity: "PM.4", objectives: [], kind: "process", governs: "acceptance-record", checkedBy: "gate", cites: cites("PM.4"), says: "The product is handed over as the delivery instructions say, and the customer's acceptance is recorded." },
    { id: "29110B-PM4-02", activity: "PM.4", objectives: ["PM.O6"], kind: "process", governs: "project-repository", checkedBy: "check", cites: cites("PM.4"), says: "At closure, the repository holds the final baselined version of every work product." },
    // Quality assurance: done through the checks within the activities.
    { id: "29110B-PMO7-01", activity: null, objectives: ["PM.O7"], kind: "process", governs: "verification-results", checkedBy: "review", cites: cites("PM.O7"), says: "Work products, and the way they were made, are checked against the plan and the requirements specification, and the results are recorded." },
    // SI.1 Software Implementation Initiation
    { id: "29110B-SI1-01", activity: "SI.1", objectives: ["SI.O1"], kind: "process", governs: "project-plan", checkedBy: "review", cites: cites("SI.1"), says: "Before implementation starts, the work team goes through the current plan together and agrees on its tasks." },
    { id: "29110B-SI1-02", activity: "SI.1", objectives: ["SI.O1"], kind: "process", governs: "project-repository", checkedBy: "check", cites: cites("SI.1"), says: "The implementation environment and the project repository are ready before implementation starts." },
    // SI.2 Software Requirements Analysis
    { id: "29110B-SI2-01", activity: "SI.2", objectives: ["SI.O2"], kind: "output", governs: "requirements-specification", checkedBy: "grader", cites: cites("SI.2"), says: "The specification records the functional and non-functional requirements, the interfaces and the constraints, gathered from the customer, the users and other sources." },
    { id: "29110B-SI2-02", activity: "SI.2", objectives: ["SI.O2"], kind: "output", governs: "requirements-specification", checkedBy: "grader", cites: cites("SI.2"), says: "Each requirement is correct, unambiguous, consistent with the others, and testable." },
    { id: "29110B-SI2-03", activity: "SI.2", objectives: ["SI.O2", "SI.O7"], kind: "process", governs: "requirements-specification", checkedBy: "grader", cites: cites("SI.2"), says: "The specification is verified for correctness, testability and consistency with the product description, and the result is recorded, before it goes to the customer." },
    { id: "29110B-SI2-04", activity: "SI.2", objectives: ["SI.O2", "SI.O7"], kind: "process", governs: "requirements-specification", checkedBy: "gate", cites: cites("SI.2"), says: "The customer validates that the specification meets their needs, including how usable the interface will be, and the approval is recorded." },
    { id: "29110B-SI2-05", activity: "SI.2", objectives: ["SI.O2"], kind: "process", governs: "requirements-specification", checkedBy: "check", cites: cites("SI.2"), says: "The approved specification is baselined in the project repository and shared with the work team." },
    { id: "29110B-SI2-06", activity: "SI.2", objectives: ["SI.O3", "SI.O4", "SI.O5"], kind: "output", governs: "traceability-record", checkedBy: "grader", cites: cites("SI.2"), says: "A traceability record links each requirement to its source; later activities extend it to the design, the components and the tests." },
    // SI.3 Software Architectural and Detailed Design
    { id: "29110B-SI3-01", activity: "SI.3", objectives: ["SI.O3"], kind: "output", governs: "software-design", checkedBy: "grader", cites: cites("SI.3"), says: "The design describes the architecture: the software's components and their internal and external interfaces." },
    { id: "29110B-SI3-02", activity: "SI.3", objectives: ["SI.O3"], kind: "output", governs: "software-design", checkedBy: "grader", cites: cites("SI.3"), says: "The detailed design gives each component in enough detail to build it and unit-test it." },
    { id: "29110B-SI3-03", activity: "SI.3", objectives: ["SI.O3"], kind: "output", governs: "software-design", checkedBy: "grader", cites: cites("SI.3"), says: "Each component of the design traces to the requirements it serves." },
    { id: "29110B-SI3-04", activity: "SI.3", objectives: ["SI.O3", "SI.O7"], kind: "process", governs: "software-design", checkedBy: "grader", cites: cites("SI.3"), says: "The design is verified against the requirements, the result is recorded, and the verified design is baselined." },
    { id: "29110B-SI3-05", activity: "SI.3", objectives: ["SI.O5"], kind: "output", governs: "test-cases-and-procedures", checkedBy: "review", cites: cites("SI.3"), says: "Integration test cases and procedures are written from the requirements and the design, and verified." },
    // SI.4 Software Construction
    { id: "29110B-SI4-01", activity: "SI.4", objectives: ["SI.O4"], kind: "output", governs: "software-components", checkedBy: "review", cites: cites("SI.4"), says: "The components are built as the design defines them." },
    { id: "29110B-SI4-02", activity: "SI.4", objectives: ["SI.O4"], kind: "process", governs: "software-components", checkedBy: "check", cites: cites("SI.4"), says: "Unit tests are written and run for each component, and defects are corrected until they pass." },
    { id: "29110B-SI4-03", activity: "SI.4", objectives: ["SI.O4"], kind: "output", governs: "software-components", checkedBy: "review", cites: cites("SI.4"), says: "Each component traces to its part of the design and to the requirements it serves." },
    // SI.5 Software Integration and Tests
    { id: "29110B-SI5-01", activity: "SI.5", objectives: ["SI.O5"], kind: "process", governs: "software", checkedBy: "check", cites: cites("SI.5"), says: "The components are integrated, and the software is tested with the test cases and procedures." },
    { id: "29110B-SI5-02", activity: "SI.5", objectives: ["SI.O5"], kind: "output", governs: "test-report", checkedBy: "grader", cites: cites("SI.5"), says: "The test report records the result of each test and the defects found." },
    { id: "29110B-SI5-03", activity: "SI.5", objectives: ["SI.O5"], kind: "process", governs: "test-report", checkedBy: "check", cites: cites("SI.5"), says: "Defects are corrected and the tests rerun, regression tests included, until the exit criteria are met." },
    { id: "29110B-SI5-04", activity: "SI.5", objectives: ["SI.O6"], kind: "output", governs: "product-operation-guide", checkedBy: "review", cites: cites("SI.5"), says: "Where the product needs one, an operation guide says how to install and run it, and it is verified." },
    { id: "29110B-SI5-05", activity: "SI.5", objectives: ["SI.O6"], kind: "output", governs: "software-user-documentation", checkedBy: "review", cites: cites("SI.5"), says: "Where the product needs it, user documentation says how to use it, and it is verified." },
    // SI.6 Product Delivery
    { id: "29110B-SI6-01", activity: "SI.6", objectives: ["SI.O6"], kind: "output", governs: "maintenance-documentation", checkedBy: "review", cites: cites("SI.6"), says: "Maintenance documentation says how to maintain the software, and it is verified." },
    { id: "29110B-SI6-02", activity: "SI.6", objectives: ["SI.O6"], kind: "output", governs: "software-configuration", checkedBy: "check", cites: cites("SI.6"), says: "The software configuration, the software with its documentation and records, is baselined and stored in the project repository." },
    { id: "29110B-SI6-03", activity: "SI.6", objectives: ["SI.O6"], kind: "process", governs: "software-configuration", checkedBy: "gate", cites: cites("SI.6"), says: "The product is delivered as the delivery instructions say." },
    { id: "29110B-SI6-04", activity: "SI.6", objectives: ["SI.O6"], kind: "process", governs: "change-request", checkedBy: "review", cites: cites("SI.6"), says: "A change needed to the delivered configuration starts a change request." },
    // Verification and validation: done within the activities.
    { id: "29110B-SIO7-01", activity: null, objectives: ["SI.O7"], kind: "output", governs: "verification-results", checkedBy: "record", cites: cites("SI.O7"), says: "Verification results say what was checked, against which criteria, the defects found, and how each was corrected." },
    { id: "29110B-SIO7-02", activity: null, objectives: ["SI.O7"], kind: "output", governs: "validation-results", checkedBy: "record", cites: cites("SI.O7"), says: "Validation results record the customer's decision on each work product they validated." },
  ],
};
