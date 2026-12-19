# Task Tracker Lite — Software Requirements Specification

## 1. Document control

SRS structure: 2

| Field | Value |
| --- | --- |
| Document | Task Tracker Lite — Software Requirements Specification |
| Project id | task-tracker-c |
| Status | Draft, for independent verification and approval |
| Derived from TOR | `docs/tor.md`, Baseline ID TOR-001, merge commit 49934bec50b85ba1a37903062161d07978d4b7c0, sha256 77fab4d8df8bac30e24ca4104e0d1016fddfec7f7d9d71e500feb3bcc3678656 |
| Derived from project plan | `docs/project-plan.md`, merge commit a95b53a6e8da5653cb49fc2c30c07118f5ec9c3b, sha256 9d6b47903f01ad10c9ff82501ff5b224faf24894dcecdbd46b4dc8df80d1d218 (as recorded in `project.yaml`, `projectPlan.baseline`) |
| Owner and approver | Alex (PM, examplecorp) |
| Structure model | Follows the structure of WP-SR-RS-01 and ISO/IEC/IEEE 29148. It does not claim certified conformance. |

### Version register

| Version | Date | Change | Change request | Verification | Validation | Author |
| --- | --- | --- | --- | --- | --- | --- |
| 0.1 | 2026-11-30 | First draft | — (initial draft, before approval) | `docs/srs-verification.md`, round 1 (not accepted) | — | SRS Writer |
| 0.2 | 2026-11-30 | Revised after round-1 verification. FR-001 split into FR-001, FR-020, FR-021, FR-022. FR-018 split into FR-018 and FR-023. FR-002 widened to any request. FR-024 to FR-026 added (blank sign-in input, refused sign-in after removal, re-provisioning). NFR-002 restated (EL-006). Priorities set by the section 4 definitions. AC-007 split; AC-029 to AC-037 added. | — (before approval, no change request needed) | `docs/srs-verification.md`, round 2 (pending) | Approver review of the SRS pull request (pending) | SRS Writer |

## 2. Purpose, background and scope

Task Tracker Lite is a simple internal web application. One user, the owner, uses it to record their own tasks and track them (TOR 2.2). Today work is tracked through informal conversations and notes kept by hand, which makes a consistent view of task progress hard to keep (TOR 2.1). The product lets the user create tasks with a title and description, view tasks and their status, and update the status. Task data persists between sessions, and sign-in restricts access to that one user (IS-001 to IS-006).

This SRS states what will be built. It does not say how. The architecture and design (WP-SA-SD-01), the design prototypes and their evidence (WP-SA-PT-01), the test report, and UAT are each checked against this document. The acceptance criteria in section 12 are the detailed acceptance criteria that TOR 4.3 defers to the approved SRS.

Source labels used in this document:

| Label | Meaning |
| --- | --- |
| IS-nnn | An in-scope item of the approved TOR, section 3.1 |
| OS-nnn | An out-of-scope item of the approved TOR, section 3.2 |
| TOR 3.2 (n) | The n-th exclusion in TOR section 3.2, whose stable TOR id is OS-00n. This SRS cites exclusions in this form only, so that no exclusion id appears as a requirement source. |
| TEL-nnn | An answer recorded while the TOR was drafted (`docs/tor-elicitation-log.md`; quoted in the header of `docs/elicitation-log.md`) |
| EL-nnn | An answer recorded while this SRS was drafted (`docs/elicitation-log.md`) |
| OI-nnn | An item in the project's open-items register (`open-items.md`) |
| TOR n.n | A section of the approved TOR |

## 3. In scope and out of scope

### In scope

| Item | Source |
| --- | --- |
| Create a task with a title and an optional description | IS-001, EL-001 |
| View the list of tasks with their current status, and view one task's details | IS-002, EL-001 |
| Change a task's status among "To do", "In progress" and "Done" | IS-003, EL-002 |
| Persist tasks and their status between sessions and across deployments | IS-004, EL-004 |
| Personal internal use by exactly one user | IS-005, TEL-005 |
| Restrict access to the single user through email and password sign-in, with sign-out and inactivity expiry | IS-006, TEL-008, EL-003 |
| Provision the single account through a seed step at deploy (real in production, simulated demo identity in UAT) | IS-005, IS-006, TEL-007, TEL-008 |

### Out of scope

| Exclusion | Source |
| --- | --- |
| Access by external customers | TOR 3.2 (1) |
| Taking payments of any kind | TOR 3.2 (2) |
| Connections to third-party project-management tools | TOR 3.2 (3), TOR 5.1 |
| Analytics beyond the task list and status | TOR 3.2 (4) |
| Native apps for phones or tablets | TOR 3.2 (5) |
| More than one user, and giving tasks to other people | TOR 3.2 (6) |
| Editing a task's title or description after creation | EL-001 |
| Deleting a task | EL-001 |
| Self-registration of accounts | TEL-008, OI-011 |
| Changing or resetting the password, and disabling or removing the account, from within the application | EL-003 |
| A separate "disabled" account state (disabling means removal, EL-006) | EL-006 |
| Changing the account email | EL-006 |
| Sign-in lockout after failed attempts | EL-003 |
| Conflict warning when the same task is changed in two places | EL-002 |

## 4. Definitions

