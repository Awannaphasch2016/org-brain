# SRS Elicitation Log: Task Tracker Lite

Slack thread: 1795962850.168789. TOR baseline: 76d5896efd8dc1ebedd241f2d560c6abde86698c (sha256 e6535bf6ed562ab6afc07e7bca60b70606e38c3f5521e0aa3954082b575e187a).

## EL-001

- class: requires_human
- resolution: approved
- question: Who may update a task's status? (TOR 3.3 User Access "appropriate task permissions"; TOR 2.3 "authorized users update task progress"; TOR analysis gap G-004)
- why: The TOR requires permissions to be enforced but does not define them. FR permission rules depend on it.
- answer: Assignee or task creator. Any signed-in team member can create and assign tasks; only the task's assignee or its creator can change its status. (Assignment rights are narrowed further by EL-004.)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T15:03:09.394Z
- conflictWithTor: false

## EL-002

- class: requires_human
- resolution: approved
- question: Which tasks should a signed-in team member see? (TOR 2.3 "view relevant tasks"; IS-003; TOR analysis gap G-004)
- why: "Relevant tasks" is undefined in the TOR. The task-viewing requirement depends on it.
- answer: Only tasks assigned to or created by that team member.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T15:03:35.031Z
- conflictWithTor: false

## EL-003

- class: requires_human
- resolution: approved
- question: Which status values should the SRS use? (IS-003, IS-004)
- why: The TOR refers to "current status" without naming statuses. Status requirements and acceptance criteria depend on it.
- answer: To Do, In Progress, Done. New tasks start as To Do. Status can be changed between any of the three values.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T15:04:36.716Z
- conflictWithTor: false

## EL-004

- class: requires_human
- resolution: approved
- question: How many assignees can a task have, and who may assign or reassign it? (IS-002)
- why: The TOR says tasks are assigned to team members but not how many or by whom. Assignment requirements depend on it.
- answer: One assignee; only the task's creator can assign or reassign it.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T15:06:10.456Z
- conflictWithTor: false
