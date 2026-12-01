# Software Requirements Specification: Task Tracker Lite

## 1. Document control

- Document: Software Requirements Specification, Task Tracker Lite
- Project id: task-tracker-lite-1675
- SRS structure: 2
- Status: Draft for verification and approval
- Derived from: TOR-001 (`docs/tor.md`), approved baseline merge commit 9d640ab0009b484a3c4eb5465a9464b2de8c4e5d, sha256 6595053df51a31b320d67540c3154348a0b75681ada464c999302ab830ebb008; project plan (`docs/project-plan.md`), approved baseline merge commit 29142377500b9f02b6f75a0da80f39c59b726ee3
- Decisions: `docs/elicitation-log.md` (EL-001 to EL-010); open-items register `open-items.md`
- Approver: Project requester (Slack U0CFRUV378D), the designated reviewer (TOR 5.3)

| Version | Date | Change | Change request | Verification | Validation | Author |
| --- | --- | --- | --- | --- | --- | --- |
| 0.1 | 2026-12-01 | First draft | None (initial, before approval) | `docs/srs-verification.md` round 1 (not accepted) | Not yet reviewed | SRS Writer |
| 0.2 | 2026-12-01 | Revised for verification round 1 findings and decision EL-010; FR-002 split into FR-002 and FR-028; priorities aligned with section 4 | None (before approval) | `docs/srs-verification.md` round 2 (pending) | Approver review of the SRS pull request (pending) | SRS Writer |

## 2. Purpose, background and scope

Purpose: Task Tracker Lite is a simple internal web application for recording and tracking team tasks (TOR 2.2). A small team currently tracks work through conversations and hand-kept notes, which gives no consistent view of who is doing what and how far it has got (TOR 2.1).

This SRS states what the product shall do. The architecture, the feature plan, the implementation, the test report, the UAT report and the release verification are checked against it. The acceptance demonstration of TOR 4.3 is judged by the acceptance criteria in section 12.

Source labels used in this document:

| Label | Meaning |
| --- | --- |
| IS-nnn | In-scope item of the approved TOR, section 3.1 |
| TOR n.n | A section of the approved TOR |
| EL-nnn | A decision by the project owner recorded in `docs/elicitation-log.md` |
| TEL-nnn | A decision recorded in `docs/tor-elicitation-log.md` during the TOR phase |
| OI-nnn | An item in the open-items register |

## 3. In scope and out of scope

In scope:

| Item | Source |
| --- | --- |
| Create tasks with a title and description | IS-001 |
| Assign tasks to team members | IS-002 |
| View tasks and their current status | IS-003 |
| Update task status | IS-004 |
| Persist task information between sessions | IS-005 |
| Support internal team use: accounts, roles and permissions for the team | IS-006, TOR 3.3, EL-001 |
| Edit a task's title and description, as limited by the permission matrix | IS-001, EL-002 |
| Delete a task (Administrator only) | EL-002 |

Out of scope:

| Item | Source |
| --- | --- |
| Use by anyone outside the internal team | TOR 3.2 |
| Taking or handling payments | TOR 3.2 |
| Connections to other task or project tools | TOR 3.2 |
| Reports, charts or statistics beyond the task list and its filters | TOR 3.2 |
| Apps installed on a phone; phones use the browser interface | TOR 3.2 |
| Self-registration of accounts | EL-001 |
| Deleting an account (accounts are disabled instead) | EL-001 |
| Changing an account's sign-in email | EL-005 |
| A separate undo feature (a change is undone by making another change) | EL-005 |
| A screen for viewing the account change record | EL-004 |
| Restoring a deleted task | EL-003 |

## 4. Definitions

| Term | Meaning | Source |
| --- | --- | --- |
| Task | A work item with a title, a description, an assignee, a status, a creator, and created and last-updated times | IS-001, EL-002 |
| Title | Required text of a task, 1 to 200 characters after leading and trailing spaces are removed | EL-002 |
| Description | Optional text of a task, up to 5000 characters | EL-002 |
| Assignee | The one account a task is assigned to, or none ("Unassigned") | IS-002, EL-002 |
| Creator | The account that created the task; set by the system | EL-002 |
| Task status | One of To do, In progress, Done | IS-004, EL-002 |
| To do | Status of a newly created task | EL-002 |
| In progress | Status meaning work on the task has started | EL-002 |
| Done | Status meaning the task is finished; it can be reopened | EL-002 |
| Account | The record that lets one person sign in: sign-in email, display name, role, account status | IS-006, EL-001, EL-004 |
| Sign-in email | The email address that identifies an account at sign-in; unique, cannot be changed | EL-004, EL-005 |
| Display name | The name shown for an account, 1 to 100 characters after leading and trailing spaces are removed | EL-004, EL-010 |
| Member | Role of a team member who works with tasks | EL-001 |
| Administrator | Role of a team member who works with tasks and also manages accounts | EL-001 |
| Active | Account status: the person can sign in and act | EL-001 |
| Disabled | Account status: the person cannot sign in; the account and its history remain | EL-001, EL-003 |
| Session | The period between a successful sign-in and sign-out, expiry, or the account being disabled | EL-003 |
| Stale change | A save of a task or account that changed after the person opened it | EL-003, EL-008 |
| Refusal | The product does not carry out a requested action, shows why, and changes nothing | EL-002 |
| Must | Priority: required by the TOR itself, either an in-scope item (IS-001 to IS-006) or a TOR 3.3 high-level requirement ("distinguish users and enforce appropriate task permissions", "task information shall persist") | srs-structure guideline, TOR 3.1, TOR 3.3 |
| Should | Priority: an elaboration decided by the project owner (EL-nnn) that refines how a Must capability behaves; binding once this SRS is approved | srs-structure guideline |
| Approved, Proposed, Withdrawn | Requirement status values | srs-structure guideline |
| Automated test, Browser, Hosting, Person | Who or what checks an acceptance criterion (see section 12) | srs-structure guideline |
| Severity levels | Not used in this document | — |

## 5. Users, actors and responsibilities