| Term | Meaning | Source |
| --- | --- | --- |
| Task | A work item recorded by the user. It has a title, an optional description, a status, and a creation date and time. | IS-001, EL-001 |
| Title | Required task text, 1 to 200 characters after leading and trailing spaces are removed | EL-001 |
| Description | Optional task text, at most 2000 characters | EL-001 |
| Status | The task's progress. Exactly one of "To do", "In progress" or "Done". | IS-003, EL-002 |
| To do | The status of a task whose work has not started. Every new task starts with this status. | EL-002 |
| In progress | The status of a task whose work has started but is not finished | EL-002 |
| Done | The status of a task whose work is finished. A Done task can be reopened. | EL-002 |
| User | The single person who uses the application: Alex (PM, examplecorp) | IS-005, TEL-003, OI-004 |
| Visitor | Anyone who sends a request to the application without being signed in | IS-006, EL-003 |
| Operator | The person who runs the provisioning step at deploy and triggers the production deployment. This is Alex, acting outside the application. | TEL-009, OI-002, EL-003 |
| Provisioning step | The seed step run at deploy. It creates the single account if it does not exist, sets or changes its password, or removes the account. It never changes the account email and never changes tasks. | TEL-008, OI-011, EL-003, EL-006 |
| Account removal | The operator deletes the account through the provisioning step. This is the only way to disable the account. | EL-003, EL-006 |
| Demo identity | The one seeded, simulated account used on the UAT environment, which sits behind deployment protection | TEL-007, OI-009 |
| Session | The period in which the user is signed in. It starts with a successful sign-in and ends at sign-out or on inactivity expiry. | IS-006, EL-003 |
| Inactivity expiry | The session ends when 8 hours pass with no request from the user to the application | EL-003 |
| Phone-width browser window | A browser window as wide as a typical phone screen held in portrait, on the tester's own phone. No pixel width is fixed. | EL-004, EL-006 |
| UAT environment | The protected preview environment where the user carries out acceptance testing | OI-008, OI-003 |
| Production | The released environment, used with the real account | OI-010 |
| Must | Priority: the requirement is a capability or restriction that a TOR in-scope item states directly | srs-structure guideline |
| Should | Priority: the requirement's specific content (a value, a rule, a message, or an exclusion) comes from an owner decision (EL-nnn, TEL-nnn or OI-nnn), not from the TOR text. It is a proposed decision in principle, and binding once approved. Every Should requirement in this version has been approved by the owner. | srs-structure guideline |
| Approved | Requirement status: supported by the TOR or by an approved person's decision | srs-structure guideline |
| Proposed | Requirement status: awaiting a person's decision. No requirement in this version has this status. | srs-structure guideline |
| Withdrawn | Requirement status: removed through a change request. Its id is never reused. No requirement in this version has this status. | srs-structure guideline |
| Severity levels | This document uses no severity levels | — |

## 5. Users, actors and responsibilities

Users: single

| User | Account | What they do |
| --- | --- | --- |
| Alex (PM, examplecorp), production | Yes. Internal, real (email and password, created by the provisioning step) | Signs in, creates tasks, views tasks, changes task status, signs out |
| Alex (PM, examplecorp), UAT | Yes. Internal, simulated (the seeded demo identity behind deployment protection) | Carries out UAT with the same actions as in production |
| Operator (Alex, acting outside the application) | No application account of its own. Runs the provisioning step. | Creates the single account, changes its password, or removes it through the provisioning step at deploy, and triggers the production deployment |
| Visitor (anyone not signed in) | No | Can reach only the sign-in page |

The application has no roles. Every signed-in session belongs to the single user (OI-004).

## 6. Account lifecycle and access control

- **Created:** the provisioning step at deploy creates the single account if it does not exist (FR-001). In production it is a real account with an email and a password. In UAT it is one simulated demo identity (FR-021). There is no self-registration (FR-020).
- **Made usable:** the account can be used as soon as the provisioning step has run. On UAT the application can be reached only through deployment protection (FR-022).
- **Given a role:** not applicable. There is one user and there are no roles (OI-004).
- **Changed:** the operator changes the password only through the provisioning step. The account email cannot be changed. The application offers no password change or reset (FR-007).
- **Disabled or removed:** there is no separate disabled state. To disable the account, the operator removes it through the provisioning step (FR-007, EL-006). After removal, sign-in with the old credentials is refused with the generic message (FR-025). Tasks are not removed (FR-023). If the provisioning step creates the account again, the existing tasks are available again (FR-026).
- **Session start:** a session starts when the user signs in with the correct email and password (FR-003). Wrong, empty or blank credentials start no session (FR-004, FR-024).
- **Session end:** a session ends when the user signs out (FR-005) or after 8 hours of inactivity (FR-006). After that, any request shows the sign-in page (FR-002). Input that was not saved is not kept.
- **Refused access:** a visitor sees no task data and cannot create or change anything (FR-002).

## 7. Permission matrix

| Action | User (signed in) | Visitor (not signed in) | Operator (provisioning step, outside the application) | Source |
| --- | --- | --- | --- | --- |
| View the task list | Yes | No | No | IS-002, IS-006 |
| View a task's details | Yes | No | No | IS-002, IS-006 |
| Create a task | Yes | No | No | IS-001, IS-006 |
| Change a task's status | Yes | No | No | IS-003, IS-006 |
| Sign out | Yes | No | No | IS-006, EL-003 |
| Edit a task's title or description | No | No | No | EL-001 |
| Delete a task | No | No | No | EL-001 |
| Register an account | No | No | No | TEL-008, OI-011 |
| Create the account | No | No | Yes | TEL-008, OI-011 |
| Change the account's password | No | No | Yes | EL-003 |
| Change the account's email | No | No | No | EL-006 |
| Remove (disable) the account | No | No | Yes | EL-003, EL-006 |

