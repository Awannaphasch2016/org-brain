# Project Plan — Task Tracker Lite

## 1. About this plan

This plan describes how the team and the client will work together on Task Tracker Lite. It is agreed by the team, early, before a formal contract, and it records our working arrangements — not a legal contract.

- **Team:** wewebplus delivery team
- **Client:** PM, wewebplus
- **Based on:** the agreed Terms of Reference (TOR), "Terms of Reference — Task Tracker Lite", Baseline ID TOR-001, agreed 2026-11-29
- **Status:** draft
- **Agreed on / by:** — (filled when the team agrees the plan; the client does not sign)

### Version history

| Version | Date | Agreed by (team) | What changed |
| --- | --- | --- | --- |
| 1 | 2026-11-29 | — | First plan |

## 2. Scope

This plan follows the agreed TOR. It does not rewrite the TOR and does not bring an out-of-scope item back in.

- **In scope:** IS-001 (create tasks with a title and description), IS-002 (assign tasks to team members), IS-003 (view tasks and their current status), IS-004 (update task status), IS-005 (persist task information between sessions), IS-006 (support internal team use).
- **Out of scope:** OS-001 (external customer access), OS-002 (payment processing), OS-003 (third-party project-management integrations), OS-004 (advanced analytics), OS-005 (mobile-native applications).

## 3. How we will work together

These are the **minimum** ways of working for the team and the client. They can be strengthened for a given project, but not relaxed.

### Iterations

We work in short, repeating weekly cycles. Each cycle has three steps, in this order:

1. **Specification** — write or update the requirements, based on the agreed TOR.
2. **Research** — study options that can meet those requirements, and record the choice we make.
3. **Prototype** — design and build a prototype from that research, and evaluate it against the requirements.

How we use the time inside a week is up to the team. Progress is shown by a completed cycle and its evidence, not by hours reported.

### Weekly progress measure

We complete at least one full Specification → Research → Prototype cycle each week. If we do, that week is on plan. If we do not, that week is behind.

| Week starting | Cycle | On plan? (Y/N) | Where to find the evidence | Notes |
| --- | --- | --- | --- | --- |
| to be set at start | I-001 | — | Design Prototype document | not started |

### Evidence

Every prototype is accompanied by evidence — for example test results, screenshots, logs, or verification records — and that evidence is referenced from the Design Prototype document. The client (or any reader) can verify progress themselves, rather than relying on a status report alone.

| Cycle | Kind of evidence | Where it is | What it shows | Scope (IS-nnn) |
| --- | --- | --- | --- | --- |
| I-001 | test results / screenshots | Design Prototype document | tasks can be created by signed-in team members | IS-001, IS-006 |
| I-002 | test results / screenshots | Design Prototype document | tasks can be assigned and viewed with status | IS-002, IS-003 |
| I-003 | test results / verification records | Design Prototype document | status updates persist between sessions | IS-004, IS-005 |

### End of each cycle

At the end of each cycle we answer two questions:

1. Does the prototype meet the current requirements?
2. Do those requirements still align with the agreed TOR?

If both answers are yes, that part of the work is done. If not, we improve one of two things:

- **Requirements gap** — the requirements are wrong, incomplete, unclear, or out of line with the TOR, or the prototype showed that. We revise the requirements.
- **Design gap** — the requirements are right, but the prototype does not yet meet them. We revise the design or the prototype.

The agreed TOR is never changed. A change to the TOR means starting a new project.

Each cycle should shrink the gap between the current prototype and the result described in the TOR. We track remaining in-scope items; that list should get shorter, and it must never gain an out-of-scope item.

| After cycle | In-scope items done | In-scope items remaining | Open gap (if any) | Notes |
| --- | --- | --- | --- | --- |
| I-001 | — | IS-001 to IS-006 | none | not started |

## 4. Planned work

One week per cycle, with at least one complete cycle per week, is the minimum. No delivery date is set in the TOR, so week-starting dates are set when work begins.

