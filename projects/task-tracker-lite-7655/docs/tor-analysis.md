# TOR analysis (A2-01): task-tracker-lite-7655

## Extraction

The following is stated explicitly in `intake/tor-source.md`:

- Project name: Task Tracker Lite. Document type: Terms of Reference. Baseline ID: TOR-001. Status: "Frozen for Prototype 1 testing".
- References (1.2): no additional project-specific reference documents.
- Background: a small team tracks work through informal conversations and manual notes.
- Purpose: a simple internal web application for recording and tracking team tasks.
- Objectives: record work items, view relevant tasks, let authorized users update progress, and give a consistent view of status.
- In scope: create tasks (title, description), assign tasks to team members, view tasks and status, update status, persist data between sessions, support internal team use.
- Out of scope: external customer access, payment processing, third-party PM integrations, advanced analytics, mobile-native applications.
- High-level requirements: Task Management, User Access (distinguish users, permissions), Data (persistence), Usability (web interface).
- Deliverables: a working internal web app; an SRS and later technical documentation.
- Acceptance: demonstrate creation, assignment, viewing, and status updates with persisted data, subject to the SRS.
- Constraints: internal use, browser-based, no external PM integrations, implementation details deferred to design.
- Timeline: no delivery dates.
- Responsibilities: a designated human reviewer approves requirements and final deliverables. The project depends on a suitable development and hosting environment.
- Not stated: customer contact, owner, stakeholders by name or role.

## Deviations from the upload

The owner answered that there is only one user (TEL-003). This conflicts with the upload, which is written for several users. The owner chose to draft a single-user TOR and escalate the conflict to Gate 1 (TEL-004). Approving Gate 1 accepts these deviations. Rejecting it keeps the upload as written.

| Location | Upload | Draft | Basis |
| --- | --- | --- | --- |
| 1.1 | Status: Frozen for Prototype 1 testing | removed (project.yaml holds approval) | TEL-011, tor-structure guideline |
| 2.2 | recording and tracking team tasks | recording and tracking the user's tasks | TEL-012 |
| 2.3 | team members / authorized users | the user | TEL-005, TEL-012 |
| 3.1 | Assign tasks to team members | removed; now OS-006 | TEL-005 |
| 3.1 | Support internal team use | IS-005 Support personal internal use by one user | TEL-005 |
| 3.1 | (none) | IS-006 Restrict access to the single user through sign-in | TEL-005 |
| 3.2 | (none) | OS-006 Multiple users and assigning tasks to team members | TEL-005 |
| 3.3 Task Management | creation, assignment, and tracking | creation and tracking | TEL-012 |
| 3.3 User Access | distinguish users and enforce task permissions | restrict access to the single owner through sign-in | TEL-005 |
| 3.3 Usability | Users shall be able to | The user shall be able to | TEL-012 |
| 4.3 | creation, assignment, viewing, status updates | creation, viewing, status updates | TEL-012 |
| 2.1 | unchanged (historical context) | unchanged | TEL-012 |

## Field status

| Field | Status | Basis |
| --- | --- | --- |
| project id | confirmed | TEL-011 |
| project name | confirmed | explicit in upload |
| customer contact | confirmed | TEL-002 |
| owner | confirmed | TEL-001 |
| stakeholders | confirmed | TEL-003, TEL-004, TEL-005 |
| purpose | confirmed | upload 2.2 + TEL-012 |
| TOR scope summary | confirmed | TEL-011 |
| 1.1 Document Identification | confirmed | TEL-001, TEL-002, TEL-011 |
| 2.1 Background | confirmed | explicit; kept per TEL-012 |
| 2.2 Purpose | confirmed | TEL-012 |
| 2.3 Objectives | confirmed | TEL-005, TEL-012 |
| 3.1 In Scope | confirmed | TEL-005 |
| 3.2 Out of Scope | confirmed | explicit + TEL-005 |
| 3.3 High-Level Requirements | confirmed | TEL-005, TEL-012 |
| 4.1 Software Deliverables | confirmed | explicit |
| 4.2 Documentation Deliverables | confirmed | explicit |
| 4.3 Acceptance Criteria | confirmed | TEL-012 |
| 5.1 Technical and Organizational Constraints | confirmed | explicit |
| 5.2 Timeline and Milestones | confirmed | explicit: no date set |
| 5.3 Responsibilities and Dependencies | confirmed | explicit + TEL-002 |
| 6 References | confirmed | explicit: none |

## Gap register

- G-001 | nonblocking | resolved | Owner and customer contact were missing from the upload. Resolved by TEL-001 and TEL-002.
- G-002 | nonblocking | resolved | The upload is multi-user and the owner says single-user (TEL-003, class conflict, escalated). The draft is single-user per TEL-004; the final decision is at Gate 1.
- G-003 | nonblocking | unresolved | Runtime and version (OI-005) and data storage in UAT and production (OI-006) are open. Both are needed by architecture, not by the TOR.

## Assumptions

- The background in 2.1, which mentions a team, is historical context only and does not imply multiple users (TEL-012).
- Delivery-context decisions (Vercel preview/production hosting, demo identity in UAT, seeded email and password account in production, Anak as UAT performer and deploy trigger, leftover work listed in the closure report) are recorded in the open-items register. They are not TOR content.

## Risks

- R-001: Gate 1 might reject the single-user deviations. The TOR would then have to stay multi-user as uploaded, or be re-uploaded.
- R-002: The upload claimed "Frozen" status. The draft departs from it with owner consent, so provenance depends on the TEL record and the Gate 1 decision.

## Work products

- A2-01
- WP-PS-SOW-01
- WP-PS-PR-01
