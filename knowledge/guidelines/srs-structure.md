<!-- sources: srs-reference -->
<!-- priority: 100 -->

# SRS structure

A Software Requirements Specification follows the structure of the organisation's reference specification WP-SR-RS-01 and of ISO/IEC/IEEE 29148. It does not claim certified conformance. The reference is a model for structure and level of detail only: never copy its content into another project.

Write `SRS structure: 2` in the document control section. Use these sixteen numbered sections, in this order, as `## <number>. <title>` headings. Every section is written, or says `Not applicable: <reason>`. A section is never silently left out. Sections 1 to 5, 8, 10 to 12, and 14 to 16 always apply.

| # | Section | Contains |
| --- | --- | --- |
| 1 | Document control | Document name, status, the baselines it is derived from, and the version register |
| 2 | Purpose, background and scope | What the product is for, which later documents are checked against this one, and what each source label means |
| 3 | In scope and out of scope | Two tables: in-scope items and exclusions, each row with its Source |
| 4 | Definitions | Table: Term, Meaning, Source. Include the priority words, status values, and severity levels the document uses |
| 5 | Users, actors and responsibilities | `Users: single` or `Users: multiple`, and a table: User, Account (yes or no, internal or external, real or simulated), What they do |
| 6 | Account lifecycle and access control | How an account is created, made usable, given a role, disabled, and removed, and how a session starts and ends |
| 7 | Permission matrix | Table: Action, one column per role (Yes or No), Source |
| 8 | System context and external interfaces | A context diagram, and a table: External party, Interface, Source |
| 9 | Behaviour and interaction diagrams | State, flow, journey, or sequence diagrams, each with a `Shows:` line naming the requirements it shows |
| 10 | Functional requirements | Requirement blocks, grouped by functional area |
| 11 | Non-functional requirements | The applicability table, then requirement blocks |
| 12 | Acceptance criteria and verification | Acceptance criterion blocks, including the refused and error cases |
| 13 | End-to-end reference scenarios | Each scenario: actors, preconditions, data, steps, expected result |
| 14 | Constraints, assumptions and dependencies | Table: Constraint or assumption, Source, If it does not hold |
| 15 | Open items and decisions | What is still open and what was decided, pointing to the open-items register |
| 16 | Traceability and references | Summary table: Requirement, Source, Verification; and the documents referred to, with version or commit |

## Version register

Section 1 has this table, with one row per version:

| Version | Date | Change | Change request | Verification | Validation | Author |
| --- | --- | --- | --- | --- | --- | --- |

- A requirement ID is never reused. A removed requirement stays in the document with `Status: Withdrawn` and its change request.
- After approval, adding, changing, or withdrawing a requirement needs an approved change request, and adds a row.
- Verification names the independent verification record. Validation names the approver's review.

## Requirement blocks

Each requirement is a `### FR-001` or `### NFR-001` heading, the statement, and these fields:

```
### FR-001

The application shall ...

Category: <functional area or non-functional category>
Source: IS-001, EL-002
Priority: Must
Verification: AC-001
Status: Approved
Depends on: FR-002, OI-004
```

- Priority is `Must` (required by the TOR) or `Should` (a proposed decision, binding once approved).
- Verification cites acceptance criteria, or names a method: Test, Inspection, Demonstration, or Analysis.
- Status is `Approved`, `Proposed`, or `Withdrawn`.
- `Depends on` is optional: related requirements and open items.
- The requirement that says how user accounts are created also has `Account provisioning:` and `Account type: real`, `simulated`, or `both`.

Each acceptance criterion is a `### AC-001` heading, a Given/When/Then statement, `Checked by:`, and `Verifies: FR-001`.

`Checked by` says who or what can check the criterion, and decides how much of the product's acceptance the workflow can show on its own:

- `Automated test`: a unit or system test in the build and test phases.
- `Browser`: a walkthrough of the started product in a real browser, at desktop or phone width. The project check runs these.
- `Hosting`: needs the deployed environment, for example deployment protection or HTTPS on the live address.
- `Person`: needs someone to look, for example a real device.

Prefer the first two. Write a criterion so a browser can check it when it can: "every function can be completed at 390 pixels wide without scrolling sideways", not "the tester uses their own phone". The SRS gate card lists the criteria checked by Hosting or Person, so the approver sees early what will need them.

## Non-functional applicability

Section 11 starts with a table that has one row for each of these categories: Performance; Capacity and scalability; Availability; Reliability; Security; Authentication and authorization; Privacy and data protection; Usability and accessibility; Browser and device compatibility; Data retention and recovery; Logging and monitoring; Maintainability and operational support.

| Category | Decision | Reference or reason |
| --- | --- | --- |

Decision is `Specified` (name the requirement), `Default` (name the approved organisational default), `Open item` (name it), or `Not applicable` (give the reason). Do not invent a threshold: raise an open item.

## Diagrams

- Write diagrams as Mermaid code blocks.
- A system context diagram is always required in section 8.
- Draw a state diagram for every entity or account that has a lifecycle or a status, and a flow for each main user journey. Add a sequence diagram only where behaviour seen from outside is not obvious.
- A diagram shows approved requirements only. It introduces no design or technology decision.
- A contradiction or an undefined behaviour found while drawing is an open item, not a guess.

## Rules

- Derive requirement groups from the project TOR. Do not reuse another project's grouping labels.
- Do not invent numerical thresholds, capacities, or timings.
- Do not prescribe architecture, technology, or deployment unless the frozen TOR or an approved project decision requires it.
- The full traceability matrix stays in `docs/traceability.md`; section 16 summarises it.
