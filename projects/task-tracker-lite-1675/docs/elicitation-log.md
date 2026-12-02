# SRS elicitation log: task-tracker-lite-1675

## EL-001

- class: requires_human
- resolution: answered
- question: Users and accounts (OI-004). Proposal: multiple users (the internal team); two roles, Member (works with tasks) and Administrator (also manages accounts); no self-registration, an Administrator creates each account (name + sign-in identity) and gives it a role, usable from the person's first sign-in; an Administrator can change role, disable and re-enable an account; accounts are never hard-deleted so task history keeps names; the last active Administrator cannot be disabled or demoted; account type both: UAT seeded demo accounts (simulated), production real people through the production sign-in chosen in architecture (OI-007). Accept or change?
- why: TOR IS-006 and section 3.3 "User Access" require distinguishing users and enforcing task permissions but define no roles or account mechanism (G-003, OI-004).
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:02:25.692Z
- conflictWithTor: false

## EL-002

- class: requires_human
- resolution: answered
- question: Task fields, status and permissions. Proposal: title required 1–200 characters after trimming; description optional up to 5000 characters; assignee one active team member or unassigned; status; creator, created and last-updated times set by the system. Status values To do (on creation), In progress, Done; any status may change to any other (a Done task can be reopened). Any signed-in user may create a task and view all tasks; assign/reassign: creator, current assignee or Administrator; change status: assignee, creator or Administrator; edit title/description: creator or Administrator; delete: Administrator only. A refused action shows a message that the user is not allowed and nothing changes; an invalid input shows a message next to the field and nothing is saved. Accept or change?
- why: IS-001 to IS-004 and TOR 3.3 "appropriate task permissions" leave fields, validation, status values, transitions and permissions undefined.
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:02:44.852Z
- conflictWithTor: false

## EL-003

- class: requires_human
- resolution: answered
- question: Behaviour details. Task list: every task with title, assignee (or "Unassigned") and status, newest first; filters "assigned to me" and by one status; empty list shows "No tasks yet" with a link to create one; selecting a task opens its details. Concurrent changes: a save is refused if the task changed since the user opened it, showing "This task was changed by someone else" with the current version; nothing is overwritten. Task deletion asks the Administrator to confirm and is permanent. Sessions start at sign-in and end at sign-out or expiry; after expiry the next action goes to sign-in and unsaved input is lost; expiry time follows the sign-in provider chosen in architecture, no product-specific number. Disabling an account ends its open sessions at their next request; its assigned tasks stay assigned and show "(disabled)" next to the name; disabled people cannot be picked as new assignee; re-enabling restores access with the same role. Accept or change?
- why: Completeness checks for lists, concurrent changes, deletion, sessions and account disabling.
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:02:59.738Z
- conflictWithTor: false

## EL-004

- class: requires_human
- resolution: answered
- question: Non-functional and account details. Sign-in identity is an email address, unique, required, valid email format; display name required 1–100 characters; a person with no account or a disabled account who tries to sign in is refused with "You do not have access" and gets no session. Security: every page and action requires a signed-in active account; the live site is served over HTTPS only. Browsers: current Chrome, Edge, Firefox and Safari; every function can be completed at 1280 px and at 390 px wide without sideways scrolling. Accessibility: WCAG 2.1 level AA for task and account screens. Data: tasks and accounts are kept until an Administrator deletes a task; no automatic purge; recovery relies on the database service's standard backups, no recovery time target. Logging: who made each account change (create, role change, disable, enable) and when is recorded; no viewing screen. Performance, capacity, availability: no numeric targets, Not applicable for a small internal tool. Accept or change?
- why: Non-functional applicability table and input validation for accounts.
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:13:35.918Z
- conflictWithTor: false

## EL-005

- class: requires_human
- resolution: answered
- question: Edge cases. A role change made while the person is signed in applies from their next request. If a task is deleted while someone else has it open, their save is refused with "This task no longer exists" and they return to the list. An Administrator can edit a person's display name; the sign-in email cannot be changed (create a new account and disable the old one). Re-enabling restores sign-in with the same role, tasks still assigned. Status change, reassignment or edit is undone by making another change; no separate undo feature. Accept or change?
- why: Edges of the decisions in EL-001 to EL-003 (sessions in progress, refusals, how changes are undone).
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:13:57.845Z
- conflictWithTor: false

## EL-006

- class: requires_human
- resolution: answered
- question: First Administrator. The first Administrator account (the requester's email) is set up once when the product is first deployed, as part of deployment, not through the app; after that all accounts are created in the app. UAT seeded demo accounts include at least one Administrator and two Members. Accept?
- why: Administrator-only account creation (EL-001) leaves the first account undefined.
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:18:51.084Z
- conflictWithTor: false

## EL-007

- class: requires_human
- resolution: answered
- question: Account list. Visible only to Administrators; shows every account (active and disabled) with display name, email, role and status, sorted alphabetically by display name; a Member who opens it is refused with "You are not allowed to do this"; it is never empty because at least one Administrator always exists. Accept?
- why: Completeness check for lists (content, order, empty state) and the refusal message.
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:21:21.599Z
- conflictWithTor: false

## EL-008

- class: requires_human
- resolution: answered
- question: Concurrent account changes. The second save is refused if the account changed since that Administrator opened it, showing "This account was changed by someone else" with the current version; nothing is overwritten. Accept?
- why: Completeness check for two people able to change the same thing (accounts).
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:21:44.775Z
- conflictWithTor: false

## EL-009

- class: requires_human
- resolution: answered
- question: When a filter ("assigned to me" or a status) matches no tasks, show "No tasks match this filter" with a way to clear the filter; "No tasks yet" with the create link stays for when no tasks exist at all. Accept?
- why: Completeness check for lists (empty filtered result).
- answer: Accept proposal (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:22:13.368Z
- conflictWithTor: false

## EL-010

- class: requires_human
- resolution: answered
- question: Verifier follow-up. (1) Refusing to disable or demote the last active Administrator shows "There must be at least one active Administrator" and nothing changes. (2) While an account is Disabled, an Administrator may still change its display name and its role; the new values apply when it is re-enabled. (3) The "assigned to me" filter and the status filter can be used together. (4) Display name: leading and trailing spaces are removed before the 1–100 check, as for task titles; a name of only spaces is refused. (5) Account list sorted alphabetically by display name, ignoring upper and lower case. (6) A request assigning a task to a Disabled account is refused with "This person's account is disabled" and nothing changes. Accept all, or which should change?
- why: Verifier findings on FR-010, Disabled-account edits, FR-018, FR-001/FR-011, FR-006 and FR-015 needed the owner's decision.
- answer: Accept all (Recommended)
- responder: slack:T0CFZ4ZT20Z:U0CFRUV378D
- timestamp: 2026-12-01T08:30:47.265Z
- conflictWithTor: false