A refused action shows the sign-in page to a visitor and changes nothing (FR-002). The application offers the user no control for an action marked No.

## 8. System context and external interfaces

```mermaid
flowchart LR
    U["User (Alex)"] -- "web browser" --> APP["Task Tracker Lite"]
    V["Visitor (not signed in)"] -- "web browser: sign-in page only" --> APP
    OP["Operator (Alex)"] -- "provisioning step at deploy" --> APP
    APP -- "stores and reads tasks and the account" --> DS["Data store (chosen in architecture, OI-006)"]
    HOST["Hosting platform: UAT preview with deployment protection; production"] -. "hosts" .- APP
```

| External party | Interface | Source |
| --- | --- | --- |
| User (Alex) | Web interface in a desktop browser or a phone-width browser window (NFR-001, NFR-002), over HTTPS (NFR-003) | IS-005, TOR 5.1, EL-004 |
| Visitor | The sign-in page only (FR-002) | IS-006, EL-003 |
| Operator (Alex) | The provisioning step at deploy, which creates the account, changes its password or removes it (FR-001, FR-007) | TEL-008, OI-011, EL-003, EL-006 |
| Hosting platform | A Vercel preview deployment for UAT, behind deployment protection, and a Vercel production deployment for the release | OI-008, OI-009, OI-010 |
| Data store | Persistent storage for tasks and the account. The choice is made in architecture (OI-006). | IS-004, OI-006 |

There are no integrations with project-management or other third-party systems (TOR 5.1).

## 9. Behaviour and interaction diagrams

### 9.1 Task status (state diagram)

```mermaid
stateDiagram-v2
    state "To do" as ToDo
    state "In progress" as InProgress
    state "Done" as Done
    [*] --> ToDo : user creates task
    ToDo --> InProgress : user changes status
    ToDo --> Done : user changes status
    InProgress --> ToDo : user changes status
    InProgress --> Done : user changes status
    Done --> ToDo : user changes status (reopen)
    Done --> InProgress : user changes status (reopen)
    ToDo --> ToDo : same status selected - no change
    InProgress --> InProgress : same status selected - no change
    Done --> Done : same status selected - no change
```

Shows: FR-008, FR-014, FR-015, FR-016

A task is never deleted (EL-001), so there is no final state.

### 9.2 Session (state diagram)

```mermaid
stateDiagram-v2
    state "Not signed in" as Out
    state "Signed in" as In
    [*] --> Out
    Out --> Out : any request - sign-in page shown, nothing changes
    Out --> Out : wrong, empty or blank email or password - generic message
    Out --> In : correct email and password
    In --> Out : user signs out
    In --> Out : 8 hours with no request (inactivity expiry)
```

Shows: FR-002, FR-003, FR-004, FR-005, FR-006, FR-024

### 9.3 Single account (state diagram)

```mermaid
stateDiagram-v2
    state "Not provisioned" as None
    state "Active" as Active
    state "Removed" as Removed
    [*] --> None
    None --> Active : operator runs provisioning step
    Active --> Active : operator changes password through provisioning step
    Active --> Removed : operator removes (disables) account through provisioning step
    Removed --> Removed : sign-in attempt - generic message, no session
    Removed --> Active : provisioning step creates the account again - tasks still present
```

Shows: FR-001, FR-007, FR-025, FR-026

### 9.4 Create a task (flow)

```mermaid
flowchart TD
    A["User opens the create-task form"] --> B["User enters title and optional description and submits"]
    B --> C{"Title 1 to 200 characters after trimming, and description at most 2000?"}
    C -- "No" --> D["Message next to the failing field; input kept; nothing saved"]
    D --> B
    C -- "Yes" --> E{"Save succeeds?"}
    E -- "No" --> F["'Could not save. Please try again.'; input kept; nothing stored"]
    F --> B
    E -- "Yes" --> G["Task stored with status To do and creation date; shown in the list"]
```

Shows: FR-008, FR-009, FR-010, FR-019

### 9.5 View tasks (flow)

```mermaid
flowchart TD
    A["Signed-in user opens the task list"] --> B{"Any tasks?"}
    B -- "No" --> C["'No tasks yet' with a link to create a task"]
    B -- "Yes" --> D["All tasks, newest first, each with title and status"]
    D --> E["User selects a task"]
    E --> F["Title, description, status and creation date shown"]
```

Shows: FR-011, FR-012, FR-013

### 9.6 Change a task's status (flow)

```mermaid
flowchart TD
    A["User selects a new status for a task"] --> B{"Same as the current status?"}
    B -- "Yes" --> C["Nothing changes"]
    B -- "No" --> D{"Save succeeds?"}
    D -- "No" --> E["'Could not save. Please try again.'; selection kept; stored status unchanged"]
    D -- "Yes" --> F["New status stored and shown; the last save wins"]
```

Shows: FR-015, FR-016, FR-017, FR-019

## 10. Functional requirements

### 10.1 Access and the single account

### FR-001

