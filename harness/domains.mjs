// A step's context (harness/README.md, "Standards and output formats"). A
// domain adds requirements to those of the baseline standard, for the work
// products a step produces. A step names its domain in harness/bindings.mjs.
// Requirement ids are the domain's own and never reuse a standard's.
export default {
  "web-app": {
    description: "A web app used in a browser",
    status: "draft",
    requirements: [
      { id: "WEB-01", kind: "output", governs: "requirements-specification", checkedBy: "grader", cites: "harness/skills/web-design-spec/SKILL.md, section 9", says: "The specification sets WCAG 2.2 AA as the accessibility target and says how the screens meet it." },
      { id: "WEB-02", kind: "output", governs: "requirements-specification", checkedBy: "grader", cites: "harness/skills/web-design-spec/SKILL.md, section 8", says: "The specification says how each screen lays out at 390 px and at 1280 px wide." },
    ],
  },
};
