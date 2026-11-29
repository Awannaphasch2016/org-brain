# Architecture: Task Tracker Lite

- Project: task-tracker-lite (TOR project id TOR-001)
- SRS: docs/srs.md, merge commit 405c054ff9ec7f6e02ce46cd8e7bcf638a3fb9c8
- SRS baseline: 8648f7b77cb8b9e4aee8958536d3a9637720ed6e7bca29c4cacebd9d3128bd22
- TOR baseline: docs/tor.md, merge commit 76d5896efd8dc1ebedd241f2d560c6abde86698c

# Introduction

This document describes the architecture of Task Tracker Lite. It builds on the approved SRS (FR-001 to FR-011, NFR-001 and NFR-002) and does not change the frozen TOR or the SRS. Task Tracker Lite is a simple internal web application for recording and tracking team tasks.

The architecture has a browser interface, a server-side application, sign-in through the organisation's existing identity provider, and a persistent task store. All permission and visibility rules run on the server.

# Constraints

- Internal use only. Only signed-in, identified team members can use the application (TOR 5.1, NFR-002).
- The interface runs in a web browser, and users install no separate client (TOR 5.1, NFR-001).
- No integrations with external project-management tools (TOR 5.1).
- Task scope is limited to the SRS: create, assign or reassign, view, change status, and persist. The architecture does not cover editing a task's title or description, deleting tasks, or any item the TOR lists as out of scope (SRS 2.3, G-102).
- No vendor, framework, data store product or host is prescribed here. The development and hosting environment is still unidentified (G-103) and is deferred.
- Team members sign in through the organisation's existing identity provider (approved decision AD-001 below).

# Components

### C-001 Web interface

A browser-based user interface that lets team members sign in, create tasks, assign or reassign them, view their task list, and change task status. It is a thin client: it shows data and sends requests to C-003 and C-004, but it enforces no permission rules on its own.

Source: NFR-001, FR-003, FR-005, FR-007, FR-009

### C-002 Authentication and session gateway

Sends unauthenticated requests to the organisation's identity provider for sign-in. Accepts only identities that belong to the internal team. Sets up a session for the identified team member and passes that identity to every downstream request. Any request without a valid session is refused before it reaches task logic or task data. Signing out, or closing the browser, ends the session.

Source: FR-001, NFR-002

### C-003 Task command service

Handles the commands that change task data:

- Create task: takes a title and description, records the signed-in team member as creator (FR-002), sets status To Do (FR-004), and can set an assignee at the same time.
- Assign or reassign: allowed only when the requester is the task's creator. A task has at most one assignee. A request from anyone else is refused and the task stays unchanged (FR-005, FR-006).
- Change status: allowed only when the requester is the task's creator or its assignee. The new status must be To Do, In Progress or Done. A request from anyone else is refused and the task stays unchanged (FR-007, FR-008).

Each permission check uses the identity from C-002 and the stored task, never values the client supplies.

Source: FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008

### C-004 Task query service

Returns the signed-in team member's task list: tasks they created or are assigned to, each with title, description, assignee (if any) and current status. The filter is applied on the server, in the query against C-005, so the response never includes tasks the requester neither created nor is assigned to.

Source: FR-009, FR-010

### C-005 Task store

Durable storage for tasks (title, description, creator, assignee, status) and for the minimal team member references that tasks point to. Data persists across sessions and server restarts. Only C-003 and C-004 can reach it. It is never exposed directly to the browser.

Source: FR-011, NFR-002

# Interfaces

| Id | From | To | Purpose | Notes |
| --- | --- | --- | --- | --- |
| I-001 | C-001 | C-002 | Sign in, sign out, session check | Redirects to the organisation identity provider. Session is held in a secure, HTTP-only cookie or an equivalent mechanism. |
| I-002 | C-002 | Organisation identity provider | Authenticate a team member and return a stable identifier | Only internal team identities are accepted. The protocol depends on the provider (deferred). |
| I-003 | C-001 | C-003 | Create task (title, description, optional assignee); assign or reassign (task id, assignee); change status (task id, status) | Requires a session. Unauthorised requests are refused with no state change. |
| I-004 | C-001 | C-004 | List my tasks | Requires a session. Returns only tasks the requester created or is assigned to. |
| I-005 | C-001 | C-003/C-004 | List team members who can be chosen as assignee | Requires a session. Returns only identifier and display name. |
| I-006 | C-003, C-004 | C-005 | Read and write task records | Internal only. Not reachable from the browser. |

Every request on I-003 to I-005 passes through C-002 first. Refusals return an error and change nothing.

# Data

## Team member

- id: stable identifier from the organisation identity provider
- display name

The application stores only what it needs to record a creator or assignee and to show their names. It stores no passwords.

## Task

- id
- title (required, text)
- description (text)
- creator_id: references team member, set at creation, never changed
- assignee_id: references team member, nullable, at most one
- status: one of To Do, In Progress, Done. Defaults to To Do.
- created_at, updated_at