Users: multiple

| User | Account | What they do |
| --- | --- | --- |
| Member | Yes; internal; real in production, simulated (seeded demo accounts) in UAT | Signs in, views all tasks, creates tasks, and assigns, updates status of and edits tasks as the permission matrix allows |
| Administrator | Yes; internal; real in production, simulated (seeded demo accounts) in UAT | Everything a Member does, on any task; deletes tasks; creates, edits, changes the role of, disables and re-enables accounts |
| Deployer (project requester) | No account role of its own; acts outside the application | Sets up the first Administrator account once at first production deployment (FR-002) |
| Sign-in provider | No; external system | Confirms the identity of the person signing in in production; chosen in architecture (OI-007) |

## 6. Account lifecycle and access control

- Creation: there is no self-registration. An Administrator creates an account with a sign-in email, a display name and a role (FR-001). The first Administrator in production is set up once at first deployment, outside the application (FR-002). In UAT the accounts are seeded demo accounts: at least one Administrator and two Members (FR-028).
- Made usable: an account is Active from creation and is usable from the person's first sign-in (FR-003).
- Role: set at creation; an Administrator may change it, on an Active or a Disabled account; for an Active account the change applies from the person's next request (FR-007). The last Active Administrator cannot be changed to Member (FR-010).
- Change: an Administrator may edit the display name of an Active or a Disabled account; the sign-in email cannot be changed (FR-011).
- Disabling: an Administrator may disable an account. At the account's next request its open session ends, the person is taken to sign-in, and sign-in is refused under FR-003. Its assigned tasks stay assigned (FR-008). The last Active Administrator cannot be disabled (FR-010).
- Re-enabling: an Administrator may re-enable a Disabled account; the person can sign in again with the account's current role and display name, including any changed while it was Disabled (FR-009).
- Removal: accounts are never deleted (FR-012).
- Session start: a person with an Active account signs in through the sign-in provider (FR-003). A person with no account or a Disabled account is refused with "You do not have access" and gets no session.
- Session end: sign-out (FR-004), expiry (FR-005), or disabling of the account (FR-008). After expiry the next action takes the person to sign-in and unsaved input is lost. The expiry time is the sign-in provider's (OI-007); this SRS sets no product-specific value.

```mermaid
stateDiagram-v2
    [*] --> Active: Administrator creates account (FR-001) / first Administrator set up at deployment (FR-002)
    Active --> Active: Administrator changes role or display name (FR-007, FR-011)
    Active --> Disabled: Administrator disables (FR-008), not the last Active Administrator (FR-010)
    Disabled --> Disabled: Administrator changes role or display name (FR-007, FR-011)
    Disabled --> Active: Administrator re-enables (FR-009)
```

Shows: FR-001, FR-002, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012 (no transition to deletion)

## 7. Permission matrix

An Administrator may do every task action on any task. The Condition column narrows a Yes. Every refusal follows FR-027 unless the row names another rule.

| Action | Member | Administrator | Condition | Source |
| --- | --- | --- | --- | --- |
| Sign in and sign out | Yes | Yes | Account is Active (FR-003) | IS-006, EL-001, EL-004 |
| View the task list and any task's details | Yes | Yes | — | IS-003, EL-002 |
| Create a task | Yes | Yes | — | IS-001, EL-002 |
| Assign, reassign or unassign a task | Yes | Yes | Member: only as the task's creator or current assignee. New assignee must be Active (FR-015) | IS-002, EL-002, EL-010 |
| Change a task's status | Yes | Yes | Member: only as the task's creator or assignee | IS-004, EL-002 |
| Edit a task's title and description | Yes | Yes | Member: only as the task's creator | IS-001, EL-002 |
| Delete a task | No | Yes | — | EL-002 |
| View the account list | No | Yes | — | IS-006, EL-007 |
| Create an account | No | Yes | — | IS-006, EL-001 |
| Edit an account's display name (Active or Disabled account) | No | Yes | — | IS-006, EL-005, EL-010 |
| Change an account's role (Active or Disabled account) | No | Yes | Not changing the last Active Administrator to Member (FR-010) | IS-006, EL-001, EL-010 |
| Disable an account | No | Yes | Not the last Active Administrator (FR-010) | IS-006, EL-001 |
| Re-enable an account | No | Yes | — | IS-006, EL-001, EL-005 |
| Delete an account | No | No | — | EL-001 |
| Change an account's sign-in email | No | No | — | EL-005 |

## 8. System context and external interfaces

```mermaid
flowchart LR
    M[Member] -->|web browser| TTL[Task Tracker Lite]
    A[Administrator] -->|web browser| TTL
    TTL -->|identity confirmation at sign-in| SP[Sign-in provider - chosen in architecture, OI-007]
    D[Deployer] -.->|first Administrator at first deployment| TTL
```

Shows: FR-002, FR-003, NFR-004

| External party | Interface | Source |
| --- | --- | --- |
| Member, Administrator | Web interface in a desktop or phone browser | IS-006, TOR 5.1, EL-004 |
| Sign-in provider (production) | Confirms the identity of the person signing in; provider chosen in architecture | IS-006, OI-007 |
| Demo sign-in (UAT) | Named demo identities behind deployment protection | IS-006, OI-009, OI-011 |
| Deployer | Sets up the first Administrator account at first production deployment | IS-006, EL-006 |

No other task or project tool is connected (TOR 3.2, TOR 5.1).

## 9. Behaviour and interaction diagrams

### 9.1 Task status

```mermaid
stateDiagram-v2
    [*] --> ToDo: task created (FR-014)
    ToDo --> InProgress: assignee, creator or Administrator (FR-020)
    ToDo --> Done: assignee, creator or Administrator (FR-020)
    InProgress --> ToDo: assignee, creator or Administrator (FR-020)
    InProgress --> Done: assignee, creator or Administrator (FR-020)
    Done --> ToDo: reopen (FR-020)
    Done --> InProgress: reopen (FR-020)
    ToDo --> [*]: Administrator deletes (FR-022)
    InProgress --> [*]: Administrator deletes (FR-022)
    Done --> [*]: Administrator deletes (FR-022)
```

