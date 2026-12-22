# Software Requirements Specification: Task Tracker Lite

## 1. Document control

SRS structure: 2

| Field | Value |
| --- | --- |
| Document | Software Requirements Specification, Task Tracker Lite |
| Project id | task-tracker-a |
| Status | Draft for verification and approval |
| Derived from TOR | docs/tor.md (TOR-001), merge commit 5300e868e72c3c672dbb693709c1708040939fce, sha256 d74cd03175309748fddcad49d4108ecc341e676135b78ee811d69e22ba831b15 |
| Derived from project plan | docs/project-plan.md, merge commit 711f4ae919ee9b1e551c46ec575710af30cf6926, sha256 2d3182003fd013fcd23b9100874048a28ad28fcdf1df31f6967a7a2e64bcfd6c |
| Approver | Alex (PM), Slack user U0APPROVER1 |
| Reference model | Structure follows WP-SR-RS-01 and ISO/IEC/IEEE 29148; no certified conformance is claimed |

### Version register

| Version | Date | Change | Change request | Verification | Validation | Author |
| --- | --- | --- | --- | --- | --- | --- |
| 0.1 | 2026-11-30 | First draft | none (initial baseline) | docs/srs-verification.md round 1 (not accepted) | Not reviewed | SRS Writer |
| 0.2 | 2026-11-30 | Round 2: added FR-022, FR-023 (EL-006), AC-033 to AC-036; clarified FR-009 and FR-017; added the allowed account state diagram; revised the context diagram and edit/delete flow | none (before baseline) | docs/srs-verification.md round 2 (pending) | Approver review at the SRS gate (pending) | SRS Writer |

## 2. Purpose, background and scope

Task Tracker Lite is a simple internal web application in which its single user, Alex (PM and sole operator), records tasks, views them with their current status, updates their status, and finds them again in a later session (TOR 1.1, 2.2). It replaces informal, manually maintained notes (TOR 2.1).

This SRS states what the product shall do. The architecture, the feature plan, the implementation, the test report, the UAT report and the release verification are checked against it. Acceptance is by demonstration of task creation, viewing and status updates with persisted data against the acceptance criteria in section 12 (TOR 4.3).

Source labels used in this document:

| Label | Meaning |
| --- | --- |
| IS-nnn | In-scope item of the frozen TOR |
| TOR n.n | Section of the frozen TOR |
| TEL-nnn | Answer recorded in the TOR elicitation log |
| PEL-nnn | Answer recorded in the plan elicitation log |
| EL-nnn | Answer recorded in this SRS's elicitation log (docs/elicitation-log.md) |
| OI-nnn | Item in the open-items register (open-items.md) |

## 3. In scope and out of scope

### In scope

| Item | Source |
| --- | --- |
| Create tasks with a title and description | IS-001 |
| Edit a task's title and description, and delete a task | IS-001, EL-002, EL-003 |
| View tasks and their current status | IS-002 |
| Update task status | IS-003 |
| Persist task information between sessions | IS-004 |
| Internal use by a single user (the owner), restricted by Google sign-in | IS-005, TEL-007 |
| Browser-based interface | TOR 5.1 |

### Out of scope

| Exclusion | Source |
| --- | --- |
| Every exclusion listed in the frozen TOR, section 3.2 (six items). They apply unchanged and are not restated here | TOR 3.2 |
| Self-registration and an in-app account management screen | EL-004 |
| Undo or recycle bin for deleted tasks | EL-003 |
| Filtering, searching or sorting the task list other than newest first | EL-001 |

## 4. Definitions

| Term | Meaning | Source |
| --- | --- | --- |
| Owner | Alex, the single authorized user of the product | IS-005, TEL-004 |
| Allowed account | The one Google account permitted to sign in, set in the deployment configuration | TEL-007, EL-004 |
| Task | A work item with a title, an optional description, a status and a creation time | IS-001, EL-001 |
| Task status | One of "To do", "In progress", "Done" | IS-003, EL-001 |
| To do | Status of a new task, or of a task moved back to it | EL-001 |
| In progress | Status of a task being worked on | EL-001 |
| Done | Status of a completed task | EL-001 |
| Session | The period in which the owner is signed in; it ends at sign-out, 30 days after sign-in, or at the next request after the allowed account is changed or removed | EL-004 |
| Demo identity | A seeded, simulated sign-in identity used only in UAT | TEL-001, OI-009, OI-011, EL-004 |
| UAT | User acceptance testing on a preview deployment | Project plan 4 |
| Must | Priority: required by the TOR | SRS structure guideline |
| Should | Priority: a decision elaborating the TOR, binding once approved | SRS structure guideline |
| Approved / Proposed / Withdrawn | Requirement status values | SRS structure guideline |
| Severity levels | Not used in this document | n/a |

## 5. Users, actors and responsibilities

Users: single

