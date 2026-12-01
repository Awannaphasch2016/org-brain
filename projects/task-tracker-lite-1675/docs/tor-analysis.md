# TOR analysis: task-tracker-lite-1675

## Extraction

Explicit in the raw upload (intake/tor-source.md):

- Project name Task Tracker Lite; document type Terms of Reference; Baseline ID TOR-001; "Status: Frozen for Prototype 1 testing".
- 1.2 References: no additional project-specific reference documents approved.
- 2.1 background (informal tracking by a small team), 2.2 purpose (simple internal web application for recording and tracking team tasks), 2.3 four objectives.
- 3.1 six in-scope items, 3.2 five exclusions, 3.3 four high-level requirement groups (Task Management, User Access, Data, Usability).
- 4.1 working internal web application; 4.2 SRS and subsequent technical documentation; 4.3 demonstration of task creation, assignment, viewing and status updates with persisted data, subject to SRS acceptance criteria.
- 5.1 internal use, browser-based, no external PM integrations, implementation details deferred to design; 5.2 no delivery dates; 5.3 a designated human reviewer approves; dependency on a development and hosting environment.

Not in the raw upload: project id, customer contact, owner, stakeholders, identity of the designated reviewer. These came from TEL-002 and the project record.

Inferred, not stated: the purpose and scope summary lines in 1.1 were drafted from 2.2, 3.1 and 3.2 and confirmed in TEL-005.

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
| 2.1 Project Background | confirmed |
| 2.2 Project Purpose | confirmed |
| 2.3 Project Objectives | confirmed |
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

Sources: explicit sections are the owner's own upload, and TEL-004 confirmed that all text other than the listed changes stays as uploaded. Contact, owner, stakeholders and reviewer: TEL-002. Purpose, scope summary and stakeholders lines in 1.1: TEL-005. Section 1.1 changes and IS/OS numbering: TEL-004.

## Gap register

- G-001 | nonblocking | resolved | Customer contact, owner, stakeholders and the designated reviewer were not named in the upload (TEL-002).
- G-006 | nonblocking | resolved | Section 1.1 lacked purpose, scope summary and stakeholders lines (TEL-005).
- G-002 | nonblocking | resolved | Section 1.1 carried an approval status; removed (TEL-004).
- G-003 | nonblocking | unresolved | User roles, what "authorized users" and "appropriate task permissions" mean, and how accounts are created are not defined. Left to the SRS; tracked as OI-004 (needed by SRS).
- G-004 | nonblocking | unresolved | Production sign-in provider is not stated. Tracked as OI-007 (needed by architecture).
- G-005 | nonblocking | unresolved | UAT walkthrough link and production link are not yet known. Tracked as OI-012 (UAT) and OI-013 (closure).

## Assumptions

- "Team members" are the internal team that the requester belongs to; their number and roles are to be set in the SRS (OI-004).
- The delivery-context decisions in TEL-001 (Vercel, Neon Postgres, Node 24) satisfy the 5.3 dependency on a suitable development and hosting environment; they are kept in the open-items register, not in the TOR, because 5.1 defers implementation details to design.

## Risks

- The permissions requirement in 3.3 is vague; if the SRS does not define it precisely, acceptance under 4.3 may be disputed.
- One person holds every role (contact, owner, reviewer, UAT tester, deployer), so availability of that person gates every phase.

## Work products

- A2-01
- WP-PS-SOW-01
- WP-PS-PR-01
