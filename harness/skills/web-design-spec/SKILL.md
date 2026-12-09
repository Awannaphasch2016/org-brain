---
name: web-design-spec
description: Write a web design specification from a brief - the document the screens are designed from and graders verify them against - with screens, journeys, data, visual design, responsive behaviour, accessibility, acceptance checks and a decision register. Use when writing or revising the SRS of the UI/UX workflow (docs/srs.md), before the web-design-spec-grader scores it.
---

# Web design specification

The specification is the only description of the product that the UI/UX step designs from, and the
design graders check the screens against it. Write it so that a builder can design every screen
without guessing, and a grader can check every requirement on the screens in a browser.

Work from the brief only. Where the brief is silent, choose a sensible default, record it in the
decision register as **Proposed**, and build on it. Never write that the person decided anything
they have not decided.

## Structure

Write `projects/<id>/docs/srs.md` with these sections, in this order. Give every item a stable id,
and keep ids unique across the document.

1. `## 1. Purpose and scope`: what the product is for, in two or three sentences from the brief;
   who uses it; what is in scope; what is out of scope, stated explicitly (for example "no
   payments", "no user accounts"). Quote the brief where it decides something.
2. `## 2. Users and roles`: each role (`R-n`) and what it may do, with a permission matrix of
   every action and every role when there is more than one; how accounts are created, made
   usable, changed, disabled and removed, and whether they are real or simulated; and, where
   there is sign-in, how a session starts, ends and expires. A product with one kind of user says
   so: "There is one role: anyone who opens the app." Never leave roles unstated.
3. `## 3. Screens and navigation`: the screen inventory, one row per screen (`S-n`): name, route
   (`#/path`), purpose, how a person reaches it, and the requirements it serves. Then the
   navigation model: what is always visible, what the first screen is, and how a person gets
   back. Every screen is reachable from the first one.
4. `## 4. User journeys`: each journey (`J-n`) as numbered steps across screens: trigger, the
   person's actions, what the screen shows after each, the end state, and the alternate and error
   paths (empty input, invalid input, a duplicate, nothing found, an action undone, and a
   refusal: what the refused person sees, and that nothing changed).
5. `## 5. Functional requirements`: testable statements (`### FR-001`, "The app shall ...")
   grouped by screen or feature. Each names its screens and its acceptance checks, and ends with
   a `Source:` line naming the brief statements (`B-n`) or decisions (`D-n`) it comes from.
   Business rules (calculations, limits, ordering, states) are given exactly, with a worked
   example for each calculation, checked arithmetically. Each status or lifecycle gives every
   state, every allowed transition and who may make it, with a state diagram as a Mermaid code
   block.
6. `## 6. Content and data`: each data entity (`E-n`) with its fields, types, required or
   optional, limits and formats, and the validation message for each rule; which of create,
   read, edit and delete it allows, and to whom (an operation left out is stated as out of
   scope); what is kept, where (in the browser unless a server is required), for how long, and
   what recovery is expected; what a refresh keeps; each list's contents and order; the seed or
   example data the first screen shows; and the copy for empty states, errors and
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
    statement "There are no external integrations."; what the product simulates (stored data in
    the browser, roles switched in the interface) and that it is simulated; what happens when two
    people change the same thing, or why that cannot happen (for example, the data is kept in
    one browser); for each failure, what the person sees and what happens to their data.
12. `## 12. Acceptance checks`: the checks (`### AC-001`), each with the starting state, the
    exact steps and inputs, and the expected result, observable in a browser at a stated width or
    in an automated test, and a `Verifies:` line naming the `FR-` and `NFR-` ids it verifies.
    Cover success, validation, permission, empty, and failure cases. Checks run in the order
    written: a check that needs data says where the data comes from. Where the brief describes a
    use from start to end, one check is a reference scenario that walks it with data, steps and
    the expected result.
13. `## 13. Decision register`: each decision (`D-n`) with the choice, why, and its status:
    **Proposed** (your default, for the person to accept at the gate), **Decided by the
    approver** (quote the request or answer it comes from, with its date), or **Later phase**
    (a gap that belongs to a later phase: name the phase and why).
14. `## 14. Traceability`: first the brief's statements, numbered (`B-1`, `B-2`, ...), each
    quoted or closely paraphrased; then a table with one row per requirement (`FR-` and `NFR-`):
    its source (`B-n` or `D-n`), its screens, the checks that verify it, and its status,
    `covered`; and one row with status `N/A` and the reason for each brief statement that no
    requirement covers. Every brief statement appears in the table, and every requirement is
    verified by at least one check.

Sections 8, 9 and 10 write each of their requirements as a non-functional requirement
(`### NFR-001`, "The app shall ..."), with its acceptance checks and a `Source:` line, as section 5
does.

## Completeness and traceability

The company guidelines `/workspace/knowledge/guidelines/srs-completeness.md` and
`/workspace/knowledge/guidelines/traceability.md` apply within this structure (owner,
2026-12-09). Only the ISO workflow's layout (`srs-structure.md`) does not.

- Before you write, and again after every change, work through the implied-capability checks of
  `srs-completeness.md`. Their answers go in the sections above: accounts, sign-in and the
  permission matrix in section 2; refusals in section 4; states and transitions in section 5;
  validation, the operations each entity allows, lists, and how long data is kept in section 6;
  concurrent changes and external parties in section 11; the reference scenario in section 12.
- Classify each gap A to D as the guideline says. An A gap is resolved from the brief, citing it.
  A B or C gap becomes a decision in the register, **Proposed** unless the person decided it. A D
  gap is a **Later phase** decision. Never use D for the product's behaviour, its scope or its
  acceptance.
- Ids follow `traceability.md`: `FR-001`, `NFR-001` and `AC-001`, three digits, unique, and never
  reused for a different statement. Keep an id when only the wording changes; give a new one when
  the obligation changes, and say which id it supersedes. The other items use a letter and a
  number: `R-1`, `S-1`, `J-1`, `E-1`, `D-1`, and `B-1` for the brief's statements.
- The links `traceability.md` asks for are kept in the specification, not in
  `docs/traceability.md`: a `Source:` line on every requirement, a `Verifies:` line on every
  acceptance check, and the table in section 14.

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
