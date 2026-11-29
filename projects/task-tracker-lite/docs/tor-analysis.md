# TOR Analysis (A2-01): Task Tracker Lite

## Extraction

The raw upload (`intake/tor-source.md`) explicitly states:

- Project name: Task Tracker Lite. Document type: Terms of Reference. Baseline ID: TOR-001. Status: "Frozen for Prototype 1 testing".
- References (upload 1.2): no additional project-specific reference documents approved.
- Background: a small team tracks work through informal conversations and manual notes, so it has no consistent view of tasks and progress.
- Purpose: a simple internal web application for recording and tracking team tasks.
- Objectives: record work items; view relevant tasks; authorized users update progress; consistent view of task status.
- In scope: create tasks (title, description); assign; view with status; update status; persist between sessions; internal team use.
- Out of scope: external customer access; payment processing; third-party project-management integrations; advanced analytics; mobile-native applications.
- High-level requirements: Task Management, User Access, Data, Usability (four statements).
- Deliverables: working internal web application; SRS and later technical documentation.
- Acceptance: demonstrate task creation, assignment, viewing, status updates with persisted data, subject to detailed criteria in the approved SRS.
- Constraints: internal use; browser-based; no external PM integrations; implementation details deferred to design.
- Timeline: no delivery dates specified.
- Responsibilities: a designated human reviewer approves requirements and final deliverables. Dependency: a suitable development and hosting environment.

Not in the upload, supplied by human answers (TEL-001 to TEL-006): customer contact, owner, stakeholders, project id, scope summary.

## Field status

| Field | Status | Source |
| --- | --- | --- |
| Project id | confirmed | TEL-005 (TOR-001) |
| Project name | confirmed | upload 1.1 |
| Customer contact | confirmed | TEL-001, TEL-002 |
| Owner | confirmed | TEL-003 |
| Stakeholders | confirmed | TEL-004 |
| Purpose | confirmed | upload 2.2 |
| TOR scope summary | confirmed | TEL-006 |
| 1.1 Document Identification | confirmed | upload 1.1, TEL-001 to TEL-005 |
| 2.1 Background | confirmed | upload 2.1 |
| 2.2 Purpose | confirmed | upload 2.2 |
| 2.3 Objectives | confirmed | upload 2.3 |
| 3.1 In Scope | confirmed | upload 3.1 |
| 3.2 Out of Scope | confirmed | upload 3.2 |
| 3.3 High-Level Requirements | confirmed | upload 3.3 |
| 4.1 Software Deliverables | confirmed | upload 4.1 |
| 4.2 Documentation Deliverables | confirmed | upload 4.2 |
| 4.3 Acceptance Criteria | confirmed | upload 4.3 |
| 5.1 Technical and Organizational Constraints | confirmed | upload 5.1 |
| 5.2 Timeline and Milestones | confirmed | upload 5.2 |
| 5.3 Responsibilities and Dependencies | confirmed | upload 5.3, TEL-004 |
| 6 References | confirmed | upload 1.2 |

## Gap register

- G-001 | nonblocking | resolved | Customer contact, owner and stakeholders were absent from the upload. Resolved by TEL-001 to TEL-004.
- G-002 | nonblocking | resolved | The upload has no project id. Resolved by TEL-005 (TOR-001). The factory repository id stays task-tracker-lite.
- G-003 | nonblocking | resolved | The upload 1.1 carries "Status: Frozen for Prototype 1 testing". The TOR structure guideline forbids an approval status in 1.1 because project.yaml is the approval record, so the status line is left out of docs/tor.md. It stays in the raw upload.
- G-004 | nonblocking | unresolved | "Appropriate task permissions" (3.3 User Access) and "relevant tasks" (2.3) are not defined. They are left for the SRS and not elaborated in the TOR.

## Assumptions

- The person who answered the interview (slack:T0CFZ4ZT20Z:U0CFRUV378D) speaks for the Project Manager, Wewebplus.
- The upload's 1.2 References statement maps to section 6 References as "none".
- The single project participant (TEL-004) describes who works on the project. It does not change the application's intended users (internal team members and authorized users).

## Risks

- A single person holds every project role, including the reviewer. That gives no independent review of requirements and deliverables.
- Permission rules (G-004) are undefined at TOR level, so the SRS may need extra elicitation.
- The hosting dependency (5.3) is not identified. Delivery depends on it becoming available.

## Work products

- A2-01
- WP-PS-SOW-01
- WP-PS-PR-01