| User | Account | What they do |
| --- | --- | --- |
| Alex (owner, PM, sole operator) | Yes; internal; real in production (Google account) | Signs in, creates, views, edits, deletes tasks and updates their status; sets the allowed account in the deployment configuration; approves the SRS; carries out UAT |
| UAT owner demo identity | Yes; internal; simulated (seeded, UAT only) | Acts as the owner on the UAT build |
| UAT not-allowed demo identity | Yes; internal; simulated (seeded, UAT only) | Shows the refusal of an account that is not allowed |
| Anyone else (any other Google account or anyone not signed in) | No | Is refused; sees no task data |

## 6. Account lifecycle and access control

- Create: there is no registration. The owner sets the one allowed Google account in the deployment configuration (FR-015, EL-004).
- Make usable: the account becomes usable at its first successful Google sign-in (FR-015).
- Role: there is one role, Owner; the allowed account always has it (IS-005).
- Disable or remove: the owner changes or removes the allowed account in the deployment configuration. An open session of the old account ends at its next request, and that account is then refused. Undo by setting the account back. Tasks are kept (FR-020).
- Session start: successful Google sign-in with the allowed account (FR-015).
- Session end: "Sign out" (FR-018), or 30 days after sign-in (FR-019), or a change of the allowed account (FR-020).
- Expiry: a request after expiry is sent to sign-in; a save submitted after expiry is refused, nothing is stored, and the typed input is lost (FR-019).
- UAT: one seeded owner demo identity and one seeded not-allowed demo identity, behind deployment protection; UAT data is separate from production data (FR-021, NFR-006).

## 7. Permission matrix

| Action | Owner (signed in with the allowed account) | Anyone else (not signed in, or another account) | Source |
| --- | --- | --- | --- |
| Sign in | Yes | No | IS-005, TEL-007 |
| View the task list | Yes | No | IS-002, IS-005 |
| Create a task | Yes | No | IS-001, IS-005 |
| Edit a task's title or description | Yes | No | EL-002, IS-005 |
| Delete a task | Yes | No | EL-002, IS-005 |
| Update a task's status | Yes | No | IS-003, IS-005 |
| Sign out | Yes | No | EL-004 |
| Change the allowed account (deployment configuration, outside the application) | Yes | No | EL-004 |

## 8. System context and external interfaces

```mermaid
flowchart LR
  Owner["Owner (Alex) in a web browser"] -->|uses| TTL["Task Tracker Lite"]
  Other["Any other person or Google account"] -.->|refused| TTL
  TTL -->|sign-in request and identity check| Google["Google sign-in"]
  TTL -->|stores and reads tasks| Store["Task data store"]
  TTL -->|failed sign-ins and server errors| Logs["Hosting platform logs"]
  Protect["Deployment protection (UAT only)"] -->|gates access to the UAT link| TTL
  Owner -.->|UAT only: passes| Protect
```

| External party | Interface | Source |
| --- | --- | --- |
| Owner's web browser | Web user interface over HTTPS | TOR 5.1, NFR-005 |
| Google sign-in | Sign-in with a Google account; the product receives the account identity and compares it with the allowed account | TEL-007, OI-007 |
| Task data store | Persistent storage of tasks, separate for UAT and production | IS-004, OI-006 |
| Hosting platform logs | Records failed sign-in attempts and server errors | EL-005 |
| Deployment protection (UAT only) | Access to the UAT link is gated before the application is reached | TEL-001, OI-009 |

## 9. Behaviour and interaction diagrams

### Task lifecycle

```mermaid
stateDiagram-v2
  [*] --> ToDo: create (FR-001, FR-005)
  ToDo --> InProgress: owner changes status
  ToDo --> Done: owner changes status
  InProgress --> ToDo: owner changes status
  InProgress --> Done: owner changes status
  Done --> ToDo: owner changes status
  Done --> InProgress: owner changes status
  ToDo --> ToDo: edit title or description (FR-010)
  InProgress --> InProgress: edit title or description (FR-010)
  Done --> Done: edit title or description (FR-010)
  ToDo --> [*]: delete after confirmation (FR-011)
  InProgress --> [*]: delete after confirmation (FR-011)
  Done --> [*]: delete after confirmation (FR-011)
```

Shows: FR-001, FR-005, FR-008, FR-010, FR-011

### Access and session

```mermaid
stateDiagram-v2
  [*] --> SignedOut
  SignedOut --> SignedIn: Google sign-in with the allowed account (FR-015)
  SignedOut --> SignedOut: other account refused (FR-016) / page opened, sent to sign-in (FR-017)
  SignedIn --> SignedOut: Sign out (FR-018)
  SignedIn --> SignedOut: 30 days after sign-in (FR-019)
  SignedIn --> SignedOut: allowed account changed or removed, at next request (FR-020)
```

Shows: FR-015, FR-016, FR-017, FR-018, FR-019, FR-020

### Allowed account lifecycle (production)

