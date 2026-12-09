---
name: web-design-spec
description: Write a web design specification from a brief - the document a builder builds a working web UI from and graders verify it against - with screens, journeys, data, visual design, responsive behaviour, accessibility, acceptance checks and a decision register. Use when writing or revising the SRS of the UI/UX workflow (docs/srs.md), before the web-design-spec-grader scores it.
---

# Web design specification

The specification is the only description of the product that the UI/UX step builds from, and the
code graders check the build against it. Write it so that a builder can build every screen without
guessing, and a grader can check every requirement in a browser or a test.

Work from the brief only. Where the brief is silent, choose a sensible default, record it in the
decision register as **Proposed**, and build on it. Never write that the person decided anything
they have not decided.

## Structure

Write `projects/<id>/docs/srs.md` with these sections, in this order. Give every item a stable id,
and keep ids unique across the document.

1. `## 1. Purpose and scope`: what the product is for, in two or three sentences from the brief;
   who uses it; what is in scope; what is out of scope, stated explicitly (for example "no
   payments", "no user accounts"). Quote the brief where it decides something.
2. `## 2. Users and roles`: each role (`R-n`) and what it may do. A product with one kind of user
   says so: "There is one role: anyone who opens the app." Never leave roles unstated.
3. `## 3. Screens and navigation`: the screen inventory, one row per screen (`S-n`): name, route
   (`#/path`), purpose, how a person reaches it, and the requirements it serves. Then the
   navigation model: what is always visible, what the first screen is, and how a person gets
   back. Every screen is reachable from the first one.
4. `## 4. User journeys`: each journey (`J-n`) as numbered steps across screens: trigger, the
   person's actions, what the screen shows after each, the end state, and the alternate and error
   paths (empty input, invalid input, a duplicate, nothing found, an action undone).
5. `## 5. Functional requirements`: testable statements (`FR-n`, "The app shall ...") grouped by
   screen or feature. Each names its screens and its acceptance checks. Business rules
   (calculations, limits, ordering, states) are given exactly, with a worked example for each
   calculation, checked arithmetically.
6. `## 6. Content and data`: each data entity (`E-n`) with its fields, types, required or
   optional, limits and formats, and the validation message for each rule; what is kept, where
   (in the browser unless a server is required), and for how long; what a refresh keeps; the
   seed or example data the first screen shows; and the copy for empty states, errors and
   confirmations.
7. `## 7. Visual design`: the design system (the company's `DS-company` unless the brief names
   another), with the tokens, type styles and components each screen uses, by their names in the
   design system; the layout of each screen; and every component's states: default, hover,
   focus, active, disabled, loading, empty, error, success, where they apply.
8. `## 8. Responsive behaviour`: the widths supported, at least 390 px and 1280 px, with the
   breakpoints in px and what changes at each. No screen scrolls sideways at 390 px. Touch
   targets are at least 24 by 24 px.
9. `## 9. Accessibility`: WCAG 2.2 AA, made checkable: keyboard access and focus order per
   screen, visible focus, an accessible name for every control, labels and error messages tied
   to fields, contrast of at least 4.5:1 for text (3:1 for large text and controls), headings
   and landmarks, reduced motion, and the page language.
10. `## 10. Quality targets`: the browsers supported (for example the last two versions of
    Chrome, Firefox, Safari and Edge), load and response targets in numbers, and what happens
    offline or after a failed save.
11. `## 11. Integrations, simulation and failures`: every external service, or the explicit
    statement "There are no external integrations."; what the UI/UX build simulates (stored data
    in the browser, roles switched in the interface) and that it is simulated; for each failure,
    what the person sees and what happens to their data.
12. `## 12. Acceptance checks`: the checks (`AC-n`), each with the requirement ids it verifies,
    the starting state, the exact steps and inputs, and the expected result, observable in a
    browser at a stated width or in an automated test. Cover success, validation, permission,
    empty, and failure cases. Checks run in the order written: a check that needs data says
    where the data comes from.
13. `## 13. Decision register`: each decision (`D-n`) with the choice, why, and its status:
    **Proposed** (your default, for the person to accept at the gate) or **Decided by the
    approver** (quote the request or answer it comes from, with its date).
14. `## 14. Traceability`: a table from each statement of the brief to its requirements, screens
    and acceptance checks. Every requirement traces back to the brief or to a decision.

## Rules

- One requirement, one behaviour. Use the same term for the same thing throughout.
- Numbers are exact: widths, limits, lengths, counts, durations, prices. Recompute every worked
  example and check it against the rule it illustrates.
- A statement that something does not apply is explicit ("There is one role", "There are no
  external integrations"): graders treat silence as a gap.
- Read the design system's data (`/workspace/knowledge/design-systems/design-system.json`) before
  you name a token, a type style or a component, and use only names that exist there. Follow
  `DS-ux-baseline`.
- No product choice is hidden in prose: each one is a decision in the register.
- Do not describe how the code is organised. Say what the person sees and does, and what the app
  keeps.