Shows: FR-014, FR-020, FR-022

### 9.2 Main journey: create, assign, view, update

The diagram shows the actions and their outcomes; it does not fix which screen follows each action, which is left to design.

```mermaid
flowchart TD
    S[Sign in - FR-003] --> L[Task list - FR-016]
    L -->|no tasks| E["No tasks yet" with create link - FR-017]
    L --> C[Create task: title, description, optional assignee - FR-014, FR-015]
    E --> C
    C -->|invalid input| CE[Message next to the field, nothing saved - FR-014]
    C -->|valid| N[Task saved with status To do - FR-014]
    L -->|select a task| T[Task details - FR-016, FR-019]
    T --> AS[Assign or reassign - FR-015]
    T --> ST[Change status - FR-020]
    AS -->|not permitted| R[You are not allowed to do this, nothing changes - FR-027]
    ST -->|not permitted| R
    AS -->|new assignee Disabled| RD[This person's account is disabled, nothing changes - FR-015]
    AS -->|task changed meanwhile| X[This task was changed by someone else, current version shown - FR-023]
    ST -->|task changed meanwhile| X
    AS -->|permitted| AOK[Assignee saved - FR-015]
    ST -->|permitted| SOK[Status saved - FR-020]
```

Shows: FR-003, FR-014, FR-015, FR-016, FR-017, FR-019, FR-020, FR-023, FR-027

### 9.3 Sign-in and session

```mermaid
flowchart TD
    V[Person makes a request without a session - NFR-001] --> SI[Taken to sign-in - FR-003]
    SI -->|Active account| OK[Session starts]
    SI -->|no account or Disabled| NO[You do not have access, no session - FR-003]
    OK --> U[Uses the application]
    U -->|sign-out| END[Session ends - FR-004]
    U -->|session expired| EXP[Next action not carried out, unsaved input lost - FR-005]
    U -->|account disabled| DIS[Session ends at next request, action not carried out - FR-008]
    EXP --> SI
    DIS --> SI
```

Shows: NFR-001, FR-003, FR-004, FR-005, FR-008

### 9.4 Stale change

```mermaid
sequenceDiagram
    participant P1 as Person 1
    participant App as Task Tracker Lite
    participant P2 as Person 2
    P1->>App: open task (version 1)
    P2->>App: open task (version 1)
    P1->>App: save change
    App-->>P1: saved (version 2)
    P2->>App: save change based on version 1
    App-->>P2: refused: "This task was changed by someone else", version 2 shown, nothing overwritten
```

Shows: FR-023 (the same pattern applies to accounts, FR-013)

## 10. Functional requirements

### 10.1 Accounts and access

### FR-001

The application shall let an Administrator create an account by entering a sign-in email, a display name and a role (Member or Administrator); the new account is Active. The sign-in email is required, shall be a valid email address, and shall not already belong to another account. The display name is required and shall be 1 to 100 characters after leading and trailing spaces are removed, so a name of only spaces is refused. When an input fails, the application shall show a message next to the field naming the rule that failed and shall not create the account.

Category: Accounts
Source: IS-006, TOR 3.3, EL-001, EL-004, EL-010
Priority: Must
Verification: AC-001, AC-002, AC-003
Status: Approved
Account provisioning: created by an Administrator in the application (no self-registration); usable from the person's first sign-in; the first production Administrator is set up at deployment (FR-002); in UAT, seeded demo accounts (FR-028)
Account type: both

### FR-002

The first Administrator account in production, for the project requester's email, shall be set up once at first deployment, outside the application.

Category: Accounts
Source: IS-006, EL-006, OI-011
Priority: Should
Verification: AC-005
Status: Approved

### FR-003

The application shall start a session only for a person whose sign-in identity matches an Active account; a person with no account or with a Disabled account shall be refused with "You do not have access" and get no session.

Category: Accounts
Source: IS-006, TOR 3.3, EL-001, EL-004
Priority: Must
Verification: AC-001, AC-006, AC-007, AC-014
Status: Approved
Depends on: OI-007

### FR-004

The application shall let a signed-in person sign out, which ends the session; any later request is handled as in NFR-001.

Category: Accounts
Source: IS-006, EL-003
Priority: Should
Verification: AC-008
Status: Approved

### FR-005

When a session has expired, the application shall not carry out the person's next action and shall take them to sign-in; unsaved input is lost. The expiry time is that of the sign-in provider chosen in architecture.

Category: Accounts
Source: IS-006, EL-003
Priority: Should
Verification: AC-009
Status: Approved
Depends on: OI-007

### FR-006

The application shall show Administrators an account list containing every account, Active and Disabled, with display name, sign-in email, role and account status, sorted alphabetically by display name ignoring upper and lower case. The list has no empty state, because at least one Active Administrator always exists (FR-002, FR-010).

Category: Accounts
Source: IS-006, EL-007, EL-010
Priority: Should
Verification: AC-010, AC-011
Status: Approved

### FR-007

The application shall let an Administrator change the role of an Active or a Disabled account between Member and Administrator. For an Active account the new role applies from that person's next request, including in a session already open; for a Disabled account it applies when the account is re-enabled.

Category: Accounts
Source: IS-006, EL-001, EL-005, EL-010
Priority: Should
Verification: AC-012, AC-013, AC-052
Status: Approved

### FR-008

The application shall let an Administrator disable an Active account. At the account's next request, its open session shall end, the request shall not be carried out, and the person shall be taken to sign-in, where sign-in is refused under FR-003. Tasks assigned to the account stay assigned to it.

Category: Accounts
Source: IS-006, EL-001, EL-003
Priority: Should
Verification: AC-014, AC-015
Status: Approved

### FR-009

The application shall let an Administrator re-enable a Disabled account; the person can sign in again with the account's current role and display name, and tasks assigned to them are still assigned to them.

Category: Accounts
Source: IS-006, EL-001, EL-003, EL-005, EL-010
Priority: Should
Verification: AC-016, AC-052
Status: Approved