```mermaid
stateDiagram-v2
  [*] --> Configured: owner sets the allowed Google account in the deployment configuration (FR-015)
  Configured --> Usable: first successful Google sign-in with that account (FR-015)
  Configured --> NotAllowed: owner changes or removes the account in the configuration (FR-020)
  Usable --> NotAllowed: owner changes or removes the account in the configuration; an open session ends at its next request (FR-020)
  NotAllowed --> NotAllowed: sign-in refused with the not-allowed message (FR-016)
  NotAllowed --> Configured: owner sets the account back (FR-020)
```

Shows: FR-015, FR-016, FR-020

### Main journey: record and track a task

```mermaid
flowchart TD
  A["Open the application"] --> B{"Signed in?"}
  B -- No --> C["Sign-in page (FR-017)"]
  C --> D["Google sign-in with the allowed account (FR-015)"]
  D --> E["Task list, newest first (FR-006)"]
  B -- Yes --> E
  E --> F{"Any tasks?"}
  F -- No --> G["'No tasks yet' and a way to create one (FR-007)"]
  F -- Yes --> H["Tasks with title, description, status"]
  G --> I["Enter title and optional description"]
  H --> I
  I --> J{"Valid? (FR-002, FR-003)"}
  J -- No --> K["Not saved; input kept; message beside the field (FR-004)"]
  K --> I
  J -- Yes --> L["Task saved with status To do (FR-001, FR-005)"]
  L --> M["Change status (FR-008)"]
  M --> N["Later session: tasks and statuses still there (FR-014)"]
```

Shows: FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-014, FR-015, FR-017

### Edit, status change and delete, including a task deleted in another tab and a server error

The outcomes of a submitted change are shown as alternatives; no requirement sets an order in which they are checked.

```mermaid
flowchart TD
  A["Owner chooses Edit, a new status, or Delete on a task"] --> B{"Which action?"}
  B -- Edit --> C["Change title or description"]
  C --> D{"Save or Cancel?"}
  D -- Cancel --> X["Task unchanged"]
  D -- Save --> E{"Outcome of the save"}
  E -- "input breaks FR-002 or FR-003" --> J["Not saved; input kept; message beside the field (FR-010)"]
  E -- "task already deleted" --> H["Refused; nothing stored; 'This task no longer exists'; current list (FR-012)"]
  E -- "server or storage error" --> R["Nothing changed; 'Something went wrong. Your change was not saved. Please try again.'; input kept (FR-023)"]
  E -- "accepted" --> K["Changes saved (FR-010)"]
  B -- "New status" --> S{"Outcome of the status change"}
  S -- "task already deleted" --> H
  S -- "server or storage error" --> R
  S -- "accepted" --> T["New status shown (FR-008)"]
  B -- Delete --> F["'Delete this task? This cannot be undone.'"]
  F -- Cancel --> X
  F -- Confirm --> G{"Outcome of the delete"}
  G -- "task already deleted" --> H2["'This task no longer exists'; current list; nothing else changes (FR-022)"]
  G -- "server or storage error" --> R
  G -- "accepted" --> Z["Task removed permanently (FR-011)"]
```

Shows: FR-008, FR-010, FR-011, FR-012, FR-022, FR-023

## 10. Functional requirements

### Task creation and editing

### FR-001

The application shall let the owner create a task by entering a title and an optional description and saving it; the saved task appears in the task list.

Category: Task management
Source: IS-001, EL-001
Priority: Must
Verification: AC-001
Status: Approved

### FR-002

The application shall require a task title of 1 to 200 characters after leading and trailing spaces are removed, and shall store the title without those spaces.

Category: Task management
Source: IS-001, EL-001
Priority: Should
Verification: AC-002, AC-003
Status: Approved

### FR-003

The application shall accept an empty task description and a description of up to 5,000 characters.

Category: Task management
Source: IS-001, EL-001
Priority: Should
Verification: AC-004
Status: Approved

### FR-004

When a title or description breaks FR-002 or FR-003, the application shall not save the task, shall keep what the owner typed in the form, and shall show beside the field a message saying what to fix.

Category: Task management
Source: IS-001, EL-001
Priority: Should
Verification: AC-002, AC-003, AC-004
Status: Approved
Depends on: FR-002, FR-003

### FR-005

The application shall give every new task the status "To do".

Category: Task management
Source: IS-001, IS-003, EL-001
Priority: Should
Verification: AC-001
Status: Approved

### FR-010

The application shall let the owner edit an existing task's title and description under the rules of FR-002, FR-003 and FR-004; choosing Cancel shall leave the task unchanged.

Category: Task management
Source: IS-001, EL-002, EL-003
Priority: Should
Verification: AC-010, AC-011, AC-036
Status: Approved
Depends on: FR-002, FR-003, FR-004

### FR-011

