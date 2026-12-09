// The UI/UX workflow's requirements specification: the web design
// specification in fourteen sections. The Specification agent learns it from
// `source`, and tests/standards.test.mjs checks these sections against that
// skill's headings, so the two cannot drift apart. Its traceability record is
// its own last section.
//   covers    the work products this layout writes
//   sections  { id, heading }, in order
//   meets     output requirement id -> the sections that meet it
export default {
  title: "Web design specification",
  covers: ["requirements-specification", "traceability-record"],
  file: "docs/srs.md",
  source: "harness/skills/web-design-spec/SKILL.md",
  sections: [
    { id: "1", heading: "Purpose and scope" },
    { id: "2", heading: "Users and roles" },
    { id: "3", heading: "Screens and navigation" },
    { id: "4", heading: "User journeys" },
    { id: "5", heading: "Functional requirements" },
    { id: "6", heading: "Content and data" },
    { id: "7", heading: "Visual design" },
    { id: "8", heading: "Responsive behaviour" },
    { id: "9", heading: "Accessibility" },
    { id: "10", heading: "Quality targets" },
    { id: "11", heading: "Integrations, simulation and failures" },
    { id: "12", heading: "Acceptance checks" },
    { id: "13", heading: "Decision register" },
    { id: "14", heading: "Traceability" },
  ],
  meets: {
    "29110B-SI2-01": ["1", "5", "6", "10", "11"],
    "29110B-SI2-02": ["5", "12"],
    "29110B-SI2-06": ["14"],
    "WEB-01": ["9"],
    "WEB-02": ["8"],
  },
};