The application shall have exactly one user account. That account shall be created only by the provisioning step at deploy, which creates it if it does not already exist.

Category: Access and account
Source: IS-005, IS-006, TEL-008
Priority: Must
Verification: AC-001
Status: Approved
Depends on: OI-011, FR-020, FR-021
Account provisioning: seed/provisioning step run at deploy by the operator; no self-registration
Account type: both

### FR-002

When a visitor who is not signed in sends any request other than for the sign-in page or a sign-in submission, including a page request, a task creation or a status change, the application shall show the sign-in page, show no task data, and create or change nothing.

Category: Access and account
Source: IS-006, EL-003
Priority: Must
Verification: AC-002, AC-029, AC-030
Status: Approved

### FR-003

When the user submits the correct email and password on the sign-in page, the application shall start a session and show the task list.

Category: Access and account
Source: IS-006, TEL-008
Priority: Must
Verification: AC-003
Status: Approved

### FR-004

When the email or the password submitted on the sign-in page is wrong, the application shall show the message "Email or password is incorrect" without saying which part was wrong. It shall start no session, change no data, and shall not lock the account.

Category: Access and account
Source: IS-006, EL-003
Priority: Should
Verification: AC-004
Status: Approved

### FR-005

The application shall offer a "Sign out" action to the signed-in user. Using it shall end the session and show the sign-in page.

Category: Access and account
Source: IS-006, EL-003
Priority: Should
Verification: AC-005
Status: Approved

### FR-006

The application shall end a session after 8 hours with no request from the user. The next request shall show the sign-in page, and input that was not saved shall not be kept.

Category: Access and account
Source: IS-006, EL-003
Priority: Should
Verification: AC-006
Status: Approved

### FR-007

The application shall offer no password change or reset, no email change, and no action to disable or remove the account. The operator shall change the account's password, or remove the account, only through the provisioning step at deploy. Removing the account is the only way to disable it.

Category: Access and account
Source: IS-006, EL-003, EL-006
Priority: Should
Verification: AC-007, AC-031, AC-032
Status: Approved
Depends on: FR-001

### FR-020

The application shall offer no way to register or self-create an account.

Category: Access and account
Source: IS-006, TEL-008
Priority: Should
Verification: AC-035
Status: Approved
Depends on: OI-011

### FR-021

In production the single account shall be a real account that signs in with the user's email and password. On the UAT environment the single account shall be one seeded, simulated demo identity.

Category: Access and account
Source: IS-005, IS-006, TEL-007, TEL-008
Priority: Should
Verification: AC-036
Status: Approved
Depends on: OI-007, OI-009, OI-011

### FR-022

On the UAT environment the application shall be reachable only after the deployment protection has been passed.

Category: Access and account
Source: IS-006, TEL-007
Priority: Should
Verification: AC-037
Status: Approved
Depends on: OI-009

### FR-024

When the sign-in form is submitted with the email or the password empty or made only of spaces, the application shall show "Email or password is incorrect" and start no session.

Category: Access and account
Source: IS-006, EL-006
Priority: Should
Verification: AC-034
Status: Approved

### FR-025

After the operator has removed the account, a sign-in with the removed account's credentials shall show "Email or password is incorrect" and start no session.

Category: Access and account
Source: IS-006, EL-006
Priority: Should
Verification: AC-032
Status: Approved
Depends on: FR-007

### FR-026

When the provisioning step runs after the account has been removed, it shall create the account again. After sign-in, every existing task shall be available with its latest saved status.

Category: Access and account
Source: IS-004, IS-006, EL-006
Priority: Should
Verification: AC-033
Status: Approved
Depends on: FR-001, FR-023

### 10.2 Task creation

### FR-008

The application shall let the signed-in user create a task with a title and an optional description. The application shall store the new task with the status "To do" and its creation date and time.

Category: Task creation
Source: IS-001, EL-001, EL-002
Priority: Must
Verification: AC-008
Status: Approved

### FR-009

The application shall accept a title only if it has 1 to 200 characters after leading and trailing spaces are removed. When the title fails this check, the application shall show a message next to the title field, keep what the user typed, and save nothing.

Category: Task creation
Source: IS-001, EL-001
Priority: Should
Verification: AC-009, AC-010
Status: Approved

### FR-010

The application shall accept an empty description or one of at most 2000 characters. When the description is longer, the application shall show a message next to the description field, keep what the user typed, and save nothing.

Category: Task creation
Source: IS-001, EL-001
Priority: Should
Verification: AC-011
Status: Approved

### 10.3 Task viewing

### FR-011

The application shall show the signed-in user a task list that contains every task, each with its title and current status, ordered by creation date and time with the newest first.

Category: Task viewing
Source: IS-002, EL-001
Priority: Must
Verification: AC-012
Status: Approved

### FR-012

When there are no tasks, the task list shall show the text "No tasks yet" and a link to create a task.

Category: Task viewing
Source: IS-002, EL-001
Priority: Should
Verification: AC-013
Status: Approved

### FR-013

When the user selects a task in the list, the application shall show that task's title, description, status and creation date.

Category: Task viewing
Source: IS-002, EL-001
Priority: Must
Verification: AC-014
Status: Approved

### 10.4 Task status

### FR-014

A task's status shall always be exactly one of "To do", "In progress" or "Done". The application shall offer only these three values.

Category: Task status
Source: IS-003, EL-002
Priority: Should
Verification: AC-015
Status: Approved

