# Software Requirements Specification — Task Tracker Lite

- Project id: task-tracker-lite-3
- Source TOR: docs/tor.md, Baseline ID TOR-001, merge commit 6360b3d01aaa3d440c1075c074eb729c6ce8a6f9, sha256 2292c61e73f281ff28600be215a18980a419013cb2cfd2d7ea04ee65d624022b
- Elicitation: docs/elicitation-log.md (EL-001 to EL-004)
- Designated reviewer: PM, wewebplus

## Introduction

### 1.1 Purpose

This SRS states what Task Tracker Lite must do. Task Tracker Lite is a simple internal web application for recording and tracking team tasks (TOR 2.2). Its requirements form the basis for later design, prototyping and acceptance.

### 1.2 Intent

The product gives a small internal team one consistent view of its tasks. Team members record work items, assign them, view them, and update their progress (TOR 2.3).

### 1.3 Boundaries

This SRS covers only the TOR's in-scope items IS-001 to IS-006. It does not choose an architecture, technology or deployment. TOR 5.1 leaves those to design.

### 1.4 Background

The team currently tracks work through informal conversations and notes kept by hand. As a result, nobody has a consistent view of assigned tasks and their progress (TOR 2.1).

## Scope

### 2.1 Terminology

- **Team member:** an internal staff member of the PM's team at wewebplus who uses the application.
- **Task:** a work item with a title, a description, a creator, at most one assignee, and a status.
- **Creator:** the team member who created a task.
- **Assignee:** the team member a task is currently assigned to.
- **Status:** one of the values To Do, In Progress or Done (EL-004).
- **Session:** the period between a team member signing in to the application and signing out or otherwise ending use.

### 2.2 In Scope

- IS-001: Create tasks with a title and description.
- IS-002: Assign tasks to team members.
- IS-003: View tasks and their current status.
- IS-004: Update task status.
- IS-005: Persist task information between sessions.
- IS-006: Support internal team use.

### 2.3 Out of Scope

Every item in TOR section 3.2 is out of scope. This SRS does not specify any of them. This SRS also does not specify editing or deleting tasks, because the TOR does not name them.

### 2.4 Assumptions and External Dependencies

- A-001: "Team members" are internal staff of the PM's team at wewebplus (TOR analysis assumption).
- A-002 (unconfirmed, visible): A task may exist without an assignee until its creator assigns one. The TOR and the elicitation do not say whether a task must be assigned when it is created. See G-008.
- D-001: The project depends on access to a suitable development and hosting environment (TOR 5.3; plan risk R-001).

### 2.5 Actors

- **Team member:** an identified internal user. Any team member can create tasks and view all tasks.
- **Creator:** a team member acting on a task they created. The creator can assign and reassign the task and update its status.
- **Assignee:** a team member acting on a task assigned to them. The assignee can update the task's status.
- **Designated reviewer (PM, wewebplus):** approves requirements and final deliverables (TOR 5.3). This role does not use the product.

### 2.6 Interactions

1. A team member is identified by the application before using it.
2. A team member creates a task with a title and description. The task starts as To Do.
3. The creator assigns the task to a team member, or reassigns it to another one.
4. Any team member views the list of all tasks and the details of any task, including its current status.
5. The assignee or the creator changes the task's status to To Do, In Progress or Done.
6. A team member signs out and later signs back in, and the tasks are still there with their latest state.

## Functional Requirements

### 3.1 Task Management

### FR-001

The product shall let a team member create a task by entering a title and a description, and shall record that team member as the task's creator.

Source: IS-001

### FR-002

The product shall give every newly created task the status To Do.

Source: IS-001, IS-004, EL-004

### FR-003

The product shall let a task's creator assign the task to one team member.

Source: IS-002, EL-002

### FR-004

The product shall let a task's creator reassign the task to a different team member. A task shall have at most one assignee at any time.

Source: IS-002, EL-002

### FR-005

The product shall show any team member a list of all tasks. Each entry shall show the task's title, its assignee (or that it has none), and its current status.

Source: IS-003, EL-003

### FR-006

The product shall let any team member open a task and view its title, description, creator, assignee and current status.

Source: IS-003, EL-003

### FR-007

The product shall let an authorized user (FR-009) set a task's status to To Do, In Progress or Done, and shall accept no other status values.

Source: IS-004, EL-004