### FR-010

The application shall refuse to disable, or to change to Member, the last Active Administrator account, showing "There must be at least one active Administrator" and changing nothing.

Category: Accounts
Source: IS-006, EL-001, EL-010
Priority: Should
Verification: AC-017
Status: Approved

### FR-011

The application shall let an Administrator edit the display name of an Active or a Disabled account under the display-name rules of FR-001; the sign-in email shall not be editable.

Category: Accounts
Source: IS-006, EL-005, EL-010
Priority: Should
Verification: AC-018, AC-019, AC-052
Status: Approved

### FR-012

The application shall not provide any way to delete an account.

Category: Accounts
Source: IS-006, EL-001
Priority: Should
Verification: AC-020
Status: Approved

### FR-013

The application shall refuse an account change saved by an Administrator if the account changed after that Administrator opened it, showing "This account was changed by someone else" with the current version of the account, and changing nothing.

Category: Accounts
Source: IS-006, EL-008
Priority: Should
Verification: AC-021
Status: Approved

### FR-028

The UAT environment shall contain seeded demo accounts including at least one Administrator and at least two Members.

Category: Accounts
Source: IS-006, EL-006, OI-011
Priority: Should
Verification: AC-004
Status: Approved

### 10.2 Task management

### FR-014

The application shall let any signed-in person create a task with a title (required, 1 to 200 characters after leading and trailing spaces are removed) and a description (optional, up to 5000 characters). A new task has status To do, the creator set to the person creating it, and its created and last-updated times set by the system. When an input fails, the application shall show a message next to the field naming the rule that failed and shall not create the task.

Category: Task management
Source: IS-001, EL-002
Priority: Must
Verification: AC-022, AC-023, AC-024
Status: Approved

### FR-015

The application shall let the task's creator, its current assignee, or an Administrator assign the task to one Active account, reassign it, or make it Unassigned, including when creating the task. Only Active accounts shall be offered as assignees. A request that assigns a task to a Disabled account shall be refused with "This person's account is disabled", and nothing changes.

Category: Task management
Source: IS-002, EL-002, EL-003, EL-010
Priority: Must
Verification: AC-025, AC-026, AC-027
Status: Approved

### FR-016

The application shall show every signed-in person a task list containing every task with its title, assignee (or "Unassigned") and status, newest created first; selecting a task opens its details.

Category: Task management
Source: IS-003, EL-003
Priority: Must
Verification: AC-028
Status: Approved

### FR-017

When no tasks exist, the task list shall show "No tasks yet" with a link to create a task.

Category: Task management
Source: IS-003, EL-003
Priority: Should
Verification: AC-029
Status: Approved

### FR-018

The application shall offer two task-list filters, "assigned to me" and status (one of To do, In progress, Done), which can be used alone or together; when used together, the list shows only tasks that match both. When the filters in use match no tasks, the list shall show "No tasks match this filter" with a control that clears the filters.

Category: Task management
Source: IS-003, EL-003, EL-009, EL-010
Priority: Should
Verification: AC-030, AC-031
Status: Approved

### FR-019

The application shall show a task's details: title, description, assignee (or "Unassigned"), status, creator, created time and last-updated time.

Category: Task management
Source: IS-003, EL-002
Priority: Must
Verification: AC-032
Status: Approved

### FR-020

The application shall let the task's assignee, its creator, or an Administrator change the task's status to any other status value, including from Done back to To do or In progress.

Category: Task management
Source: IS-004, EL-002
Priority: Must
Verification: AC-033, AC-034, AC-035, AC-053
Status: Approved

### FR-021

The application shall let the task's creator or an Administrator edit the task's title and description under the rules of FR-014.

Category: Task management
Source: IS-001, EL-002
Priority: Should
Verification: AC-036, AC-037, AC-054
Status: Approved

### FR-022

The application shall let an Administrator delete a task after confirming the deletion; a deleted task is removed permanently and cannot be restored. Cancelling the confirmation changes nothing.

Category: Task management
Source: IS-001, EL-002, EL-003
Priority: Should
Verification: AC-038, AC-039, AC-040
Status: Approved

### FR-023

The application shall refuse a change to a task's title, description, assignee or status if the task changed after the person opened it, showing "This task was changed by someone else" with the current version of the task, and changing nothing.

Category: Task management
Source: IS-004, EL-003
Priority: Should
Verification: AC-041
Status: Approved

### FR-024

If a task is deleted while another person has it open, that person's later save shall be refused with "This task no longer exists", and the person shall be taken back to the task list.

Category: Task management
Source: IS-004, EL-005
Priority: Should
Verification: AC-042
Status: Approved

### FR-025

The application shall keep every task and account, with all its fields, between sessions and after the application is restarted, so that a person who signs in again sees the same data.

Category: Data
Source: IS-005, TOR 3.3
Priority: Must
Verification: AC-043
Status: Approved

### FR-026

Wherever a task's assignee is a Disabled account, the application shall show "(disabled)" next to the assignee's display name.

Category: Task management
Source: IS-002, EL-003
Priority: Should
Verification: AC-044
Status: Approved

### FR-027

When a signed-in person attempts an action the permission matrix (section 7) does not allow their role, the application shall refuse it with "You are not allowed to do this" and change nothing. Refusals with their own message (FR-010, FR-015) follow those requirements.

Category: Access control
Source: IS-006, TOR 3.3, EL-002, EL-007
Priority: Must
Verification: AC-003, AC-011, AC-026, AC-035, AC-037, AC-040
Status: Approved

## 11. Non-functional requirements