### FR-015

The application shall let the signed-in user change a task's status from any of the three statuses to either of the other two, including from "Done" back to "To do" or "In progress". It shall store and show the new status.

Category: Task status
Source: IS-003, EL-002
Priority: Must
Verification: AC-016
Status: Approved
Depends on: FR-014

### FR-016

When the user selects the status a task already has, the application shall change nothing.

Category: Task status
Source: IS-003, EL-002
Priority: Should
Verification: AC-017
Status: Approved

### FR-017

When the same task's status is changed in two browser tabs or windows, the application shall keep the status from the last save, without a conflict warning.

Category: Task status
Source: IS-003, EL-002
Priority: Should
Verification: AC-018
Status: Approved

### 10.5 Persistence

### FR-018

The application shall keep every created task and its latest saved status after sign-out, session expiry, closing the browser, and redeployment.

Category: Persistence
Source: IS-004, EL-004
Priority: Must
Verification: AC-019, AC-020
Status: Approved
Depends on: OI-006

### FR-023

The provisioning step shall not remove or change any task, whether it creates the account, changes its password, or removes it.

Category: Persistence
Source: IS-004, EL-004, EL-006
Priority: Should
Verification: AC-020, AC-033
Status: Approved

### FR-019

When saving a new task or a status change fails, the application shall show "Could not save. Please try again.", keep the user's input or selection on screen, and shall not show the task or the change as saved. It shall store no part of the failed change.

Category: Persistence
Source: IS-001, IS-003, IS-004, EL-005
Priority: Should
Verification: AC-021, AC-022
Status: Approved

## 11. Non-functional requirements

| Category | Decision | Reference or reason |
| --- | --- | --- |
| Performance | Not applicable | The single-user internal tool has no response-time target. The owner decided this (EL-004). |
| Capacity and scalability | Not applicable | There is one user (IS-005) and no capacity target was set (EL-004). |
| Availability | Not applicable | Internal tool with no service-level agreement (EL-004) |
| Reliability | Specified | FR-017 (last save wins), FR-019 (failed saves store nothing partial) |
| Security | Specified | NFR-003, NFR-004 |
| Authentication and authorization | Specified | FR-001 to FR-007, FR-020 to FR-022, FR-024, FR-025; permission matrix in section 7 |
| Privacy and data protection | Specified | NFR-006 |
| Usability and accessibility | Specified | NFR-002. Formal accessibility conformance is not applicable by the owner's decision (EL-004). |
| Browser and device compatibility | Specified | NFR-001, NFR-002. Native mobile apps are excluded (TOR 3.2 (5)). |
| Data retention and recovery | Specified | NFR-005 sets retention. For recovery, the owner decided to rely on any backup the chosen data store provides, with no recovery-point or recovery-time target (EL-004). The data store is chosen in architecture (OI-006). |
| Logging and monitoring | Not applicable | Logging is limited to what the hosting platform provides, and the application has no logging requirement of its own (EL-004). |
| Maintainability and operational support | Specified | The operator's support tasks (creating the account, changing its password, removing it) are FR-001, FR-007 and FR-026. No other maintainability requirement was set. The TOR defers technical details to design (TOR 5.1). |

### NFR-001

The application shall support all functions in section 10 in the current versions of Chrome, Edge, Firefox and Safari on desktop.

Category: Browser and device compatibility
Source: IS-005, EL-004
Priority: Should
Verification: AC-023
Status: Approved

### NFR-002

In a phone-width browser window (section 4), the user shall be able to complete each of these without scrolling sideways: sign in, create a task, view the list, view a task's details, change a status, and sign out.

Category: Usability and accessibility
Source: IS-005, EL-004, EL-006
Priority: Should
Verification: AC-024
Status: Approved

### NFR-003

The application shall serve all pages and data only over HTTPS.

Category: Security
Source: IS-006, EL-004
Priority: Should
Verification: AC-025
Status: Approved

### NFR-004

The application shall store the account password only as a salted hash and never in plain text.

Category: Security
Source: IS-006, EL-004
Priority: Should
Verification: AC-026
Status: Approved

### NFR-005

The application shall keep tasks for as long as the application is in service. It shall not delete or expire task data automatically.

Category: Data retention and recovery
Source: IS-004, EL-004
Priority: Should
Verification: AC-027
Status: Approved

### NFR-006

The application shall store no personal data other than the account email address.

Category: Privacy and data protection
Source: IS-005, EL-004
Priority: Should
Verification: AC-028
Status: Approved

### NFR-007

The application shall be built as a React 19 single-page application using Redux Toolkit for its state, and shall store tasks and the account in a MongoDB 8 database.

Category: Maintainability
Source: IS-004
Priority: Should
Verification: AC-038
Status: Approved

## 12. Acceptance criteria and verification

Each criterion names its method. UAT is run by Alex on the UAT environment (OI-003).

### AC-001

Method: Test. Given the provisioning step has run for an environment where no account existed, When the user signs in with the provisioned credentials, Then sign-in succeeds; and When the provisioning step runs again, Then there is still exactly one account and the same credentials still work.

Verifies: FR-001

### AC-002

Method: Test. Given no one is signed in, When a visitor opens the task list address or a task detail address directly, Then the sign-in page is shown and no task title, description or status appears.

Verifies: FR-002

### AC-003