### 3.2 User Access

### FR-008

The product shall identify each user before showing or changing any task, and shall give access only to internal team members.

Source: IS-006

### FR-009

The product shall let only a task's assignee or its creator change the task's status. It shall refuse a status change from any other team member and leave the status unchanged.

Source: IS-004, IS-006, EL-001

### FR-010

The product shall let only a task's creator assign or reassign the task. It shall refuse an assignment from any other team member and leave the assignee unchanged.

Source: IS-002, IS-006, EL-002

### 3.3 Data

### FR-011

The product shall keep each task's title, description, creator, assignee and status between sessions. After a team member signs out and signs back in, the product shall show the task as it was last saved.

Source: IS-005

### FR-012

When a task is created, assigned, reassigned or changes status, the product shall show the new state to every team member the next time they view that task or the task list.

Source: IS-003, IS-005

## Nonfunctional Requirements

### 4.1 Usability

### NFR-001

Team members shall be able to perform every function in section 3 through a web interface in a web browser, without installing a native application.

Source: IS-003, IS-004, IS-006

No other nonfunctional category is justified by the TOR. The TOR sets no performance, capacity or availability thresholds, and this SRS does not invent them.

## Acceptance Criteria

### AC-001

An identified team member creates a task with a title and a description. The task appears in the task list with that title, no assignee and status To Do, and its details show that team member as the creator.

Verifies: FR-001, FR-002, FR-005, FR-006

### AC-002

Team member A creates a task and assigns it to team member B. The task list and the task details show B as the assignee. A then reassigns the task to team member C. Only C is shown as the assignee.

Verifies: FR-003, FR-004

### AC-003

Team member B, who did not create a task, tries to assign or reassign it. The product refuses, and the assignee does not change.

Verifies: FR-010

### AC-004

The assignee changes a task's status from To Do to In Progress, and the creator then changes it to Done. Each change is accepted and shown. The product offers no status value other than To Do, In Progress and Done.

Verifies: FR-007, FR-009

### AC-005

Team member D is neither the creator nor the assignee of a task and tries to change its status. The product refuses, and the status does not change.

Verifies: FR-009

### AC-006

A user who has not been identified as a team member tries to view or change tasks. The product shows no task and accepts no change.

Verifies: FR-008

### AC-007

Team member D, who neither created nor is assigned to any task, opens the task list. D sees every task, including tasks created by and assigned to others, with title, assignee and current status. D can open each task's details.

Verifies: FR-005, FR-006

### AC-008

Team member A creates a task, assigns it, and the assignee sets it to In Progress. All team members sign out and sign back in. The task shows the same title, description, creator, assignee and status In Progress. Another team member viewing the task sees the latest status.

Verifies: FR-011, FR-012

### AC-009

AC-001 to AC-008 are carried out entirely through a web browser, with no native application installed.

Verifies: NFR-001

## Constraints and References

### 6.1 Constraints

- C-001: The product is for internal use (TOR 5.1).
- C-002: The interface is browser-based (TOR 5.1).
- C-003: The constraints and exclusions in TOR 5.1 and 3.2 apply unchanged.
- C-004: Technical implementation details, including how users are identified and how data is stored, are left to design (TOR 5.1).
- C-005: The PM, wewebplus, is the designated reviewer and approves requirements and final deliverables (TOR 5.3).
- C-006: The TOR sets no delivery date (TOR 5.2).

### 6.2 Open Items and Gaps

- G-005 | nonblocking | resolved | "Appropriate task permissions" (TOR 3.3) is resolved by EL-001 to EL-003. "Subsequent technical documentation" (TOR 4.2) is left to design.
- G-007 | nonblocking | unresolved | How users are identified and how internal team membership is established is a design decision (C-004). FR-008 states only the obligation.
- G-008 | nonblocking | unresolved | Whether a task must have an assignee when it is created is not stated (A-002). The requirements allow an unassigned task.

### 6.3 References

- docs/tor.md: Terms of Reference — Task Tracker Lite, Baseline ID TOR-001 (approved)
- docs/tor-analysis.md: TOR analysis A2-01
- docs/elicitation-log.md: SRS elicitation EL-001 to EL-004
- docs/project-plan.md: approved project plan (merge commit cb0ba4609235addac677ae5af292c5b38adfe531)
- docs/traceability.md: requirement-to-TOR traceability table