The application shall let the owner delete a task only after confirming the message "Delete this task? This cannot be undone."; on confirmation the task is removed permanently from storage and from the list, and on Cancel nothing changes. There is no undo.

Category: Task management
Source: IS-001, EL-002, EL-003
Priority: Should
Verification: AC-012, AC-013
Status: Approved

### FR-012

When the owner saves an edit to, or changes the status of, a task that has already been deleted, the application shall refuse the change, store nothing, show "This task no longer exists", and show the current task list.

Category: Task management
Source: IS-001, IS-003, EL-003
Priority: Should
Verification: AC-014
Status: Approved
Depends on: FR-011

### FR-013

When the same task is changed from two open browser tabs, the application shall keep the change saved last, and a tab that reloads shall show the stored values.

Category: Task management
Source: IS-003, EL-001, EL-003
Priority: Should
Verification: AC-015, AC-035
Status: Approved

### FR-022

When the owner confirms the deletion of a task that has already been deleted, the application shall show "This task no longer exists" and the current task list, and nothing else shall change.

Category: Task management
Source: IS-001, EL-006
Priority: Should
Verification: AC-033
Status: Approved
Depends on: FR-011

### FR-023

When a create, edit, status change or delete fails because of a server or storage error, the application shall change nothing, show "Something went wrong. Your change was not saved. Please try again.", and keep what the owner typed in the form so it can be submitted again; it shall not retry automatically.

Category: Task management
Source: IS-001, IS-003, IS-004, EL-006
Priority: Should
Verification: AC-034
Status: Approved

### FR-024

The application shall let the owner assign a task to another person by entering that person's email address; the assignee then sees the task in their own task list and may change its status.

Category: Task management
Source: IS-001, IS-003
Priority: Should
Verification: AC-037
Status: Approved

### Task viewing

### FR-006

The application shall show the signed-in owner one list of all tasks, each with its title, description and current status, ordered newest first by creation time.

Category: Task viewing
Source: IS-002, EL-001
Priority: Must
Verification: AC-005
Status: Approved

### FR-007

When there are no tasks, the application shall show the text "No tasks yet" and a way to create a task.

Category: Task viewing
Source: IS-002, EL-001
Priority: Should
Verification: AC-006
Status: Approved

### Task status

### FR-008

The application shall let the owner change a task's status from any of "To do", "In progress" and "Done" to either of the other two, and shall show the new status in the list.

Category: Task status
Source: IS-003, EL-001
Priority: Must
Verification: AC-007, AC-008
Status: Approved

### FR-009

The application shall refuse a status value other than "To do", "In progress" or "Done", leaving the task unchanged, and shall show a message saying the status is not allowed together with the task list showing the stored status.

Category: Task status
Source: IS-003, EL-001
Priority: Should
Verification: AC-009
Status: Approved

### Persistence

### FR-014

The application shall keep every saved task, with its title, description, status and creation time, across sign-outs, new sessions and restarts of the application, until the owner deletes it.

Category: Persistence
Source: IS-004, EL-005
Priority: Must
Verification: AC-016
Status: Approved

### Access and sessions

### FR-015

The application shall let the owner sign in with Google, and shall start a session only when the Google account is the allowed account set in the deployment configuration; there is no registration and no account management screen.

Category: Access and sessions
Source: IS-005, TEL-007, EL-004
Priority: Must
Verification: AC-017, AC-023
Status: Approved
Account provisioning: production: the owner sets the one allowed Google account in the deployment configuration, and it becomes usable at its first successful Google sign-in; UAT: seeded demo identities (FR-021)
Account type: both

### FR-016

When a Google account other than the allowed account signs in, the application shall show "This Google account is not allowed to use Task Tracker Lite", start no session, store nothing about the attempt except the log entry of NFR-008, and show no task data.

Category: Access and sessions
Source: IS-005, TEL-007, EL-004
Priority: Must
Verification: AC-018, AC-024
Status: Approved

### FR-017

When a page of the application is opened without a session, the application shall show the sign-in page and no task data; a change submitted without a session shall be refused, nothing stored, and the person shown the sign-in page.

Category: Access and sessions
Source: IS-005, EL-004
Priority: Must
Verification: AC-019
Status: Approved

### FR-018

The application shall offer the signed-in owner a "Sign out" action that ends the session and shows the sign-in page.

Category: Access and sessions
Source: IS-005, EL-004
Priority: Should
Verification: AC-020
Status: Approved

### FR-019

The application shall end a session 30 days after sign-in; a change submitted after the session has ended shall be refused, nothing stored, and the owner sent to the sign-in page, with the typed input not kept.

Category: Access and sessions
Source: IS-005, EL-004
Priority: Should
Verification: AC-021
Status: Approved

### FR-020

When the allowed account is changed or removed in the deployment configuration, the application shall end an open session of the previous account at its next request and refuse that account as in FR-016; tasks shall be kept. Setting the account back restores access.

