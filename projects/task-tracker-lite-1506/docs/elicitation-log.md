# SRS elicitation log: task-tracker-lite-1506

Every question was asked through `ask_question` during the SRS phase. Earlier decisions (TEL-001 to TEL-007, PEL-001 to PEL-009, and the open-items register) were reused and not asked again.

## EL-001

- class: requires_human
- resolution: answered
- question: Task fields and behaviour. Title required, trimmed, 1 to 200 characters; description optional, up to 5,000 characters; status values "To do", "In progress", "Done", new task starts "To do"; any status may change to any other, including backwards; invalid input is not saved, the form keeps the input, and a message beside the field says what to fix; one list of all tasks with title, description and status, newest first; empty list shows "No tasks yet" and a way to create one; two tabs changing the same task: last saved change wins, the other tab shows the stored status on reload. Accept all, or change some?
- why: The TOR names title, description and status but gives no validation rules, status values, transitions, list order, empty-list behaviour, or concurrent-change rule (SRS completeness checks: input, status, list, concurrent change).
- answer: Accept all (Recommended).
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T20:48:19.590Z
- conflictWithTor: false

## EL-002

- class: requires_human
- resolution: answered
- question: The TOR covers creating, viewing and updating status. Editing a task's title or description, and deleting a task, are neither in nor out. Options: neither (out of scope); edit only; edit and delete (permanent delete after confirmation).
- why: The completeness check for a created entity requires read, edit and delete to be specified or stated out of scope.
- answer: Edit and delete.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T20:49:54.293Z
- conflictWithTor: false
- note: Not a conflict. No TOR exclusion (OS-001 to OS-006) covers editing or deleting a task; it elaborates IS-001 to IS-003 (task management).

## EL-003

- class: requires_human
- resolution: answered
- question: Edges of edit and delete. Edit uses the creation rules, cancel leaves the task unchanged, last save wins across tabs; delete asks "Delete this task? This cannot be undone.", confirm removes it permanently, cancel changes nothing, no undo or recycle bin; a save or status change on a task deleted in another tab is refused, nothing is stored, and the page says "This task no longer exists" and shows the current list. Accept, or change?
- why: EL-002 added behaviour; its in-progress, refused and undo edges had to be settled.
- answer: Accept all (Recommended).
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T20:50:55.065Z
- conflictWithTor: false

## EL-004

- class: requires_human
- resolution: answered
- question: Sign-in, sessions and the account. No registration and no account screen; the one allowed Google account is set in deployment configuration and changed only by the owner; first successful sign-in makes it usable. Any other Google account sees "This Google account is not allowed to use Task Tracker Lite", no session, nothing stored, no task data. Pages opened while not signed in go to sign-in. A session starts at sign-in and ends at "Sign out" or 30 days after sign-in, whichever first. A save submitted after expiry is refused, nothing stored, the person is sent to sign in and the typed input is lost. If the allowed account is changed or removed in configuration, an open session of the old account ends at its next request and that account is refused; undo by setting it back; tasks are kept. UAT: one seeded demo identity acting as the owner, one demo identity that is not allowed; UAT data separate from production. Accept all, or change some?
- why: Completeness checks for sign-in (start, end, expiry), refusal (what is seen, nothing changes), and account lifecycle (create, make usable, disable, remove), including the edge of an open session when the account is removed. Reuses TEL-007 (Google sign-in, only Anak's account) and TEL-001 / OI-009 / OI-011 (UAT demo identities, seeded simulated accounts).
- answer: Accept all (Recommended).
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T20:51:37.525Z
- conflictWithTor: false

## EL-005

- class: requires_human
- resolution: answered
- question: Quality requirements. Performance, capacity, availability: no target, marked not applicable. Browsers: current Chrome, Edge, Firefox, Safari; every function completable at 390 and 1280 pixels wide without horizontal scrolling. Accessibility: every function by keyboard alone; every form field has a visible label. Security: production served over HTTPS only; UAT behind deployment protection. Retention and recovery: tasks kept until deleted; recovery relies on the database provider's standard backup and restore, no extra target. Logging: failed sign-in attempts and server errors recorded in the hosting platform's logs; task content not written to logs. Accept all, or change some?
- why: The TOR sets no non-functional thresholds; the applicability table must not invent any.
- answer: Accept all (Recommended).
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T20:51:52.311Z
- conflictWithTor: false

## EL-006

- class: requires_human
- resolution: answered
- question: (1) Confirming the delete of a task already deleted in another tab shows the same "This task no longer exists" message and the current list; nothing else changes. (2) A create, edit, status change or delete that fails because of a server or storage error changes nothing, shows "Something went wrong. Your change was not saved. Please try again.", keeps the typed input in the form so it can be submitted again, and does not retry automatically. Accept both, or change some?
- why: SRS verification round 1 found these two behaviours unspecified (findings marked person).
- answer: Accept both (Recommended).
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T20:58:33.831Z
- conflictWithTor: false