Visibility rule (FR-009, FR-010): a team member can see a task only when creator_id or assignee_id equals their id.

Write rules: assignee_id can change only when the requester is the creator (FR-005, FR-006). Status can change only when the requester is the creator or the assignee (FR-007, FR-008). Title and description are fixed after creation, because editing them is not specified (G-102).

# Decisions and deferrals

### AD-001 Authentication approach (resolves G-101)

- Question: How are team member accounts created, and how do team members authenticate?
- Answer: Use the organisation's existing identity provider (single sign-on). The application stores no passwords and accepts only internal team identities.
- Responder: U0CFRUV378D (slack:T0CFZ4ZT20Z:U0CFRUV378D)
- Answered at: 2026-11-29T15:35:03.826Z
- Effect: C-002 and I-002 delegate sign-in to the identity provider. The specific provider and protocol are deferred until the environment is identified (G-103).

### Deferrals

- DF-001 Hosting and development environment (G-103): deferred. Still unidentified, and delivery depends on it (project plan risk R-001).
- DF-002 Language, framework and data store product: deferred to implementation planning. Any choice must meet C-005 durability and the server-side rules in C-003 and C-004.
- DF-003 Identity provider product and protocol: deferred until DF-001 is resolved. Must satisfy AD-001.
- DF-004 Editing or deleting tasks (G-102): not designed. Adding either needs an approved decision that stays within the TOR.

# Candidates

### D-001

Topic: Where permission and visibility rules are enforced.

Options: Server-side enforcement in C-003 and C-004 against stored task data; client-side filtering and hiding in C-001

Chosen: Server-side enforcement in C-003 and C-004 against stored task data

Reason: FR-006, FR-008 and FR-010 require refusals and non-disclosure that hold even against a modified client. Client-side filtering would still send hidden tasks to the browser.

### D-002

Topic: Team member authentication.

Options: Organisation's existing identity provider; app-managed accounts created by an operator

Chosen: Organisation's existing identity provider

Reason: Owner decision AD-001. It keeps passwords out of the application and limits access to internal team members (NFR-002).

### D-003

Topic: Application structure.

Options: Single deployable server application serving the web interface and API; separate front-end and back-end deployments

Chosen: Single deployable server application serving the web interface and API

Reason: Small internal team, with no performance, capacity or availability targets in the SRS. One deployable is simpler to host in an environment that is not yet identified (G-103). Components C-002 to C-004 remain separate modules inside it.

### D-004

Topic: Persistence model.

Options: Server-side durable database; browser-local storage

Chosen: Server-side durable database

Reason: FR-011 requires tasks to be unchanged in a later session, including a new browser session (AC-008). Tasks are also shared between creator and assignee, which browser-local storage cannot support.

# Prototype and proof

### P-001

Claim: Sign-in through the organisation's identity provider can identify each team member individually and reject people outside the team (FR-001, NFR-002, AD-001).

Method: Spike that integrates C-002 with the chosen identity provider in the target environment. Try a team identity, a non-team identity, and an unauthenticated request against I-003 and I-004 (AC-001).

Result: Not yet run.

Evidence: pending — needs the identity provider and environment to be identified (G-103, DF-003), and a person to attach the spike result.

### P-002

Claim: Server-side rules refuse unauthorised assignment and status changes and hide tasks that do not belong to the requester (FR-006, FR-008, FR-010).

Method: Automated tests against C-003 and C-004 that follow AC-004, AC-006 and AC-007, including requests made directly to the API without the web interface.

Result: Not yet run.

Evidence: pending — needs the implementation and a person to attach the test report.

### P-003

Claim: Task data persists unchanged across sign-out, a new browser session, and a server restart (FR-011).

Method: Run AC-008 and AC-010 end to end in the target environment, with a server restart between sessions.

Result: Not yet run.

Evidence: pending — needs the hosting environment (G-103) and a person to attach the demonstration record.

# Traceability

| Requirement | Component | Notes |
| --- | --- | --- |
| FR-001 | C-002 | Sign-in is required before any task action |
| FR-002 | C-003 | Creator recorded from session identity |
| FR-003 | C-003, C-001 | Create task with title and description |
| FR-004 | C-003 | Default status To Do |
| FR-005 | C-003, C-001 | Creator assigns or reassigns. At most one assignee. |
| FR-006 | C-003 | Non-creator assignment refused |
| FR-007 | C-003, C-001 | Creator or assignee changes status |
| FR-008 | C-003 | Others' status changes refused |
| FR-009 | C-004, C-001 | List of created or assigned tasks |
| FR-010 | C-004 | Server-side visibility filter |
| FR-011 | C-005 | Durable storage across sessions |
| NFR-001 | C-001 | Browser interface, no separate client |
| NFR-002 | C-002, C-005 | Internal team only. Store not exposed. |
