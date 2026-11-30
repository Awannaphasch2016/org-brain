# Terms of Reference: Task Tracker Lite

## 1. Document Information

### 1.1 Document Identification

- Project id: task-tracker-lite-1506
- Project name: Task Tracker Lite
- Customer contact: PM and sole operator (Anak's one-person operation)
- Owner: Anak, PM
- Stakeholders: none besides the owner
- Document type: Terms of Reference
- Source document id: TOR-001
- Purpose: A simple internal web application in which Anak can record tasks, view them with their current status, and update their status, with data persisted between sessions.
- TOR scope summary: A browser-based, single-user internal task tracker. It covers creating tasks with a title and description, viewing tasks and their status, updating status, and persisting data. It excludes external access, payments, third-party PM integrations, advanced analytics, mobile-native apps, and multi-user features.

## 2. Project Background and Objectives

### 2.1 Project Background

A single operator (Anak, PM) currently tracks their own work through informal, manually maintained notes. This makes it difficult to maintain a consistent view of tasks and their progress.

### 2.2 Project Purpose

Create a simple internal web application for recording and tracking the operator's own tasks.

### 2.3 Project Objectives

- Allow the user to record work items.
- Allow the user to view their tasks.
- Allow the user to update task progress.
- Provide a consistent view of task status.

## 3. Project Scope

### 3.1 In Scope

- IS-001: Create tasks with a title and description.
- IS-002: View tasks and their current status.
- IS-003: Update task status.
- IS-004: Persist task information between sessions.
- IS-005: Support internal use by a single user (the owner).

### 3.2 Out of Scope

- OS-001: External customer access.
- OS-002: Payment processing.
- OS-003: Third-party project-management integrations.
- OS-004: Advanced analytics.
- OS-005: Mobile-native applications.
- OS-006: Multiple users, assigning tasks to other people, and per-user task permissions.

### 3.3 High-Level Requirements

| Group | Requirement |
| --- | --- |
| Task Management | The system shall support creation and tracking of tasks. |
| User Access | The system shall restrict access to the single authorized user. |
| Data | Task information shall persist between sessions. |
| Usability | The user shall be able to view and update task information through a web interface. |

## 4. Deliverables and Acceptance

### 4.1 Software Deliverables

A working internal web application supporting the capabilities defined in scope.

### 4.2 Documentation Deliverables

Software Requirements Specification and subsequent technical documentation appropriate to the project.

### 4.3 Acceptance Criteria

The completed system must demonstrate task creation, viewing, and status updates with persisted data, subject to the detailed acceptance criteria established in the approved SRS.

## 5. Constraints and Commitments

### 5.1 Technical and Organizational Constraints

- Intended for internal use by a single user.
- Browser-based interface.
- No external project-management integrations.
- Technical implementation details will be established during subsequent design work.

### 5.2 Timeline and Milestones

No delivery date is set.

### 5.3 Responsibilities and Dependencies

- Anak (PM) is the designated human reviewer, responsible for approving requirements and final deliverables.
- The project depends on access to a suitable development and hosting environment.

## 6. References

none
