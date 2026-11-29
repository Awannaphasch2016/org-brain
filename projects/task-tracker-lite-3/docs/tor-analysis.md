# TOR Analysis — task-tracker-lite-3 (A2-01)

## Extraction

Explicit in the raw upload (intake/tor-source.md):

- Project name: Task Tracker Lite. Document type: Terms of Reference. Baseline ID: TOR-001. Status line: "Frozen for Prototype 1 testing".
- 1.2 References: no approved project-specific reference documents.
- 2.1 Background: a small team tracks work through informal conversations and manual notes, so it has no consistent view of tasks.
- 2.2 Purpose: a simple internal web application for recording and tracking team tasks.
- 2.3 Objectives: record work items, view relevant tasks, let authorized users update progress, and give a consistent view of status.
- 3.1 In scope: create tasks (title, description), assign tasks, view tasks and status, update status, persist between sessions, internal team use.
- 3.2 Out of scope: external customer access, payment processing, third-party PM integrations, advanced analytics, mobile-native apps.
- 3.3 High-level requirements: Task Management, User Access, Data, Usability.
- 4.1 to 4.3: web application; SRS and later technical documentation; acceptance by demonstration, subject to the approved SRS.
- 5.1 Constraints: internal use, browser-based, no external PM integrations, implementation details left to design.
- 5.2: no delivery dates.
- 5.3: a designated human reviewer approves requirements and deliverables; the work depends on a development and hosting environment.

Absent from the raw upload and supplied by the human in the elicitation log: customer contact, owner, stakeholders, the reviewer's identity, and how to treat the 1.1 status line.

Inferred: the project id task-tracker-lite-3 comes from project.yaml. The scope summary condenses 3.1 and was confirmed by the human in TEL-005. The purpose field in 1.1 is copied verbatim from upload section 2.2.

## Field status

| Field | Status |
| --- | --- |
| Project id | confirmed |
| Project name | confirmed |
| Customer contact | confirmed |
| Owner | confirmed |
| Stakeholders | confirmed |
| Purpose | confirmed |
| TOR scope summary | confirmed |
| 1.1 Document Identification | confirmed |
| 2.1 Background | confirmed |
| 2.2 Purpose | confirmed |
| 2.3 Objectives | confirmed |
| 3.1 In Scope | confirmed |
| 3.2 Out of Scope | confirmed |
| 3.3 High-Level Requirements | confirmed |
| 4.1 Software Deliverables | confirmed |
| 4.2 Documentation Deliverables | confirmed |
| 4.3 Acceptance Criteria | confirmed |
| 5.1 Technical and Organizational Constraints | confirmed |
| 5.2 Timeline and Milestones | confirmed |
| 5.3 Responsibilities and Dependencies | confirmed |
| 6 References | confirmed |

## Gap register

- G-001 | blocking | resolved | Customer contact missing from upload; resolved by TEL-001 (PM, wewebplus).
- G-002 | blocking | resolved | Owner missing from upload; resolved by TEL-002 (PM, wewebplus).
- G-003 | blocking | resolved | Stakeholders and designated reviewer unidentified; resolved by TEL-003.
- G-004 | blocking | resolved | Approval status in 1.1 conflicts with the TOR structure guideline; resolved by TEL-004 (status dropped, TOR-001 kept).
- G-006 | blocking | resolved | Purpose and TOR scope summary were missing from 1.1 (validate_intake); resolved by recording both in 1.1, with the scope summary confirmed in TEL-005.
- G-005 | nonblocking | unresolved | "Appropriate task permissions" (3.3 User Access) and "subsequent technical documentation" (4.2) are not detailed. Leave them to the SRS and design.

## Assumptions

- "Team members" are internal staff of the PM's team at wewebplus.
- The upload's 1.2 statement that no references were approved maps to section 6 References: none.

## Risks

- R-001: The permission model is undefined at TOR level. The SRS may need extra elicitation.
- R-002: A single person is contact, owner, and reviewer, so review availability depends on one person.
- R-003: The development and hosting environment is an unresolved external dependency.

## Work products

- A2-01
- WP-PS-SOW-01
- WP-PS-PR-01