| Category | Decision | Reference or reason |
| --- | --- | --- |
| Performance | Not applicable | Small internal tool; the owner set no numeric target (EL-004) |
| Capacity and scalability | Not applicable | Small internal team; the owner set no numeric target (EL-004) |
| Availability | Not applicable | Internal tool; the owner set no availability target (EL-004) |
| Reliability | Specified | FR-013, FR-023, FR-025 (no lost or overwritten changes, data kept) |
| Security | Specified | NFR-001, NFR-003 |
| Authentication and authorization | Specified | NFR-001, NFR-002, FR-003, FR-027 |
| Privacy and data protection | Specified | Personal data is limited to display name and sign-in email (FR-001), available only to signed-in Active accounts (NFR-001); the account list with sign-in emails is for Administrators only (FR-006) |
| Usability and accessibility | Specified | NFR-006 |
| Browser and device compatibility | Specified | NFR-004, NFR-005 |
| Data retention and recovery | Specified | NFR-007, NFR-008 |
| Logging and monitoring | Specified | NFR-009 |
| Maintainability and operational support | Not applicable | The TOR sets no maintainability requirement and leaves implementation details to design (TOR 5.1); work left open after closure is owned by the requester as GitHub issues (OI-001) |

### NFR-001

Every page and every action of the application shall require a signed-in Active account. A request without a session shall not be carried out, and the person shall be taken to sign-in, where FR-003 applies.

Category: Security
Source: IS-006, TOR 3.3, EL-004
Priority: Must
Verification: AC-045
Status: Approved

### NFR-002

The permission matrix shall be enforced for every request the application receives, including requests not made through its screens.

Category: Authentication and authorization
Source: IS-006, TOR 3.3
Priority: Must
Verification: AC-003, AC-026, AC-035, AC-040, AC-046
Status: Approved

### NFR-003

The live application shall be served over HTTPS only.

Category: Security
Source: IS-006, EL-004
Priority: Should
Verification: AC-047
Status: Approved

### NFR-004

Every function shall work in the current versions of Chrome, Edge, Firefox and Safari.

Category: Browser and device compatibility
Source: IS-006, TOR 5.1, EL-004
Priority: Should
Verification: AC-048
Status: Approved

### NFR-005

Every function shall be completable at 1280 pixels and at 390 pixels browser width without scrolling sideways.

Category: Browser and device compatibility
Source: IS-006, TOR 3.3, EL-004
Priority: Should
Verification: AC-049
Status: Approved

### NFR-006

The task and account screens shall meet WCAG 2.1 level AA.

Category: Usability and accessibility
Source: IS-006, TOR 3.3, EL-004
Priority: Should
Verification: AC-050, AC-055
Status: Approved

### NFR-007

Tasks shall be kept until an Administrator deletes them, and accounts shall be kept indefinitely; the application shall not purge data automatically.

Category: Data retention and recovery
Source: IS-005, EL-004
Priority: Should
Verification: Inspection
Status: Approved

### NFR-008

Recovery of stored data shall rely on the standard backups of the database service used for the deployment; no recovery time target is set.

Category: Data retention and recovery
Source: IS-005, EL-004, OI-006
Priority: Should
Verification: Inspection
Status: Approved

### NFR-009

The application shall record, for every account creation, role change, disable and re-enable, which Administrator made the change, to which account, and when. No screen for viewing this record is provided.

Category: Logging and monitoring
Source: IS-006, EL-004
Priority: Should
Verification: AC-051
Status: Approved

## 12. Acceptance criteria and verification

Checked by: `Automated test` (unit or system test in build and test), `Browser` (walkthrough of the started product in a real browser), `Hosting` (needs the deployed environment), `Person` (needs someone to look).

### AC-001

Given an Administrator is signed in, when they create an account with sign-in email "member3@example.test", display name "Member Three" and role Member, then the account appears in the account list as Active with role Member, and a person with that email can sign in.

Checked by: Browser
Verifies: FR-001, FR-003

### AC-002

Given an Administrator is signed in, when they try to create an account with an empty display name, a display name of only spaces, a display name of 101 characters, an invalid email "not-an-email", or an email already used by another account, then a message next to the failing field names the rule, and no account is created.

Checked by: Automated test
Verifies: FR-001

### AC-003

Given a Member is signed in, when they attempt to create, edit, change the role of, disable or re-enable an account, including by a direct request, then they see "You are not allowed to do this" and no account is created or changed.

Checked by: Automated test
Verifies: FR-001, FR-027, NFR-002

### AC-004

Given the UAT environment has been set up, when the account list is opened by a seeded Administrator, then it contains at least one Administrator and at least two Members.

Checked by: Browser
Verifies: FR-028

### AC-005

Given a fresh production deployment, when the project requester signs in with their email, then they are signed in as an Administrator, without any account having been created in the application before.

Checked by: Hosting
Verifies: FR-002

### AC-006

Given an Active account, when its person signs in for the first time, then a session starts and the task list is shown.

Checked by: Browser
Verifies: FR-003

### AC-007

Given a person with no account, and a person whose account is Disabled, when each tries to sign in, then each sees "You do not have access" and no session starts.

Checked by: Automated test
Verifies: FR-003

### AC-008

Given a signed-in person, when they sign out and then open the task list, then they are taken to sign-in and the list is not shown.

Checked by: Browser
Verifies: FR-004

### AC-009

Given a person whose session has expired with unsaved input in the task form, when they submit, then they are taken to sign-in, the task is not created, and the input is not kept.

Checked by: Automated test
Verifies: FR-005

### AC-010

Given accounts "Charlie" (Disabled), "alice" and "Bob" exist, when an Administrator opens the account list, then all three are shown with display name, sign-in email, role and status, in the order alice, Bob, Charlie.

Checked by: Browser
Verifies: FR-006

### AC-011

Given a Member is signed in, when they open the account list address, then they see "You are not allowed to do this" and no account data is shown.

Checked by: Browser
Verifies: FR-006, FR-027

### AC-012

Given an Administrator changes a Member's role to Administrator, when the account list is reloaded, then the account shows role Administrator.

Checked by: Browser
Verifies: FR-007

### AC-013

Given an Administrator has an open session, when another Administrator changes their role to Member and the first person then tries to open the account list, then they are refused as in AC-011.

Checked by: Automated test
Verifies: FR-007

### AC-014

Given a Member has an open session and is assignee of task "Write notes", when an Administrator disables the Member's account and the Member then makes any request, then the request is not carried out, the Member is taken to sign-in and sees "You do not have access" with no session, and "Write notes" is still assigned to them.