Category: Access and sessions
Source: IS-005, EL-004
Priority: Should
Verification: AC-022
Status: Approved
Depends on: FR-016

### FR-021

The UAT build shall provide two seeded demo identities, one that acts as the owner and one that is not allowed, and shall keep its task data separate from production task data.

Category: Access and sessions
Source: IS-005, TEL-001, OI-009, OI-011, EL-004
Priority: Should
Verification: AC-023, AC-024, AC-025
Status: Approved

## 11. Non-functional requirements

| Category | Decision | Reference or reason |
| --- | --- | --- |
| Performance | Not applicable | No target set by the TOR or by the owner (EL-005); none is invented |
| Capacity and scalability | Not applicable | Single user (IS-005); no target set (EL-005) |
| Availability | Not applicable | No target set by the TOR or by the owner (EL-005) |
| Reliability | Specified | FR-012, FR-013, FR-014, FR-022, FR-023 |
| Security | Specified | NFR-005, NFR-006 |
| Authentication and authorization | Specified | FR-015 to FR-021 |
| Privacy and data protection | Specified | NFR-007, FR-016, FR-017 |
| Usability and accessibility | Specified | NFR-003, NFR-004 |
| Browser and device compatibility | Specified | NFR-001, NFR-002 |
| Data retention and recovery | Specified | FR-014, NFR-009 |
| Logging and monitoring | Specified | NFR-008, NFR-007 |
| Maintainability and operational support | Not applicable | One-person internal tool operated by the owner; no operational support requirement was set. Technical documentation is a later TOR deliverable (TOR 4.2) |

### NFR-001

Every function of the application shall work in the current versions of Chrome, Edge, Firefox and Safari.

Category: Browser and device compatibility
Source: IS-002, TOR 5.1, EL-005
Priority: Should
Verification: AC-026
Status: Approved

### NFR-002

Every function of the application shall be completable at 390 pixels and at 1280 pixels viewport width without horizontal scrolling.

Category: Browser and device compatibility
Source: IS-002, TOR 5.1, EL-005
Priority: Should
Verification: AC-027
Status: Approved

### NFR-003

Every function of the application shall be completable with the keyboard alone.

Category: Usability and accessibility
Source: IS-002, EL-005
Priority: Should
Verification: AC-028
Status: Approved

### NFR-004

Every form field shall have a visible label.

Category: Usability and accessibility
Source: IS-001, EL-005
Priority: Should
Verification: AC-028
Status: Approved

### NFR-005

The production address shall be served over HTTPS only.

Category: Security
Source: IS-005, EL-005
Priority: Should
Verification: AC-029
Status: Approved

### NFR-006

The UAT link shall be reachable only through deployment protection.

Category: Security
Source: IS-005, TEL-001, OI-009, EL-005
Priority: Should
Verification: AC-030
Status: Approved

### NFR-007

Task titles and descriptions shall not be written to any log.

Category: Privacy and data protection
Source: IS-004, IS-005, EL-005
Priority: Should
Verification: AC-031
Status: Approved

### NFR-008

Failed sign-in attempts and server errors shall be recorded in the hosting platform's logs.

Category: Logging and monitoring
Source: IS-005, EL-005
Priority: Should
Verification: AC-032
Status: Approved

### NFR-009

Recovery of task data shall rely on the data store provider's standard backup and restore; no additional recovery target applies.

Category: Data retention and recovery
Source: IS-004, EL-005
Priority: Should
Verification: Inspection
Status: Approved

## 12. Acceptance criteria and verification

### AC-001

Given the owner is signed in, when they enter the title "Buy paper" with the description "A4, 2 packs" and save, then the task appears at the top of the list with that title, that description and the status "To do".

Checked by: Browser
Verifies: FR-001, FR-005

### AC-002

Given the owner is creating a task, when they save with an empty title or a title of only spaces, then no task is saved, the typed description is still in the form, and a message beside the title says a title is required.

Checked by: Browser
Verifies: FR-002, FR-004

### AC-003

Given the owner is creating a task, when they save a title of 201 characters, then no task is saved, the typed text is still in the form, and a message beside the title says it is too long; a title of exactly 200 characters, or "  Plan week  " (saved as "Plan week"), is accepted.

Checked by: Automated test
Verifies: FR-002, FR-004

### AC-004

Given the owner is creating a task, when they save with an empty description it is saved; with a description of 5,000 characters it is saved; with a description of 5,001 characters no task is saved, the input is kept, and a message beside the description says it is too long.

Checked by: Automated test
Verifies: FR-003, FR-004

### AC-005

Given tasks "First", "Second" and "Third" were created in that order, when the owner opens the list, then it shows "Third", "Second", "First" in that order, each with its title, description and status.

Checked by: Browser
Verifies: FR-006

### AC-006

Given there are no tasks, when the owner opens the list, then it shows "No tasks yet" and a way to create a task.

Checked by: Browser
Verifies: FR-007

