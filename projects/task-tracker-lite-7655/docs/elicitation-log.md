# SRS elicitation log: task-tracker-lite-7655

Source: approved TOR `docs/tor.md` (merge commit 49934bec50b85ba1a37903062161d07978d4b7c0, sha256 77fab4d8df8bac30e24ca4104e0d1016fddfec7f7d9d71e500feb3bcc3678656) and approved project plan `docs/project-plan.md` (merge commit a95b53a6e8da5653cb49fc2c30c07118f5ec9c3b).

Earlier decisions that this SRS relies on are not asked again. They are recorded in `docs/tor-elicitation-log.md` (committed with the TOR baseline 49934bec50b85ba1a37903062161d07978d4b7c0) and in `open-items.md`. They are quoted here so they can be checked:

| Id | Responder | Answered at | Question (short) | Answer as recorded |
| --- | --- | --- | --- | --- |
| TEL-003 | slack:T0CFZ4ZT20Z:U0CFRUV378D | 2026-11-30T12:09:33.037Z | Who else takes part, and how many users? | "just me. TOR was written in wrong." (class conflict, escalated; resolved by Gate 1 approval of the single-user TOR) |
| TEL-004 | slack:T0CFZ4ZT20Z:U0CFRUV378D | 2026-11-30T12:10:09.863Z | How should the TEL-003 conflict be resolved? | "Draft single-user, escalate to Gate 1" |
| TEL-005 | slack:T0CFZ4ZT20Z:U0CFRUV378D | 2026-11-30T12:10:26.269Z | Confirm the single-user changes to the TOR | "Confirm all four changes". The single user must sign in. |
| TEL-006 | slack:T0CFZ4ZT20Z:U0CFRUV378D | 2026-11-30T12:11:06.586Z | Where are UAT and the release hosted? | "Vercel preview + Vercel prod" (OI-008, OI-010) |
| TEL-007 | slack:T0CFZ4ZT20Z:U0CFRUV378D | 2026-11-30T12:11:33.675Z | How does the user sign in on the UAT link? | "Demo identity behind protection". One seeded demo account (simulated) behind Vercel deployment protection (OI-009, OI-011). |
| TEL-008 | slack:T0CFZ4ZT20Z:U0CFRUV378D | 2026-11-30T12:11:47.452Z | Production sign-in provider and how the production account is created | "Email + password, seeded account". Built-in email and password sign-in. The single account is created by a seed/provisioning step at deploy. There is no self-registration (OI-007, OI-011). |
| TEL-009 | slack:T0CFZ4ZT20Z:U0CFRUV378D | 2026-11-30T12:12:05.025Z | Who carries out UAT and gives client feedback, and who triggers the production deployment? | "Me for both". Anak, the gate approver, does both (OI-002, OI-003). |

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

## EL-006

- class: requires_human
- resolution: answered
- question: (a) Disabling the account means removing it through the provisioning step. There is no separate disabled state. After removal, signing in with the old credentials shows "Email or password is incorrect" and no session starts. Running the provisioning step again later creates the account again, and existing tasks remain. (b) The provisioning step can change only the password, not the account email. (c) A sign-in submitted with an empty or spaces-only email or password shows "Email or password is incorrect" and no session starts. (d) "Usable in a phone-width browser window" means that, in a browser window as wide as a typical phone screen in portrait, every function (sign in, create, list, detail, status change, sign out) can be completed without scrolling sideways. The tester uses their own phone, and no pixel width is fixed.
- why: Round-1 verification findings. Account disable versus removal, email change, blank sign-in input, and a checkable meaning of "usable" for EL-004(b) were not defined.
- answer: "Accept all (Recommended)". (a) to (d) are approved as proposed.
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-11-30T13:34:07.128Z
- conflictWithTor: false