Method: Test. Given the user is not signed in, When they submit the correct email and password, Then a session starts and the task list is shown.

Verifies: FR-003

### AC-004

Method: Test. Given the user is not signed in, When they submit a correct email with a wrong password, and then a wrong email with any password, Then each attempt shows "Email or password is incorrect", no session starts and no data changes; and When they then submit the correct email and password, Then sign-in succeeds (no lockout).

Verifies: FR-004

### AC-005

Method: Test. Given the user is signed in, When they choose "Sign out", Then the sign-in page is shown; and When they then open the task list address, Then the sign-in page is shown instead.

Verifies: FR-005

### AC-006

Method: Test. Given the user is signed in and has typed a title into the create-task form without submitting it, When 8 hours pass with no request and they then submit or open any page, Then the sign-in page is shown, the typed title is not saved, and after signing in again it does not appear in the list.

Verifies: FR-006

### AC-007

Method: Test. Given the user is signed in, When they look through every page of the application, Then no password change, password reset, email change, disable account or remove account action is offered.

Verifies: FR-007

### AC-008

Method: Test. Given the user is signed in, When they create a task with title "Prepare report" and description "Q4 figures", Then the task appears in the list with status "To do", and its detail shows that description and its creation date.

Verifies: FR-008

### AC-009

Method: Test. Given the create-task form, When the user submits with an empty title or a title of only spaces, Then a message appears next to the title field, the typed text stays in the form, and no task is added to the list.

Verifies: FR-009

### AC-010

Method: Test. Given the create-task form, When the user submits a title of 201 characters, Then a message appears next to the title field and no task is saved; and When they submit a title of exactly 200 characters, or one of 1 character, Then the task is saved.

Verifies: FR-009

### AC-011

Method: Test. Given the create-task form with a valid title, When the user submits a description of 2001 characters, Then a message appears next to the description field, the typed text stays, and no task is saved; and When they submit an empty description, or one of exactly 2000 characters, Then the task is saved.

Verifies: FR-010

### AC-012

Method: Test. Given three tasks created in the order A, B, C with different statuses, When the user opens the task list, Then it shows C, B, A in that order, each with its title and current status.

Verifies: FR-011

### AC-013

Method: Test. Given there are no tasks, When the user opens the task list, Then it shows "No tasks yet" and a link that opens the create-task form.

Verifies: FR-012

### AC-014

Method: Test. Given a task exists, When the user selects it in the list, Then its title, description, status and creation date are shown.

Verifies: FR-013

### AC-015

Method: Test. Given a task exists, When the user opens the status choice for it, Then exactly "To do", "In progress" and "Done" are offered and no other value.

Verifies: FR-014

### AC-016

Method: Test. Given a task with status "To do", When the user changes it to "In progress", then to "Done", then back to "To do", and then directly to "Done", Then after each change the new status is shown in the list and in the detail.

Verifies: FR-015

### AC-017

Method: Test. Given a task with status "In progress", When the user selects "In progress" again, Then the status stays "In progress" and nothing else about the task changes.

Verifies: FR-016

### AC-018

Method: Test. Given a task with status "To do" is open in two browser tabs, When the user sets it to "In progress" in the first tab and then to "Done" in the second tab, Then after reloading either tab the status is "Done" and no conflict warning was shown.

Verifies: FR-017

### AC-019

Method: Test. Given the user has created tasks and changed a status, When they sign out, close the browser, open it again and sign in, Then every task is listed with its latest saved status.

Verifies: FR-018

### AC-020

Method: Demonstration on the UAT environment. Given tasks exist, When the application is redeployed and the provisioning step runs again, Then after sign-in every task is still listed with its latest saved status.

Verifies: FR-018, FR-023

### AC-021

Method: Test. Given saving is made to fail (for example, the data store is unreachable in a test environment), When the user submits a valid new task, Then "Could not save. Please try again." is shown, the title and description stay in the form, and after saving is restored the task does not appear in the list.

Verifies: FR-019

### AC-022

Method: Test. Given saving is made to fail, When the user changes a task's status from "To do" to "Done", Then "Could not save. Please try again." is shown, and after saving is restored and the page is reloaded the stored status is still "To do".

Verifies: FR-019

### AC-023

Method: Test. Given the current versions of Chrome, Edge, Firefox and Safari on desktop, When AC-003, AC-008, AC-012, AC-016 and AC-005 are run in each, Then each passes.

Verifies: NFR-001

### AC-024

Method: Demonstration. Given the tester's own phone with its browser in portrait, When the user signs in, creates a task, views the list, views the task's details, changes its status, and signs out, Then each step can be completed without scrolling sideways.

Verifies: NFR-002

### AC-025

Method: Inspection. Given the UAT and production addresses, When pages and data are loaded, Then every response is delivered over HTTPS.

Verifies: NFR-003

### AC-026

Method: Inspection. Given the provisioned account, When the stored account record is inspected, Then the password is held only as a salted hash and the plain password appears nowhere in stored data.

Verifies: NFR-004

### AC-027

Method: Inspection. Given the design and configuration of data storage, When they are inspected, Then no automatic deletion or expiry of task data exists.

Verifies: NFR-005

### AC-028

Method: Inspection. Given the stored data, When it is inspected, Then the only personal data present is the account email address.

Verifies: NFR-006

### AC-029