### AC-007

Given a task with status "To do", when the owner changes it to "In progress" and then to "Done", then the list shows each new status after each change.

Checked by: Browser
Verifies: FR-008

### AC-008

Given a task with status "Done", when the owner changes it to "To do", then the list shows "To do"; and from "In progress" the owner can change it back to "To do".

Checked by: Browser
Verifies: FR-008

### AC-009

Given a task with status "To do", when a status change with the value "Blocked" is submitted, then it is refused, a message saying the status is not allowed is shown, and the list shows the task's status still as "To do".

Checked by: Automated test
Verifies: FR-009

### AC-010

Given a task "Buy paper", when the owner edits the title to "Buy A4 paper" and saves, then the list shows "Buy A4 paper"; when the owner edits it again and chooses Cancel, then the task is unchanged.

Checked by: Browser
Verifies: FR-010

### AC-011

Given a task, when the owner edits its title to empty and saves, then the change is not saved, the task keeps its previous title, the typed input stays in the form, and a message beside the title says a title is required.

Checked by: Browser
Verifies: FR-010

### AC-012

Given a task, when the owner chooses Delete, then the message "Delete this task? This cannot be undone." appears; when they confirm, then the task is no longer in the list, and it is still absent after reloading.

Checked by: Browser
Verifies: FR-011

### AC-013

Given a task, when the owner chooses Delete and then Cancel, then the task is still in the list unchanged.

Checked by: Browser
Verifies: FR-011

### AC-014

Given a task is open in two tabs and deleted in the first, when the owner saves an edit or changes the status in the second, then the change is refused, nothing is stored, "This task no longer exists" is shown, and the current list without that task is shown.

Checked by: Browser
Verifies: FR-012

### AC-015

Given a task is open in two tabs, when its status is set to "In progress" in the first and then to "Done" in the second, then after reloading both tabs show "Done".

Checked by: Browser
Verifies: FR-013

### AC-016

Given the owner has created tasks and changed one status to "Done", when they sign out, the application is restarted, and they sign in again, then every task is present with the same title, description and status.

Checked by: Automated test
Verifies: FR-014

### AC-017

Given the production deployment with the owner's Google account set as the allowed account, when the owner signs in with that Google account, then a session starts and the task list is shown.

Checked by: Hosting
Verifies: FR-015

### AC-018

Given an allowed account is configured, when sign-in completes with a different Google account identity, then "This Google account is not allowed to use Task Tracker Lite" is shown, no session exists, no task data is shown, and no task is created or changed.

Checked by: Automated test
Verifies: FR-016

### AC-019

Given no session, when the task list page is opened, then the sign-in page is shown and no task data; and when a create, edit, delete or status change is submitted without a session, then it is refused, nothing is stored, and the sign-in page is shown.

Checked by: Automated test
Verifies: FR-017

### AC-020

Given the owner is signed in, when they choose "Sign out", then the sign-in page is shown, and opening the task list again shows the sign-in page.

Checked by: Browser
Verifies: FR-018

### AC-021

Given a session that started more than 30 days ago, when the owner submits a new task, then it is refused, nothing is stored, the sign-in page is shown, and the typed input is not kept; a session started 29 days ago is still valid.

Checked by: Automated test
Verifies: FR-019

### AC-022

Given the owner has an open session, when the allowed account is changed to another account and the owner then opens the task list, then the session has ended and the refusal message of FR-016 is shown on sign-in with the old account; when the account is set back and the owner signs in, then all tasks are still present.

Checked by: Automated test
Verifies: FR-020

### AC-023

Given the UAT build, when the owner demo identity signs in, then the task list is shown and every task function can be used.

Checked by: Browser
Verifies: FR-015, FR-021

### AC-024

Given the UAT build, when the not-allowed demo identity signs in, then "This Google account is not allowed to use Task Tracker Lite" is shown, no session starts, and no task data is shown.

Checked by: Browser
Verifies: FR-016, FR-021

### AC-025

Given a task is created on the UAT build, when the production task list is opened, then that task is not there, and the reverse also holds.

Checked by: Hosting
Verifies: FR-021

### AC-026

Given the current versions of Chrome, Edge, Firefox and Safari, when each function (sign in, create, view the list, edit, delete, change status, sign out) is carried out in each, by running scenarios SC-001 and SC-003, then every step succeeds.

Checked by: Person
Verifies: NFR-001

### AC-027

Given viewport widths of 390 pixels and 1280 pixels, when each function (sign in, create, edit, delete, change status, sign out) is carried out, then it completes and the page never scrolls sideways.

Checked by: Browser
Verifies: NFR-002

### AC-028

Given the keyboard only, when each function (sign in, create, edit, delete, change status, sign out) is carried out, then it completes; and every form field shows a visible label.

Checked by: Browser
Verifies: NFR-003, NFR-004

### AC-029