Checked by: Automated test
Verifies: FR-008, FR-003

### AC-015

Given an Administrator is signed in, when they disable an Active Member account, then the account list shows it as Disabled.

Checked by: Browser
Verifies: FR-008

### AC-016

Given a Disabled account with role Member that is assignee of a task, when an Administrator re-enables it, then the person can sign in with role Member and the task is still assigned to them.

Checked by: Automated test
Verifies: FR-009

### AC-017

Given exactly one Active Administrator, when an Administrator tries to disable that account or change it to Member, then "There must be at least one active Administrator" is shown and the account is unchanged.

Checked by: Automated test
Verifies: FR-010

### AC-018

Given an Administrator edits an account, when they change the display name to "Member Renamed" and save, then the new name is shown wherever the account appears, and the sign-in email is shown but cannot be edited.

Checked by: Browser
Verifies: FR-011

### AC-019

Given an Administrator edits an account, when they save an empty display name, a name of only spaces, or one of 101 characters, then a message next to the field names the rule and the name is unchanged.

Checked by: Automated test
Verifies: FR-011

### AC-020

Given an Administrator is signed in, when they look at the account list and an account's details, then no action to delete an account is offered, and a direct request to delete an account is refused with nothing changed.

Checked by: Automated test
Verifies: FR-012

### AC-021

Given two Administrators have opened the same account, when the first disables it and the second then saves a role change, then the second sees "This account was changed by someone else" with the current version, and the account stays Disabled with its earlier role.

Checked by: Automated test
Verifies: FR-013

### AC-022

Given a Member is signed in, when they create a task with title "Prepare agenda" and description "For Monday meeting", then the task appears in the task list with status To do, and its details show the Member as creator and the created time.

Checked by: Browser
Verifies: FR-014

### AC-023

Given a signed-in person, when they create a task with an empty title, a title of only spaces, or a title of 201 characters, then a message next to the title field names the rule, and no task is created.

Checked by: Automated test
Verifies: FR-014

### AC-024

Given a signed-in person, when they create a task with a description of 5001 characters, then a message next to the description field names the rule and no task is created; with no description, the task is created.

Checked by: Automated test
Verifies: FR-014

### AC-025

Given Member A created a task, when Member A assigns it to Member B, then Member B reassigns it to Member A, then an Administrator makes it Unassigned, then each change is saved and the list shows the current assignee or "Unassigned".

Checked by: Browser
Verifies: FR-015

### AC-026

Given a task created by Member A and assigned to Member B, when Member C (neither creator nor assignee) tries to assign it, including by a direct request, then Member C sees "You are not allowed to do this" and the assignee is unchanged.

Checked by: Automated test
Verifies: FR-015, FR-027, NFR-002

### AC-027

Given an account is Disabled, when the task creator chooses an assignee, then the Disabled account is not offered; and when a request assigning the task to the Disabled account is sent, then "This person's account is disabled" is shown and the assignee is unchanged.

Checked by: Automated test
Verifies: FR-015

### AC-028

Given tasks created in the order "First", "Second", "Third", one Unassigned, when a signed-in Member opens the task list, then all three are shown, in the order Third, Second, First, each with title, assignee or "Unassigned", and status, and selecting one opens its details.

Checked by: Browser
Verifies: FR-016

### AC-029

Given no tasks exist, when a signed-in person opens the task list, then "No tasks yet" is shown with a link that opens the create form.

Checked by: Browser
Verifies: FR-017

### AC-030

Given Member A has tasks in To do and Done, and Member B has a task in Done, when Member A uses "assigned to me" alone, then only Member A's two tasks are shown; when Member A uses status Done alone, then both Done tasks are shown; when Member A uses "assigned to me" together with Done, then only Member A's Done task is shown.

Checked by: Browser
Verifies: FR-018

### AC-031

Given no task has status In progress, when a person filters the list to In progress, then "No tasks match this filter" is shown with a control that, when used, clears the filters and shows the full list again.

Checked by: Browser
Verifies: FR-018

### AC-032

Given a task exists, when a person opens its details, then the title, description, assignee or "Unassigned", status, creator, created time and last-updated time are shown.

Checked by: Browser
Verifies: FR-019

### AC-033

Given a task assigned to Member B with status To do, when Member B changes it to In progress and then Done, then each status is saved and shown in the list.

Checked by: Browser
Verifies: FR-020

### AC-034

Given a task with status Done, when its creator changes it to To do, then the status becomes To do.

Checked by: Automated test
Verifies: FR-020

### AC-035

Given a task created by Member A and assigned to Member B, when Member C tries to change its status, including by a direct request, then Member C sees "You are not allowed to do this" and the status is unchanged.

Checked by: Automated test
Verifies: FR-020, FR-027, NFR-002

### AC-036

Given Member A created a task, when Member A edits its title and description with valid values, then the changes are saved and shown; when an Administrator does the same, the changes are saved too.

Checked by: Browser
Verifies: FR-021

### AC-037

Given a task created by Member A and assigned to Member B, when Member B tries to edit the title, then Member B sees "You are not allowed to do this" and the task is unchanged; when Member A saves an empty title, a message next to the field names the rule and the task is unchanged.

Checked by: Automated test
Verifies: FR-021, FR-027

### AC-038

Given an Administrator opens a task, when they choose delete and confirm, then the task no longer appears in the list or by its address, and no action restores it.

Checked by: Browser
Verifies: FR-022

### AC-039

Given an Administrator chooses delete on a task, when they cancel the confirmation, then the task is unchanged.

Checked by: Browser
Verifies: FR-022

### AC-040

Given a Member who created a task, when they try to delete it, including by a direct request, then they see "You are not allowed to do this" and the task still exists.

Checked by: Automated test
Verifies: FR-022, FR-027, NFR-002

### AC-041

Given two people with permission have opened the same task, when the first changes the status and the second then saves a title change, then the second sees "This task was changed by someone else" with the current version, and the first change is kept with the title unchanged.