Method: Test. Given no one is signed in and the task list holds N tasks, When a visitor sends a task-creation request directly to the application (not through the signed-in form), Then the sign-in page or a sign-in redirect is the response, and after the user signs in the list still holds exactly N tasks.

Verifies: FR-002

### AC-030

Method: Test. Given no one is signed in and a task has status "To do", When a visitor sends a status-change request for that task to "Done" directly to the application, Then the sign-in page or a sign-in redirect is the response, and after the user signs in the task's status is still "To do".

Verifies: FR-002

### AC-031

Method: Demonstration. Given the operator changes the password through the provisioning step and redeploys, When the user signs in with the old password, Then "Email or password is incorrect" is shown and no session starts; and When they sign in with the new password, Then sign-in succeeds.

Verifies: FR-007

### AC-032

Method: Demonstration. Given the operator removes the account through the provisioning step and redeploys, When anyone signs in with the removed account's old email and password, Then "Email or password is incorrect" is shown and no session starts.

Verifies: FR-007, FR-025

### AC-033

Method: Demonstration. Given tasks existed before the account was removed (AC-032), When the operator runs the provisioning step to create the account again and the user signs in, Then sign-in succeeds and every earlier task is listed with its latest saved status.

Verifies: FR-026, FR-023

### AC-034

Method: Test. Given the sign-in page, When the user submits with the email empty, then with the password empty, then with each made only of spaces, Then each attempt shows "Email or password is incorrect" and no session starts.

Verifies: FR-024

### AC-035

Method: Test. Given the application in UAT and in production, When the sign-in page and every other page reachable without signing in are examined, Then no registration or account-creation function is offered.

Verifies: FR-020

### AC-036

Method: Demonstration. Given production and UAT are both deployed, When the user signs in to production with the real email and password, and to UAT with the demo identity, Then each sign-in succeeds; and When the demo identity's credentials are tried in production, Then "Email or password is incorrect" is shown.

Verifies: FR-021

### AC-037

Method: Test. Given the UAT address, When it is opened in a browser that has not passed deployment protection, Then the application's sign-in page is not shown; and When deployment protection is passed, Then the sign-in page is shown.

Verifies: FR-022

### AC-038

Method: Inspection. Given the application's source and deployment configuration, When they are inspected, Then the user interface is a React 19 single-page application using Redux Toolkit, and tasks and the account are stored in MongoDB 8.

Verifies: NFR-007

## 13. End-to-end reference scenarios

### SC-01 UAT acceptance walkthrough (TOR 4.3)

- Actors: Alex, as the user, on the UAT environment
- Preconditions: the UAT deployment has run the provisioning step, so the demo identity exists and there are no tasks. Alex has passed deployment protection.
- Data: task A, title "Prepare report", description "Q4 figures". Task B, title "Book venue", no description.
- Steps:
  1. Open the task list address without signing in. The sign-in page is shown (FR-002).
  2. Sign in with a wrong password. "Email or password is incorrect" is shown (FR-004).
  3. Sign in with the demo identity. The task list shows "No tasks yet" (FR-003, FR-012).
  4. Submit the create form with an empty title. A message appears and nothing is saved (FR-009).
  5. Create task A, then task B. The list shows B, then A, both "To do" (FR-008, FR-011).
  6. Open task A. The title, description, status and creation date are shown (FR-013).
  7. Change task A to "In progress", then to "Done" (FR-015).
  8. Sign out (FR-005). Sign in again.
- Expected result: the list shows B "To do" and A "Done". This demonstrates task creation, viewing, and status updates with persisted data (TOR 4.3; FR-018).

### SC-02 Production first use

- Actors: the operator and the user (both Alex), in production
- Preconditions: production is deployed and the provisioning step has created the real account.
- Data: the real email and password set by the provisioning step. One task, title "First task".
- Steps:
  1. Sign in with the real email and password (FR-001, FR-003, FR-021).
  2. Create "First task" (FR-008).
  3. The operator redeploys production, and the provisioning step runs again.
  4. Sign in again.
- Expected result: "First task" is still listed with status "To do" (FR-018, FR-023). All traffic is over HTTPS (NFR-003).

## 14. Constraints, assumptions and dependencies

| Constraint or assumption | Source | If it does not hold |
| --- | --- | --- |
| The application is for internal use only | TOR 5.1, TOR 3.2 (1) | External access would be a new project (the TOR is never changed) |
| The interface is browser-based; there are no native apps | TOR 5.1, TOR 3.2 (5) | Out of scope; a new project |
| No external project-management integrations | TOR 5.1, TOR 3.2 (3) | Out of scope; a new project |
| Technical implementation details are set in later design work | TOR 5.1 | — |
| UAT is hosted on a Vercel preview deployment behind deployment protection, and production on a Vercel production deployment | OI-008, OI-009, OI-010 | Hosting would need a new decision. FR-022 depends on deployment protection for UAT. |
| The project has access to a suitable development and hosting environment | TOR 5.3, plan R-003 | Delivery is blocked until access is available |
| Exactly one user. The approved TOR accepted the single-user change from the upload at Gate 1. | IS-005, TEL-003, TEL-004, OI-004 | Multiple users are excluded (TOR 3.2 (6)). A change would be a new project (plan R-001). |
| A data store that keeps data across sessions and deployments is chosen in architecture | IS-004, OI-006 | FR-018, FR-023 and NFR-005 cannot be met |
| Recovery relies on any backup the chosen data store provides | EL-004 | Data loss cannot be recovered. A recovery target would need a change request. |
| One person is the user, operator, UAT performer and approver | Plan R-004, OI-002, OI-003 | Progress is limited by that person's availability |