Given the production address, when it is requested over plain HTTP, then no page content is served over HTTP and the request is answered only over HTTPS.

Checked by: Hosting
Verifies: NFR-005

### AC-030

Given the UAT link, when it is opened without passing deployment protection, then the application is not reached.

Checked by: Hosting
Verifies: NFR-006

### AC-031

Given tasks are created, edited and deleted and a server error is provoked, when the logs are inspected, then no task title or description appears in them.

Checked by: Automated test
Verifies: NFR-007

### AC-032

Given a refused sign-in attempt and a provoked server error, when the hosting platform's logs are inspected, then both are recorded.

Checked by: Hosting
Verifies: NFR-008

### AC-033

Given a task is open in two tabs and deleted in the first, when the owner chooses Delete in the second and confirms, then "This task no longer exists" is shown with the current list, and no other task is changed.

Checked by: Browser
Verifies: FR-022

### AC-034

Given the data store is made to fail, when the owner submits a new task, an edit, a status change, and a delete in turn, then each time "Something went wrong. Your change was not saved. Please try again." is shown, the stored tasks are unchanged, the typed title and description stay in the form for create and edit, and no automatic retry stores the change.

Checked by: Automated test
Verifies: FR-023

### AC-035

Given a task "Buy paper" is open for editing in two tabs, when the first saves the title "Buy A4 paper" and then the second saves the title "Buy A3 paper" with the description "Large", then after reloading both tabs show "Buy A3 paper" with the description "Large".

Checked by: Browser
Verifies: FR-013

### AC-036

Given an existing task, when the owner edits its title to 201 characters and saves, or edits its description to 5,001 characters and saves, then the change is not saved, the task keeps its stored values, the typed input stays in the form, and a message beside the field says it is too long.

Checked by: Automated test
Verifies: FR-010

### AC-037

Given a task created by the owner, when the owner assigns it to "colleague@example.test" and that person signs in, then the task appears in that person's task list with its status, and a status change made by that person is shown to the owner.

Checked by: Automated test
Verifies: FR-024

## 13. End-to-end reference scenarios

### SC-001: Record, track and find tasks again (TOR 4.3 demonstration)

