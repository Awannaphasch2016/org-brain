# SRS elicitation log: task-tracker-lite-7655

Source: approved TOR `docs/tor.md` (merge commit 49934bec50b85ba1a37903062161d07978d4b7c0, sha256 77fab4d8df8bac30e24ca4104e0d1016fddfec7f7d9d71e500feb3bcc3678656) and approved project plan `docs/project-plan.md` (merge commit a95b53a6e8da5653cb49fc2c30c07118f5ec9c3b).

Earlier decisions that this SRS relies on are not asked again: TEL-003 to TEL-005 and OI-004 (single user), TEL-007 and OI-009/OI-011 (UAT demo identity, simulated), TEL-008 and OI-007/OI-011 (production email and password, seeded account, no self-registration), TEL-006 and OI-008/OI-010 (Vercel preview and production hosting).

## EL-001

- class: requires_human
- resolution: answered
- question: Tasks. (a) Title required, 1 to 200 characters after trimming; description optional, up to 2000 characters; on failure a message next to the field, input kept, nothing saved. (b) Editing title or description and deleting tasks are out of scope; only status changes after creation. (c) The list shows every task with title and current status, newest first; an empty list shows "No tasks yet" with a link to create one; selecting a task shows title, description, status and creation date.
- why: The TOR names create, view and status update (IS-001 to IS-003) but gives no validation rules, no position on edit and delete, and no list order or empty state.
- answer: "Accept all (Recommended)". (a), (b) and (c) are approved as proposed.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T13:09:41.804Z
- conflictWithTor: false

## EL-002

- class: requires_human
- resolution: answered
- question: Task status. (a) Three statuses: "To do", "In progress", "Done"; a new task starts as "To do". (b) Any status can change to any other, including reopening "Done"; choosing the current status changes nothing. (c) If the same task is changed in two browser tabs, the last save wins, with no conflict warning.
- why: IS-003 requires status updates but the TOR does not define the status set or the transitions; the plan (I-002) leaves it to be decided.
- answer: "Accept all (Recommended)". (a), (b) and (c) are approved as proposed.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T13:09:52.409Z
- conflictWithTor: false

## EL-003

- class: requires_human
- resolution: answered
- question: Sign-in, session and the single account. (a) Anyone not signed in who opens any page is sent to the sign-in page and sees no task data. (b) Wrong email or password shows one generic message, "Email or password is incorrect"; nothing changes; no lockout. (c) "Sign out" ends the session; the session also ends after 8 hours of inactivity, after which the user is sent to sign-in and unsaved input is not kept. (d) Password change or reset, and disabling or removing the account, are not offered in the application; the operator (Anak) does them through the provisioning step at deploy.
- why: IS-006 requires sign-in but the TOR does not say how a session ends, what a refused sign-in shows, or how the account is changed or removed.
- answer: "Accept all (Recommended)". (a) to (d) are approved as proposed, with an 8-hour inactivity limit.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T13:11:15.190Z
- conflictWithTor: false

## EL-004

- class: requires_human
- resolution: answered
- question: Non-functional requirements and data. (a) Tasks are kept for as long as the application is in service; recovery relies on whatever backup the chosen data store provides, with no recovery-point or recovery-time target. (b) Current desktop Chrome, Edge, Firefox and Safari; usable in a phone-width browser window; no native apps. (c) All traffic over HTTPS; the password is stored only as a salted hash. (d) No target for performance, capacity, availability (no SLA), or formal accessibility conformance; logging limited to what the hosting platform provides. (e) No personal data beyond the account email is stored.
- why: The TOR sets no non-functional thresholds; each applicability category needs a requirement, a default, or a reason.
- answer: "Accept all (Recommended)". (a) to (e) are approved as proposed.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T13:11:25.934Z
- conflictWithTor: false

## EL-005

- class: requires_human
- resolution: answered
- question: If saving a new task or a status change fails, the application shows "Could not save. Please try again.", keeps the user's input or selection on screen, does not show the task or change as saved, and stores nothing half-way. Is that right?
- why: The error case of IS-001, IS-003 and IS-004 is not defined in the TOR.
- answer: "Accept (Recommended)".
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T13:12:04.304Z
- conflictWithTor: false