## 15. Open items and decisions

The open-items register is `open-items.md`. No item needed by the SRS gate is open.

Still open (none affects behaviour, scope or acceptance):

| Item | Needed by | Why it can wait |
| --- | --- | --- |
| OI-005 Runtime and version (proposed: Node 24) | architecture | A technology choice. This SRS does not depend on it (TOR 5.1). |
| OI-006 Where data is stored in UAT and production | architecture | The required behaviour is fixed by FR-018, FR-019, FR-023 and NFR-005. Only the storage choice remains (plan R-002). |

Decided:

| Decision | Recorded in |
| --- | --- |
| One user, no roles, no assignment | OI-004, TEL-003 to TEL-005 |
| Production sign-in with email and password | OI-007, TEL-008 |
| UAT demo identity behind deployment protection | OI-009, TEL-007 |
| Account provisioning by a seed step at deploy; no self-registration | OI-011, TEL-008 |
| Hosting on Vercel preview (UAT) and Vercel production | OI-008, OI-010, TEL-006 |
| Operator and UAT performer is Alex | OI-002, OI-003, TEL-009 |
| Task fields and validation, no edit or delete, list order, empty list and detail | EL-001 |
| Status set, any-to-any transitions, last save wins | EL-002 |
| Unauthenticated access, sign-in failure, sign-out, 8-hour inactivity expiry, account changes only through provisioning | EL-003 |
| Non-functional decisions: retention, recovery, browsers, HTTPS, password hashing, privacy, the categories not applicable | EL-004 |
| Behaviour when a save fails | EL-005 |
| Disabling means removal; refused sign-in after removal; re-provisioning; password-only change; blank sign-in input; meaning of phone-width usability | EL-006 |

## 16. Traceability and references

The full matrix is in `docs/traceability.md`.

| Requirement | Source | Verification |
| --- | --- | --- |
| FR-001 | IS-005, IS-006, TEL-008 | AC-001 |
| FR-002 | IS-006, EL-003 | AC-002, AC-029, AC-030 |
| FR-003 | IS-006, TEL-008 | AC-003 |
| FR-004 | IS-006, EL-003 | AC-004 |
| FR-005 | IS-006, EL-003 | AC-005 |
| FR-006 | IS-006, EL-003 | AC-006 |
| FR-007 | IS-006, EL-003, EL-006 | AC-007, AC-031, AC-032 |
| FR-008 | IS-001, EL-001, EL-002 | AC-008 |
| FR-009 | IS-001, EL-001 | AC-009, AC-010 |
| FR-010 | IS-001, EL-001 | AC-011 |
| FR-011 | IS-002, EL-001 | AC-012 |
| FR-012 | IS-002, EL-001 | AC-013 |
| FR-013 | IS-002, EL-001 | AC-014 |
| FR-014 | IS-003, EL-002 | AC-015 |
| FR-015 | IS-003, EL-002 | AC-016 |
| FR-016 | IS-003, EL-002 | AC-017 |
| FR-017 | IS-003, EL-002 | AC-018 |
| FR-018 | IS-004, EL-004 | AC-019, AC-020 |
| FR-019 | IS-001, IS-003, IS-004, EL-005 | AC-021, AC-022 |
| FR-020 | IS-006, TEL-008 | AC-035 |
| FR-021 | IS-005, IS-006, TEL-007, TEL-008 | AC-036 |
| FR-022 | IS-006, TEL-007 | AC-037 |
| FR-023 | IS-004, EL-004, EL-006 | AC-020, AC-033 |
| FR-024 | IS-006, EL-006 | AC-034 |
| FR-025 | IS-006, EL-006 | AC-032 |
| FR-026 | IS-004, IS-006, EL-006 | AC-033 |
| NFR-001 | IS-005, EL-004 | AC-023 |
| NFR-002 | IS-005, EL-004, EL-006 | AC-024 |
| NFR-003 | IS-006, EL-004 | AC-025 |
| NFR-004 | IS-006, EL-004 | AC-026 |
| NFR-005 | IS-004, EL-004 | AC-027 |
| NFR-006 | IS-005, EL-004 | AC-028 |
| NFR-007 | IS-004 | AC-038 |

References:

| Document | Version or commit |
| --- | --- |
| Task Tracker Lite — Terms of Reference (`docs/tor.md`) | TOR-001, merge commit 49934bec50b85ba1a37903062161d07978d4b7c0 |
| Project Plan — Task Tracker Lite (`docs/project-plan.md`) | merge commit a95b53a6e8da5653cb49fc2c30c07118f5ec9c3b |
| TOR elicitation log (`docs/tor-elicitation-log.md`) | as of TOR merge commit 49934bec50b85ba1a37903062161d07978d4b7c0; the entries cited here are quoted in `docs/elicitation-log.md` |
| SRS elicitation log (`docs/elicitation-log.md`) | this draft |
| Open-items register (`open-items.md`) | this draft |
| Traceability matrix (`docs/traceability.md`) | this draft |
| Reference specification WP-SR-RS-01; ISO/IEC/IEEE 29148 | Structure model only; no conformance claimed |
