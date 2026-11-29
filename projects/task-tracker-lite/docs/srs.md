# Software Requirements Specification: Task Tracker Lite

- Project: task-tracker-lite (TOR project id TOR-001)
- TOR baseline: docs/tor.md, merge commit 76d5896efd8dc1ebedd241f2d560c6abde86698c
- TOR sha256: e6535bf6ed562ab6afc07e7bca60b70606e38c3f5521e0aa3954082b575e187a
- Project plan baseline: merge commit 6fc80f12a8c257c7c7862ff6c12678ebcb6b6c5a
- Elicitation: docs/elicitation-log.md (EL-001 to EL-004)

## Introduction

### 1.1 Purpose

This document specifies what Task Tracker Lite shall do. It elaborates the frozen TOR (TOR-001) into verifiable requirements for later design, prototyping and acceptance. It does not change the TOR.

### 1.2 Intent

Task Tracker Lite is a simple internal web application for recording and tracking team tasks (TOR 2.2).

### 1.3 Boundaries

The specification covers the in-scope items IS-001 to IS-006 of the TOR. Items the TOR places out of scope are not specified here. Technical implementation details are left to subsequent design work (TOR 5.1).

### 1.4 Background

A small team tracks work through informal conversations and manually maintained notes, which makes it hard to keep a consistent view of assigned tasks and their progress (TOR 2.1).

## Scope

### 2.1 Terminology

- Team member: an internal user of the application who has signed in and whom the application can identify individually.
- Task: a work item with a title, a description, a creator, at most one assignee and a status.
- Creator: the team member who created a task.
- Assignee: the team member a task is assigned to.
- Status: one of To Do, In Progress or Done (EL-003).
- Session: a period of use between a team member signing in and signing out or closing the browser.

### 2.2 In Scope

- Creating tasks with a title and description (IS-001).
- Assigning tasks to team members (IS-002).
- Viewing tasks and their current status (IS-003).
- Updating task status (IS-004).
- Persisting task information between sessions (IS-005).
- Supporting internal team use (IS-006).

### 2.3 Out of Scope

The out-of-scope list in TOR 3.2 applies unchanged. This specification adds no requirement for any item on that list.

The following are also not specified, because neither the TOR nor an approved decision calls for them: editing a task's title or description after creation, and deleting tasks (see G-102).

### 2.4 Assumptions and External Dependencies

- The project depends on access to a suitable development and hosting environment (TOR 5.3). It is not yet identified (G-103).
- How team member accounts are provisioned and how team members authenticate is left to design (G-101).
- A single person, the Project Manager at Wewebplus, holds every project role, including the designated human reviewer (TOR 1.1, 5.3).

### 2.5 Actors

- Team member: signs in, creates tasks, and views and updates tasks within the permissions in Functional Requirements.
- Task creator: the team member who created a given task. Assigns and reassigns it and may update its status.
- Task assignee: the team member a given task is assigned to. May update its status.
- Designated human reviewer: approves requirements and final deliverables (TOR 5.3). Not an application role.

### 2.6 Use Cases

- UC-1 Create a task: a team member enters a title and description; the task is saved with status To Do and the team member as creator.
- UC-2 Assign a task: the creator chooses one team member as assignee, or changes the assignee.
- UC-3 View my tasks: a team member opens the task list and sees the tasks they created or that are assigned to them, with current status.
- UC-4 Update status: the creator or assignee changes a task's status to To Do, In Progress or Done.
- UC-5 Resume work: a team member signs in during a new session and sees the same task data as before.

## Functional Requirements

### 3.1 User Access

### FR-001

The application shall require a person to sign in as an identified team member before any task can be created, assigned, viewed or updated.

Source: IS-006, EL-001

### FR-002

The application shall record the signed-in team member as the creator of each task they create.

Source: IS-001, IS-006, EL-001

### 3.2 Task Management

### FR-003

The application shall let a signed-in team member create a task by entering a title and a description.

Source: IS-001

### FR-004

The application shall give every newly created task the status To Do.

Source: IS-001, IS-003, EL-003

### FR-005

The application shall let a task's creator assign the task to one team member, either when creating it or later, and shall let the creator change that assignee. A task shall have at most one assignee at a time.

Source: IS-002, EL-004

### FR-006

The application shall refuse an assignment or reassignment of a task requested by any team member who is not that task's creator, and shall leave the task's assignee unchanged.

Source: IS-002, EL-004

### FR-007

The application shall let a task's creator or its assignee change the task's status to any of To Do, In Progress or Done.

Source: IS-004, EL-001, EL-003

### FR-008

The application shall refuse a status change on a task requested by a team member who is neither that task's creator nor its assignee, and shall leave the task's status unchanged.