| Cycle | Week starting | Scope (IS-nnn) | Specification aim | Research question | Prototype aim |
| --- | --- | --- | --- | --- | --- |
| I-001 | week 1 (date to be set) | IS-001, IS-006 | Requirements for task creation and for internal users and task permissions | How do team members sign in, and which permissions apply to tasks? | Browser page where a signed-in team member creates a task with title and description |
| I-002 | week 2 (date to be set) | IS-002, IS-003 | Requirements for assigning tasks and viewing tasks with status | How should task lists be shown and filtered for each team member? | Assign a task to a team member and view tasks with their current status |
| I-003 | week 3 (date to be set) | IS-004, IS-005 | Requirements for status changes and for keeping task data between sessions | Which storage approach keeps task data reliably between sessions? | Update task status and show the change persists after signing out and back in |

**Where we keep the work.** Documents and working material are shared with the client in the project's shared document workspace at wewebplus.

## 5. Economic evaluation

This section is used to decide whether a contract is financially worthwhile, and to set a price that is commercially reasonable, profitable for us, and justifiable to the customer. The price balances three factors: (a) our delivery cost, (b) our profitability, and (c) what the customer can afford. It is a planning evaluation, not an invoice.

The unit of effort is **person-days**. Final person-day estimates and economic assumptions must come from the named human estimator. Suggested durations below are suggestions only. Final figures are pending confirmation by the team approver; a dash (—) in the final column means no final figure has been confirmed yet.

**Work and effort** (person-days; final figures from the human estimator)

| Cycle | Scope (IS-nnn) | Work required | Suggested duration (optional, marked as suggestion) | Final person-days (human) |
| --- | --- | --- | --- | --- |
| I-001 | IS-001, IS-006 | Specify task creation and user access; research sign-in and permissions; build and evaluate task-creation prototype | 3 person-days (suggestion only) | — |
| I-002 | IS-002, IS-003 | Specify assignment and task views; research list display; build and evaluate assignment and view prototype | 3 person-days (suggestion only) | — |
| I-003 | IS-004, IS-005 | Specify status updates and persistence; research storage; build and evaluate status update with persisted data | 3 person-days (suggestion only) | — |
| **Total** |  |  | 9 person-days (suggestion only) | — |

**(a) Delivery cost.** The human effort, operational costs, and resources needed to complete the work, including the human time to supervise, review, decide, and manage.

- Human effort, including supervision, review, decisions, and management (person-days): pending approver confirmation
- Operational costs and other resources: pending approver confirmation (includes a development and hosting environment, TOR 5.3)
- Delivery-cost total (once a day rate is agreed): to be agreed

**(b) Our profitability.**

- Target or required margin: pending approver confirmation
- Assessment: pending approver confirmation

**(c) Customer affordability.**

- Known budget and price expectations: not yet known
- Assessment: pending approver confirmation

**Assumptions for this project** (from the human estimator)

- Day rate and currency: to be agreed
- What a person-day means (hours): pending approver confirmation
- What is included or excluded: pending approver confirmation
- Indicative contract price (once a day rate is agreed): to be agreed

**Estimator**

- Name: pending approver confirmation
- Date: pending approver confirmation

The client sees this section as part of the same plan. The team fills it in (the client is never asked for these figures), presents the plan, gathers the client's feedback, and iterates. Approval of the plan remains with the team only.

## 6. Risks

| ID | Risk | Internal or external | Scope affected | What we will do | Owner |
| --- | --- | --- | --- | --- | --- |
| R-001 | Access to a suitable development and hosting environment is not ready when cycles start (TOR 5.3) | external | IS-005, IS-006 | Confirm environment access before week 1; raise any delay at the end of the first cycle | PM, wewebplus |
| R-002 | Rules for "appropriate task permissions" are unclear | internal | IS-006 | Settle permission rules in the I-001 specification step and confirm them with the PM | Team |

## 7. Documents we will produce

| Document | What it is for | Standard / reference | Status |
| --- | --- | --- | --- |
| Terms of Reference (also the statement of work) | Agreed scope and purpose | WP-PS-SOW-01, A2-01 | agreed |
| This project plan (including the economic evaluation, risks, and this index) | Working arrangements, economic evaluation, and risks | WP-PS-PLAN-xx, WP-PP-COST-01, WP-SE-RISK-01, WP-SE-IA-04 | draft |
| Requirements specification (SRS) | What will be built | WP-SR-RS-01 | not yet |
| Design and Design Prototype | How it will be built, and the evidence for each prototype | WP-SA-SD-01, WP-SA-PT-01 | not yet |
