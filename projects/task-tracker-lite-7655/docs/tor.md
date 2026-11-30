# Task Tracker Lite — Terms of Reference

## 1. Document Information

### 1.1 Document Identification

- Project id: task-tracker-lite-7655
- Project name: Task Tracker Lite
- Customer contact: PM, wewebplus
- Owner: Anak, PM, wewebplus
- Stakeholders: Anak (PM, wewebplus), who is the owner, the single user, the designated reviewer, and the UAT performer
- Purpose: A simple internal web application, reviewable by the owner, for recording and tracking the user's tasks
- TOR scope summary: A browser-based internal web application for one user to create tasks with a title and description, view tasks and their status, and update status, with data persisted between sessions. External access, payments, third-party project-management integrations, advanced analytics, mobile-native applications, and multi-user task assignment are excluded.
- Document type: Terms of Reference
- Baseline ID: TOR-001

Deviation note: this draft differs from the uploaded TOR (`intake/tor-source.md`) because the owner decided the product has a single user (TEL-003, TEL-004, TEL-005, TEL-012). That conflict is escalated to Gate 1. Every deviation is listed in `docs/tor-analysis.md` under "Deviations from the upload".

## 2. Project Background and Objectives

### 2.1 Project Background

A small team currently tracks work through informal conversations and manually maintained notes. This makes it difficult to maintain a consistent view of assigned tasks and their progress.

### 2.2 Project Purpose

Create a simple internal web application for recording and tracking the user's tasks.

### 2.3 Project Objectives

- Allow the user to record work items.
- Allow the user to view relevant tasks.
- Allow the user to update task progress.
- Provide a consistent view of task status.

## 3. Project Scope

### 3.1 In Scope

- IS-001 Create tasks with a title and description.
- IS-002 View tasks and their current status.
- IS-003 Update task status.
- IS-004 Persist task information between sessions.
- IS-005 Support personal internal use by one user.
- IS-006 Restrict access to the single user through sign-in.

### 3.2 Out of Scope

- OS-001 External customer access.
- OS-002 Payment processing.
- OS-003 Third-party project-management integrations.
- OS-004 Advanced analytics.
- OS-005 Mobile-native applications.
- OS-006 Multiple users and assigning tasks to team members.

### 3.3 High-Level Requirements

| Group | Requirement |
| --- | --- |
| Task Management | The system shall support creation and tracking of tasks. |
| User Access | The system shall restrict access to the single owner through sign-in. |
| Data | Task information shall persist between sessions. |
| Usability | The user shall be able to view and update relevant task information through a web interface. |

## 4. Deliverables and Acceptance

### 4.1 Software Deliverables

A working internal web application that supports the capabilities in scope.

### 4.2 Documentation Deliverables

A Software Requirements Specification, followed by the technical documentation the project needs.

### 4.3 Acceptance Criteria

The completed system must demonstrate task creation, viewing, and status updates with persisted data. The detailed acceptance criteria are set in the approved SRS.

## 5. Constraints and Commitments

### 5.1 Technical and Organizational Constraints

- Intended for internal use.
- Browser-based interface.
- No external project-management integrations.
- Technical implementation details will be set during later design work.

### 5.2 Timeline and Milestones

No delivery date is set.

### 5.3 Responsibilities and Dependencies

- The designated human reviewer, Anak (PM, wewebplus), approves the requirements and final deliverables.
- The project depends on access to a suitable development and hosting environment.

## 6. References

none