Source: IS-004, EL-001

### 3.3 Task Viewing

### FR-009

The application shall show a signed-in team member a list of the tasks they created or that are assigned to them, giving for each task its title, description, assignee (if any) and current status.

Source: IS-003, EL-002

### FR-010

The application shall not show a team member any task that they neither created nor are assigned to.

Source: IS-003, EL-002

### 3.4 Data

### FR-011

The application shall store tasks, including title, description, creator, assignee and status, so that they are unchanged and available when a team member signs in during a later session.

Source: IS-005

## Nonfunctional Requirements

Only the categories the TOR justifies are included. The TOR sets no performance, capacity or availability figures, so none are specified.

### 4.1 Usability

### NFR-001

Team members shall be able to perform every function in Functional Requirements through a web interface in a web browser, without installing a separate client application.

Source: IS-003, IS-004, IS-006

### 4.2 Access Control

### NFR-002

The application shall be usable only by internal team members; a person who is not signed in as an identified team member shall not be able to read or change any task data.

Source: IS-006

## Acceptance Criteria

### AC-001

Given a person who is not signed in, when they try to open the task list, create a task, assign a task or change a status, then the application refuses the action and shows no task data.

Verifies: FR-001, NFR-002

### AC-002

Given a signed-in team member, when they create a task with a title and a description, then the task appears in their task list with that title and description, status To Do, and that team member recorded as creator.

Verifies: FR-002, FR-003, FR-004, FR-009

### AC-003

Given a task created by team member A, when A assigns it to team member B and later reassigns it to team member C, then the task shows exactly one assignee, C.

Verifies: FR-005

### AC-004

Given a task created by team member A and assigned to team member B, when B or another team member D tries to change its assignee, then the application refuses the change and the assignee remains B.

Verifies: FR-006

### AC-005

Given a task created by team member A and assigned to team member B, when A changes the status to In Progress and B then changes it to Done and then to To Do, then each change is accepted and the list shows the latest status.

Verifies: FR-007

### AC-006

Given a task created by team member A and assigned to team member B, when team member D (neither creator nor assignee) tries to change its status, then the application refuses the change and the status is unchanged.

Verifies: FR-008

### AC-007

Given tasks T1 created by A, T2 assigned to A by B, and T3 created by B and assigned to C, when A views the task list, then the list shows T1 and T2 with their status and does not show T3.

Verifies: FR-009, FR-010

### AC-008

Given a team member who has created, assigned and updated the status of tasks, when they sign out and sign in again in a new browser session, then every task shows the same title, description, creator, assignee and status as before sign-out.

Verifies: FR-011

### AC-009

Given a team member using a web browser, when they carry out AC-002 to AC-008, then every step is completed through the web interface without installing a separate client application.

Verifies: NFR-001

### AC-010

End-to-end demonstration (TOR 4.3): in one run, a team member creates a task, assigns it, views it with its status, updates its status, signs out, signs in again and sees the persisted data.

Verifies: FR-003, FR-005, FR-007, FR-009, FR-011

## Constraints and References

### 6.1 Technical and Organizational Constraints

- The application is intended for internal use (TOR 5.1).
- The interface is browser-based (TOR 5.1).
- No external project-management integrations (TOR 5.1).
- Technical implementation details, including technology, data store, hosting and authentication method, are established during design (TOR 5.1). This specification does not choose them.
- No delivery dates are set (TOR 5.2).
- A designated human reviewer, the Project Manager at Wewebplus, approves requirements and final deliverables (TOR 5.3).

### 6.2 Open Items

- G-101 | nonblocking | unresolved | How team member accounts are created and how team members authenticate is not defined by the TOR or an approved decision. Left to design; FR-001 and NFR-002 hold regardless of the method.
- G-102 | nonblocking | unresolved | The TOR does not mention editing a task's title or description or deleting tasks. Neither is specified. Adding either needs an approved decision that stays within the TOR.
- G-103 | nonblocking | unresolved | The development and hosting environment (TOR 5.3) is not yet identified. Delivery depends on it (project plan risk R-001).
- G-004 | nonblocking | resolved | TOR analysis gap on "appropriate task permissions" and "relevant tasks" is resolved by EL-001, EL-002 and EL-004.

### 6.3 References

- Terms of Reference: Task Tracker Lite, docs/tor.md, TOR-001, merge commit 76d5896efd8dc1ebedd241f2d560c6abde86698c.
- TOR analysis, docs/tor-analysis.md (from the approved TOR baseline).
- Project Plan, docs/project-plan.md, merge commit 6fc80f12a8c257c7c7862ff6c12678ebcb6b6c5a.
- SRS elicitation log, docs/elicitation-log.md.
- Traceability table, docs/traceability.md.