Checked by: Automated test
Verifies: FR-023

### AC-042

Given a person has a task open, when an Administrator deletes it and the person then saves a change, then they see "This task no longer exists" and are taken back to the task list.

Checked by: Automated test
Verifies: FR-024

### AC-043

Given a person created a task, assigned it and set its status, when they sign out, the application is restarted, and they sign in again, then the task is shown with the same title, description, assignee and status.

Checked by: Automated test
Verifies: FR-025

### AC-044

Given a task assigned to an account that is then disabled, when anyone views the task list and the task details, then the assignee's name is followed by "(disabled)".

Checked by: Browser
Verifies: FR-026

### AC-045

Given no one is signed in, when the task list, a task's details, the create form, the account list, or a save is requested, then nothing is carried out, the person is taken to sign-in, and no data is shown or changed.

Checked by: Automated test
Verifies: NFR-001

### AC-046

Given each "No" and each condition in the permission matrix, when a request breaking it is sent directly to the application, then it is refused and nothing changes.

Checked by: Automated test
Verifies: NFR-002

### AC-047

Given the live deployment, when it is opened over plain HTTP, then no page is served over plain HTTP (the request is refused or moved to HTTPS).

Checked by: Hosting
Verifies: NFR-003

### AC-048

Given the started product, when the walkthrough in section 13 is run in current Chrome, Edge, Firefox and Safari, then every step succeeds in each.

Checked by: Browser
Verifies: NFR-004

### AC-049

Given the started product, when every function in section 13 is used at 1280 pixels and at 390 pixels width, then each can be completed and no page scrolls sideways.

Checked by: Browser
Verifies: NFR-005

### AC-050

Given the started product, when the task list, task details, create and edit forms, account list and account forms are checked with an automated WCAG 2.1 AA check and by keyboard-only use, then no level A or AA failure is found.

Checked by: Browser
Verifies: NFR-006

### AC-051

Given an Administrator creates an account, changes its role, disables it and re-enables it, then four records exist, each naming the Administrator, the account, the change and the time.

Checked by: Automated test
Verifies: NFR-009

### AC-052

Given a Disabled Member account "Member D", when an Administrator changes its display name to "Member Dee" and its role to Administrator and then re-enables it, then both changes are saved while it is Disabled, and after re-enabling the person signs in as an Administrator shown as "Member Dee".

Checked by: Automated test
Verifies: FR-007, FR-009, FR-011

### AC-053

Given a task created by Member A and assigned to Member B, when an Administrator who is neither creator nor assignee changes its status to In progress, then the status becomes In progress.

Checked by: Automated test
Verifies: FR-020

### AC-054

Given Member A created a task, when Member A saves the task with a description of 5001 characters, then a message next to the description field names the rule and the task is unchanged.

Checked by: Automated test
Verifies: FR-021

### AC-055

Given the started product, when a person reviews the task and account screens against the WCAG 2.1 AA success criteria that an automated check and keyboard use cannot decide (for example meaningful text alternatives, headings and labels, and error identification), then no failure is found.

Checked by: Person
Verifies: NFR-006

## 13. End-to-end reference scenarios

### SC-001: Create, assign, view and update with persisted data (TOR 4.3)

- Actors: Administrator "Admin One"; Members "Member A" and "Member B" (UAT seeded demo accounts, FR-028).
- Preconditions: the three accounts are Active; no tasks exist.
- Data: task title "Prepare team agenda", description "Topics for the weekly meeting".
- Steps:
  1. Member A signs in; the task list shows "No tasks yet" (FR-003, FR-017).
  2. Member A creates the task with the data above and assigns it to Member B (FR-014, FR-015).
  3. The list shows the task, assignee Member B, status To do (FR-016).
  4. Member A signs out (FR-004). Member B signs in, filters the list to "assigned to me" and sees the task (FR-018).
  5. Member B changes the status to In progress, then to Done (FR-020).
  6. Member B signs out; the application is restarted; Admin One signs in (FR-025).
- Expected result: Admin One sees the task with its title, description, assignee Member B and status Done; the details show creator Member A.

### SC-002: Refusals and account control

- Actors: Admin One, Member A, Member B, a third Member "Member C" created in step 1.
- Preconditions: SC-001 completed; Admin One is the only Administrator.
- Steps:
  1. Admin One creates Member C (FR-001).
  2. Member C opens the task "Prepare team agenda" and tries to change its status: refused with "You are not allowed to do this" (FR-027).
  3. Member C tries to open the account list: refused (FR-006, FR-027).
  4. Admin One disables Member B; Member B's next request is not carried out and Member B is taken to sign-in and refused with "You do not have access"; the task shows "Member B (disabled)" (FR-008, FR-003, FR-026).
  5. Admin One tries to disable their own account as the only Administrator: refused with "There must be at least one active Administrator" (FR-010).
  6. Admin One re-enables Member B; Member B signs in and still has the task (FR-009).
- Expected result: every refusal leaves data unchanged; the final state is as after step 6.

## 14. Constraints, assumptions and dependencies

| Constraint or assumption | Source | If it does not hold |
| --- | --- | --- |
| The product is for the internal team only | TOR 5.1, TOR 3.2 | Out of this project; a new TOR is needed |
| The interface is browser-based; nothing is installed on a phone | TOR 5.1, TOR 3.2 | Out of this project |
| No connection to other task or project tools | TOR 5.1, TOR 3.2 | Out of this project |
| Implementation details are set during design | TOR 5.1 | Any technology named here would need an approved decision |
| Access to a suitable development and hosting environment; delivery defaults: Vercel hosting, Neon Postgres in Singapore, Node 24 | TOR 5.3, OI-005, OI-006, OI-008, OI-010 | Build, UAT and release cannot proceed; risk R-003 in the plan |
| A production sign-in provider is chosen in architecture and confirms identities by email | OI-007, EL-004 | FR-003 and FR-005 cannot be implemented as written; a change request is needed |
| UAT sign-in uses named demo identities behind deployment protection | OI-009 | UAT walkthrough (OI-012) needs another sign-in route |
| The project requester is the only reviewer and approver | TOR 5.3, plan R-004 | Approvals wait; reported as behind in the plan |