- Actors: owner (production: Alex's Google account; UAT: owner demo identity)
- Preconditions: the allowed account is configured; there are no tasks
- Data: task A title "Write SRS", description "Task Tracker Lite"; task B title "Book UAT slot", no description
- Steps:
  1. Open the application; the sign-in page is shown. Sign in.
  2. The list shows "No tasks yet".
  3. Create task A, then task B.
  4. Change task A to "In progress", then to "Done".
  5. Sign out, then sign in again.
- Expected result: the list shows task B then task A; task B is "To do", task A is "Done", with titles and descriptions as entered. Verifies FR-001, FR-005 to FR-008, FR-014, FR-015, FR-018.

### SC-002: Refused access

- Actors: a person with a Google account that is not allowed (UAT: not-allowed demo identity)
- Preconditions: SC-001 has been run, so tasks exist, and the owner has signed out, so there is no session
- Data: none
- Steps:
  1. Open the task list without signing in.
  2. Sign in with the not-allowed account.
- Expected result: step 1 shows the sign-in page and no task data; step 2 shows "This Google account is not allowed to use Task Tracker Lite", no session starts, and the owner's tasks are unchanged. Verifies FR-016, FR-017.

### SC-003: Edit, invalid input and delete

- Actors: owner
- Preconditions: task B from SC-001 exists
- Data: new title "Book UAT slot for Monday"; an empty title
- Steps:
  1. Edit task B's title to empty and save.
  2. Edit task B's title to "Book UAT slot for Monday" and save.
  3. Delete task B and choose Cancel; delete it again and confirm.
- Expected result: step 1 is refused with a message beside the title and the task unchanged; step 2 shows the new title; after Cancel the task remains; after confirmation it is gone and stays gone after reload. Verifies FR-004, FR-010, FR-011.

## 14. Constraints, assumptions and dependencies

| Constraint or assumption | Source | If it does not hold |
| --- | --- | --- |
| Internal use by a single user, the owner | TOR 5.1, IS-005 | More users need a new project (TOR 3.2, project plan R-002) |
| Browser-based interface | TOR 5.1 | Out of TOR scope; a new project |
| No integrations with other project-management tools | TOR 5.1 | Out of TOR scope; a new project |
| Sign-in is with Google, limited to the owner's account | TEL-007, OI-007 | FR-015 to FR-020 must be revised under change control |
| Delivery context decided before the SRS: UAT on a Vercel preview deployment and release on a Vercel production deployment; Neon Postgres with separate UAT and production databases; Node 24 runtime. These are architecture inputs, not requirements of this SRS | TEL-001, OI-005, OI-006, OI-008, OI-010 | The architecture phase records the change; FR-021 and NFR-009 are checked again |
| A suitable development and hosting environment is available | TOR 5.3, project plan R-003 | Build and UAT cannot start; escalate to the owner |
| The owner is the only reviewer, approver and UAT tester | Project plan R-001 | Approvals and UAT stall until the owner is available |
| Implementation details are set in design | TOR 5.1 | n/a |

## 15. Open items and decisions

Open items (see open-items.md). Neither affects the product's behaviour, scope or acceptance criteria:

| Item | Needed by | Summary |
| --- | --- | --- |
| OI-012 | uat | The UAT walkthrough link and how to sign in there; known only once the UAT build is deployed |
| OI-013 | closure | The production deployment link; known only once the release is deployed |

Decisions this SRS relies on:

| Decision | Source | Decided by |
| --- | --- | --- |
| One user only, Alex; one provisioned account, no registration | OI-004, TEL-003, TEL-004 | U0APPROVER1 |
| Sign in with Google, only Alex's account allowed | OI-007, TEL-007 | U0APPROVER1 |
| UAT demo identities behind deployment protection; seeded simulated accounts in UAT | OI-009, OI-011, TEL-001 | U0APPROVER1 |
| Task fields, validation, statuses, transitions, list order, empty list, concurrent changes | EL-001 | U0APPROVER1 |
| Editing and deleting tasks are in scope | EL-002 | U0APPROVER1 |
| Edit and delete edges: cancel, confirmation, no undo, task deleted in another tab | EL-003 | U0APPROVER1 |
| Account set in configuration, refusal message, session end and 30-day expiry, account change, UAT identities | EL-004 | U0APPROVER1 |
| Quality requirements and the not-applicable categories | EL-005 | U0APPROVER1 |
| Deleting an already-deleted task shows "This task no longer exists"; server or storage errors change nothing, show a fixed message and keep the input, with no automatic retry | EL-006 | U0APPROVER1 |

## 16. Traceability and references

| Requirement | Source | Verification |
| --- | --- | --- |
| FR-001 | IS-001 | AC-001 |
| FR-002 | IS-001 | AC-002, AC-003 |
| FR-003 | IS-001 | AC-004 |
| FR-004 | IS-001 | AC-002, AC-003, AC-004 |
| FR-005 | IS-001, IS-003 | AC-001 |
| FR-006 | IS-002 | AC-005 |
| FR-007 | IS-002 | AC-006 |
| FR-008 | IS-003 | AC-007, AC-008 |
| FR-009 | IS-003 | AC-009 |
| FR-010 | IS-001 | AC-010, AC-011, AC-036 |
| FR-011 | IS-001 | AC-012, AC-013 |
| FR-012 | IS-001, IS-003 | AC-014 |
| FR-013 | IS-003 | AC-015, AC-035 |
| FR-014 | IS-004 | AC-016 |
| FR-015 | IS-005 | AC-017, AC-023 |
| FR-016 | IS-005 | AC-018, AC-024 |
| FR-017 | IS-005 | AC-019 |
| FR-018 | IS-005 | AC-020 |
| FR-019 | IS-005 | AC-021 |
| FR-020 | IS-005 | AC-022 |
| FR-021 | IS-005 | AC-023, AC-024, AC-025 |
| FR-022 | IS-001 | AC-033 |
| FR-023 | IS-001, IS-003, IS-004 | AC-034 |
| FR-024 | IS-001, IS-003 | AC-037 |
| NFR-001 | IS-002 | AC-026 |
| NFR-002 | IS-002 | AC-027 |
| NFR-003 | IS-002 | AC-028 |
| NFR-004 | IS-001 | AC-028 |
| NFR-005 | IS-005 | AC-029 |
| NFR-006 | IS-005 | AC-030 |
| NFR-007 | IS-004, IS-005 | AC-031 |
| NFR-008 | IS-005 | AC-032 |
| NFR-009 | IS-004 | Inspection |

The full matrix is in docs/traceability.md.

References:

| Document | Version or commit |
| --- | --- |
| Terms of Reference, docs/tor.md (TOR-001) | merge commit 5300e868e72c3c672dbb693709c1708040939fce |
| Project plan, docs/project-plan.md | merge commit 711f4ae919ee9b1e551c46ec575710af30cf6926 |
| TOR analysis, docs/tor-analysis.md | with TOR baseline 5300e868e72c3c672dbb693709c1708040939fce |
| TOR elicitation log, docs/tor-elicitation-log.md | with TOR baseline 5300e868e72c3c672dbb693709c1708040939fce |
| Plan elicitation log, docs/plan-elicitation-log.md | with plan baseline 711f4ae919ee9b1e551c46ec575710af30cf6926 |
| SRS elicitation log, docs/elicitation-log.md | this draft |
| Open-items register, open-items.md | this draft |
| Traceability matrix, docs/traceability.md | this draft |
| Reference specification structure WP-SR-RS-01; ISO/IEC/IEEE 29148 | structure only |
