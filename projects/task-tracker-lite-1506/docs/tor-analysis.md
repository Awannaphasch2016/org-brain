# TOR analysis: task-tracker-lite-1506 (A2-01)

## Extraction

Explicit in the raw upload (`intake/tor-source.md`):

- Name "Task Tracker Lite", document type Terms of Reference, baseline id TOR-001, status "Frozen for Prototype 1 testing".
- References: no project-specific reference documents.
- Background: a small team tracks work informally, so it is hard to keep a consistent view of assigned tasks.
- Purpose: a simple internal web application for recording and tracking team tasks.
- Objectives: record work items, view relevant tasks, let authorized users update progress, and give a consistent view of status.
- In scope: create tasks (title, description), assign to team members, view tasks and status, update status, persist data, internal team use.
- Out of scope: external customer access, payments, third-party PM integrations, advanced analytics, mobile-native apps.
- High-level requirements: Task Management, User Access, Data, Usability.
- Deliverables: a working internal web app, the SRS, and later technical documentation. Acceptance is by demonstration against the SRS criteria.
- Constraints: internal use, browser-based, no external PM integrations, technical details deferred to design.
- Timeline: no dates. Responsibilities: a designated human reviewer approves. Dependency: a development and hosting environment.

Not in the upload, and later supplied by the owner: project id, owner, customer contact, stakeholders. The owner changed the product from multi-user to single-user (TEL-003, TEL-004). The approval status was removed from 1.1, and the references were moved to section 6 (TEL-005).

## Field status

| Field | Status | Source |
| --- | --- | --- |
| Project id | confirmed | TEL-005 |
| Project name | confirmed | upload, TEL-005 |
| Customer contact | confirmed | TEL-003, TEL-004 |
| Owner | confirmed | TEL-002 |
| Stakeholders | confirmed | TEL-004 |
| Purpose | confirmed | upload 2.2, TEL-005 |
| TOR scope summary | confirmed | TEL-005 |
| 1.1 Document Identification | confirmed | TEL-002, TEL-004, TEL-005 |
| 2.1 Project Background | confirmed | upload, amended TEL-004 |
| 2.2 Project Purpose | confirmed | upload, amended TEL-004 |
| 2.3 Project Objectives | confirmed | upload, amended TEL-004 |
| 3.1 In Scope | confirmed | upload, amended TEL-004 |
| 3.2 Out of Scope | confirmed | upload, amended TEL-004 |
| 3.3 High-Level Requirements | confirmed | upload, amended TEL-004 |
| 4.1 Software Deliverables | confirmed | upload |
| 4.2 Documentation Deliverables | confirmed | upload |
| 4.3 Acceptance Criteria | confirmed | upload, amended TEL-004 |
| 5.1 Technical and Organizational Constraints | confirmed | upload, amended TEL-004 |
| 5.2 Timeline and Milestones | confirmed | upload, TEL-005 |
| 5.3 Responsibilities and Dependencies | confirmed | upload, TEL-002 |
| 6 References | confirmed | upload 1.2, TEL-005 |

## Gap register

- G-001 | blocking | resolved | Owner not named in the upload. Resolved: Anak, PM (TEL-002).
- G-002 | blocking | resolved | Customer contact and stakeholders not given. Resolved: Anak, PM and sole operator; no other stakeholders (TEL-003, TEL-004).
- G-003 | blocking | resolved | Owner's single-user answer conflicted with the multi-user upload. Escalated, and the owner chose single-user wording (TEL-003, TEL-004).
- G-004 | nonblocking | resolved | Project id not given in the upload. Resolved: task-tracker-lite-1506 (TEL-005).
- G-005 | nonblocking | unresolved | UAT walkthrough link (OI-012) and production link (OI-013) are not known yet. Both are tracked in the open-items register, needed by the uat and closure phases.

## Assumptions

- "Anak, as docs" (TEL-006) means work left open after closure is recorded in the project documentation. The exact document will be set in the project plan.
- Only Anak's Google account may sign in to production (TEL-007, from the option as it was presented).

## Risks

- R-001: Anak is the owner, the only user, the reviewer, and the UAT tester. All approvals and feedback depend on one person.
- R-002: Removing multi-user features narrows the scope. If others need access later, that needs a TOR change under change control.

## Work products

- A2-01
- WP-PS-SOW-01
- WP-PS-PR-01