## 15. Open items and decisions

Decisions taken for this SRS (all by the project owner, U0CFRUV378D, recorded in `docs/elicitation-log.md`):

- EL-001: multiple users; roles Member and Administrator; Administrator-created accounts; disable instead of delete; last Administrator protected; account type both. Resolves OI-004.
- EL-002: task fields and limits; status values and free transitions; permissions; refusal and validation behaviour.
- EL-003: task list, stale-change refusal for tasks, confirmed permanent deletion, sessions, disabling.
- EL-004: account inputs, security, browsers and widths, WCAG 2.1 AA, retention and recovery, account change record; performance, capacity and availability not applicable.
- EL-005: role change timing, task deleted while open, display name editing, re-enabling, no undo feature.
- EL-006: first Administrator at first deployment; UAT seed content.
- EL-007: account list.
- EL-008: stale-change refusal for accounts.
- EL-009: empty filtered list.
- EL-010: last-Administrator message; role and display-name changes on Disabled accounts; combined filters; display-name trimming; case-insensitive account list order; refusal of a Disabled assignee.

Still open (in `open-items.md`); none is needed by the SRS gate and none changes the behaviour, scope or acceptance stated here:

| Item | Needed by | Why it can wait |
| --- | --- | --- |
| OI-007 Sign-in provider for real users in production | architecture | FR-003 and FR-005 state the behaviour; the provider is a design choice (TOR 5.1) and its session expiry is accepted as the product's (EL-003) |
| OI-012 UAT walkthrough link and how to sign in there | uat | Exists only once a UAT build is deployed |
| OI-013 Production link | closure | Exists only once the release is deployed |

## 16. Traceability and references

Full matrix: `docs/traceability.md`.

| Requirement | Source | Verification |
| --- | --- | --- |
| FR-001 | IS-006, TOR 3.3, EL-001, EL-004, EL-010 | AC-001, AC-002, AC-003 |
| FR-002 | IS-006, EL-006, OI-011 | AC-005 |
| FR-003 | IS-006, TOR 3.3, EL-001, EL-004 | AC-001, AC-006, AC-007, AC-014 |
| FR-004 | IS-006, EL-003 | AC-008 |
| FR-005 | IS-006, EL-003 | AC-009 |
| FR-006 | IS-006, EL-007, EL-010 | AC-010, AC-011 |
| FR-007 | IS-006, EL-001, EL-005, EL-010 | AC-012, AC-013, AC-052 |
| FR-008 | IS-006, EL-001, EL-003 | AC-014, AC-015 |
| FR-009 | IS-006, EL-001, EL-003, EL-005, EL-010 | AC-016, AC-052 |
| FR-010 | IS-006, EL-001, EL-010 | AC-017 |
| FR-011 | IS-006, EL-005, EL-010 | AC-018, AC-019, AC-052 |
| FR-012 | IS-006, EL-001 | AC-020 |
| FR-013 | IS-006, EL-008 | AC-021 |
| FR-014 | IS-001, EL-002 | AC-022, AC-023, AC-024 |
| FR-015 | IS-002, EL-002, EL-003, EL-010 | AC-025, AC-026, AC-027 |
| FR-016 | IS-003, EL-003 | AC-028 |
| FR-017 | IS-003, EL-003 | AC-029 |
| FR-018 | IS-003, EL-003, EL-009, EL-010 | AC-030, AC-031 |
| FR-019 | IS-003, EL-002 | AC-032 |
| FR-020 | IS-004, EL-002 | AC-033, AC-034, AC-035, AC-053 |
| FR-021 | IS-001, EL-002 | AC-036, AC-037, AC-054 |
| FR-022 | IS-001, EL-002, EL-003 | AC-038, AC-039, AC-040 |
| FR-023 | IS-004, EL-003 | AC-041 |
| FR-024 | IS-004, EL-005 | AC-042 |
| FR-025 | IS-005, TOR 3.3 | AC-043 |
| FR-026 | IS-002, EL-003 | AC-044 |
| FR-027 | IS-006, TOR 3.3, EL-002, EL-007 | AC-003, AC-011, AC-026, AC-035, AC-037, AC-040 |
| FR-028 | IS-006, EL-006, OI-011 | AC-004 |
| NFR-001 | IS-006, TOR 3.3, EL-004 | AC-045 |
| NFR-002 | IS-006, TOR 3.3 | AC-003, AC-026, AC-035, AC-040, AC-046 |
| NFR-003 | IS-006, EL-004 | AC-047 |
| NFR-004 | IS-006, TOR 5.1, EL-004 | AC-048 |
| NFR-005 | IS-006, TOR 3.3, EL-004 | AC-049 |
| NFR-006 | IS-006, TOR 3.3, EL-004 | AC-050, AC-055 |
| NFR-007 | IS-005, EL-004 | Inspection |
| NFR-008 | IS-005, EL-004, OI-006 | Inspection |
| NFR-009 | IS-006, EL-004 | AC-051 |

References:

| Document | Version or commit |
| --- | --- |
| Terms of Reference TOR-001, `docs/tor.md` | merge commit 9d640ab0009b484a3c4eb5465a9464b2de8c4e5d, sha256 6595053df51a31b320d67540c3154348a0b75681ada464c999302ab830ebb008 |
| Project plan, `docs/project-plan.md` | merge commit 29142377500b9f02b6f75a0da80f39c59b726ee3 |
| TOR analysis, `docs/tor-analysis.md` | with TOR baseline 9d640ab |
| TOR elicitation log, `docs/tor-elicitation-log.md` | with TOR baseline 9d640ab |
| SRS elicitation log, `docs/elicitation-log.md` | this draft |
| Open-items register, `open-items.md` | this draft |
| Reference specification WP-SR-RS-01 and ISO/IEC/IEEE 29148 (structure only; no conformance claimed) | organisational reference |
