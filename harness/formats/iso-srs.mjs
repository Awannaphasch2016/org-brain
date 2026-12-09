// The ISO workflow's requirements specification: the ISO/IEC/IEEE 29148
// layout in sixteen sections. The Specification agent learns it from
// `source`, and tests/standards.test.mjs checks these sections against that
// file's table, so the two cannot drift apart.
//   covers    the work products this layout writes
//   sections  { id, heading }, in order
//   meets     output requirement id -> the sections that meet it
export default {
  title: "ISO 29148 requirements specification",
  covers: ["requirements-specification", "traceability-record"],
  file: "docs/srs.md",
  source: "knowledge/guidelines/srs-structure.md",
  sections: [
    { id: "1", heading: "Document control" },
    { id: "2", heading: "Purpose, background and scope" },
    { id: "3", heading: "In scope and out of scope" },
    { id: "4", heading: "Definitions" },
    { id: "5", heading: "Users, actors and responsibilities" },
    { id: "6", heading: "Account lifecycle and access control" },
    { id: "7", heading: "Permission matrix" },
    { id: "8", heading: "System context and external interfaces" },
    { id: "9", heading: "Behaviour and interaction diagrams" },
    { id: "10", heading: "Functional requirements" },
    { id: "11", heading: "Non-functional requirements" },
    { id: "12", heading: "Acceptance criteria and verification" },
    { id: "13", heading: "End-to-end reference scenarios" },
    { id: "14", heading: "Constraints, assumptions and dependencies" },
    { id: "15", heading: "Open items and decisions" },
    { id: "16", heading: "Traceability and references" },
  ],
  meets: {
    "29110B-SI2-01": ["8", "10", "11", "14"],
    "29110B-SI2-02": ["10", "11", "12"],
    "29110B-SI2-06": ["16"],
  },
};
