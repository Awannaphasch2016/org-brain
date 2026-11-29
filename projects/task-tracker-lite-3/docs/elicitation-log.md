# SRS Elicitation Log — task-tracker-lite-3

Source: approved TOR docs/tor.md (Baseline TOR-001, merge commit 6360b3d01aaa3d440c1075c074eb729c6ce8a6f9, sha256 2292c61e73f281ff28600be215a18980a419013cb2cfd2d7ea04ee65d624022b). Slack thread 1795941489.149839. Questions asked through ask_question.

These questions address gap G-005 and risk R-001 in docs/tor-analysis.md ("appropriate task permissions" not detailed) and the status values needed to make IS-004 testable.

Responder note: ask_question returned the answers without a responder id. The responder below is the session's Slack user, whom load_project authorized for this project. That user is the only allowed user and the designated reviewer.

## EL-001

- class: requires_human
- resolution: answered
- question: TOR 2.3 says "authorized users" update task progress. Who may change a task's status?
- why: TOR 3.3 User Access asks for "appropriate task permissions" without defining them (G-005). FR-009 needs a testable rule.
- answer: "Assignee or creator (Recommended)": only the task's assignee or its creator may update its status.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T11:27:05.000Z
- conflictWithTor: false

## EL-002

- class: requires_human
- resolution: answered
- question: Who may assign or reassign a task to a team member, and how many assignees can a task have?
- why: IS-002 does not say who assigns or whether a task can have several assignees. FR-003, FR-004 and FR-010 depend on this.
- answer: "Creator, one assignee (Recommended)": only the task's creator assigns or reassigns it, and each task has at most one assignee.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T11:27:05.000Z
- conflictWithTor: false

## EL-003

- class: requires_human
- resolution: answered
- question: Which tasks can a signed-in team member see?
- why: IS-003 and objective 2.3 ("view relevant tasks") do not say what "relevant" means. FR-005 depends on this.
- answer: "All team tasks (Recommended)": every team member can view all tasks and their status.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T11:27:05.000Z
- conflictWithTor: false

## EL-004

- class: requires_human
- resolution: answered
- question: Which status values should a task have? A new task starts in the first value.
- why: IS-004 requires status updates but lists no status values. Without them FR-002 and FR-007 cannot be tested.
- answer: "To Do / In Progress / Done (Recommended)": three fixed statuses. A new task starts as To Do, and an authorized user may set any of them.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-29T11:27:05.000Z
- conflictWithTor: false
