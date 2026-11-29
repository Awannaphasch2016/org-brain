# Project Plan — Task Tracker Lite

## 1. About this plan

This plan describes how the team and the client will work together on Task Tracker Lite. The team agrees it early, before a formal contract. It records our working arrangements and is not a legal contract.

- **Team:** Wewebplus
- **Client:** Project Manager, Wewebplus
- **Based on:** the agreed Terms of Reference (TOR), "Terms of Reference: Task Tracker Lite" (TOR-001), agreed 2026-11-29
- **Status:** agreed
- **Agreed on / by:** — (filled when the team agrees the plan; the client does not sign)

### Version history

| Version | Date | Agreed by (team) | What changed |
| --- | --- | --- | --- |
|  | 2026-11-29 | team | Agreed |
| 1 | 2026-11-29 | — | First plan |

## 2. Scope

This plan cites the agreed TOR and does not rewrite it. No out-of-scope item is brought back in.

- **In scope:** IS-001 (create tasks with a title and description), IS-002 (assign tasks to team members), IS-003 (view tasks and their current status), IS-004 (update task status), IS-005 (persist task information between sessions), IS-006 (support internal team use).
- **Out of scope:** OS-001 (external customer access), OS-002 (payment processing), OS-003 (third-party project-management integrations), OS-004 (advanced analytics), OS-005 (mobile-native applications).

## 3. How we will work together

These are the **minimum** ways of working for the team and the client. They can be strengthened for a given project, but not relaxed.

### Iterations

We work in short, repeating cycles. Each cycle has three steps, in this order:

1. **Specification**: write or update the requirements, based on the agreed TOR.
2. **Research**: study options that can meet those requirements, and record the choice we make.
3. **Prototype**: design and build a prototype from that research, and evaluate it against the requirements.

The team decides how to use the time inside a week. A completed cycle and its evidence show progress. Hours reported do not.

### Weekly progress measure

We run a weekly Specification → Research → Prototype cycle and complete at least one full cycle each week. If we do, that week is on plan. If we do not, that week is behind.

| Week starting | Cycle | On plan? (Y/N) | Where to find the evidence | Notes |
| --- | --- | --- | --- | --- |
| to be agreed | I-001 | — | Design Prototype document | Not started |
| to be agreed | I-002 | — | Design Prototype document | Not started |
| to be agreed | I-003 | — | Design Prototype document | Not started |

### Evidence

Every prototype comes with evidence, such as test results, screenshots, logs, or verification records. The Design Prototype document references that evidence. The client, or any reader, can then check progress directly instead of relying on a status report alone.

| Cycle | Kind of evidence | Where it is | What it shows | Scope (IS-nnn) |
| --- | --- | --- | --- | --- |
| I-001 | test results, screenshots | Design Prototype document | Tasks can be created and are still there after a new session | IS-001, IS-005 |
| I-002 | test results, screenshots | Design Prototype document | Tasks can be assigned to internal team members and permissions apply | IS-002, IS-006 |
| I-003 | test results, verification record | Design Prototype document | Tasks and their status can be viewed and updated, end to end | IS-003, IS-004 |

### End of each cycle

At the end of each cycle we answer two questions:

1. Does the prototype meet the current requirements?
2. Do those requirements still align with the agreed TOR?

If both answers are yes, that part of the work is done. If not, we take one of two routes:

- **Requirements gap**: the requirements are wrong, incomplete, unclear, or out of line with the TOR, or the prototype has shown this. We revise the requirements.
- **Design gap**: the requirements are right, but the prototype does not meet them yet. We revise the design or the prototype.

The TOR is never changed. A change to the TOR means starting a new project.

Each cycle should narrow the gap between the current prototype and the result the TOR describes. We track the remaining in-scope items. That list should get shorter, and it must never gain an out-of-scope item.

| After cycle | In-scope items done | In-scope items remaining | Open gap (if any) | Notes |
| --- | --- | --- | --- | --- |
| I-001 | IS-001, IS-005 | IS-002, IS-003, IS-004, IS-006 | none | Planned |
| I-002 | IS-001, IS-002, IS-005, IS-006 | IS-003, IS-004 | none | Planned |
| I-003 | IS-001 to IS-006 | none | none | Planned |

## 4. Planned work

The minimum is one cycle per week, with at least one complete cycle each week. The TOR sets no delivery dates, so the team will agree start weeks when work begins.

| Cycle | Week starting | Scope (IS-nnn) | Specification aim | Research question | Prototype aim |
| --- | --- | --- | --- | --- | --- |
| I-001 | to be agreed | IS-001, IS-005 | Requirements for creating a task (title, description) and for keeping task data between sessions | Which web stack and data store suit a small internal, browser-based tool? | Create tasks in the browser and show they persist after a new session |
| I-002 | to be agreed | IS-002, IS-006 | Requirements for assigning tasks, distinguishing internal users, and task permissions | How should internal users be identified and permissions be enforced? | Assign tasks to team members, with internal-only access |
| I-003 | to be agreed | IS-003, IS-004 | Requirements for viewing tasks and their status and for updating status | Which status values and transitions are needed, and how should the task list be presented? | View tasks and status, update status, and demonstrate the TOR acceptance criteria end to end |

**Where we keep the work.** All documents and working material are kept in the project's shared document repository. The client, the Project Manager at Wewebplus, has full access to it.

## 5. Economic evaluation

We use this section to decide whether a contract is financially worthwhile and to set a price that is commercially reasonable, profitable for us, and justifiable to the customer. The price balances three factors: (a) our delivery cost, (b) our profitability, and (c) what the customer can afford. It is a planning evaluation, not an invoice.

Effort is measured in **person-days**. The final figures and assumptions below come from the named human estimator.

**Work and effort** (person-days; final figures from the human estimator)

| Cycle | Scope (IS-nnn) | Work required | Suggested duration (optional, marked as suggestion) | Final person-days (human) |
| --- | --- | --- | --- | --- |
| I-001 | IS-001, IS-005 | Specify, research, prototype and evaluate task creation and persistence | 3 person-days (suggestion only) | 3 |
| I-002 | IS-002, IS-006 | Specify, research, prototype and evaluate task assignment, internal users and permissions | 3 person-days (suggestion only) | 3 |
| I-003 | IS-003, IS-004 | Specify, research, prototype and evaluate task viewing and status updates, plus the end-to-end acceptance demonstration | 3 person-days (suggestion only) | 3 |
| **Total** |  |  |  | 9 |

**(a) Delivery cost.** The human effort, operational costs, and resources needed to complete the work. This includes human time to supervise, review, decide, and manage.

- Human effort, including supervision, review, decisions, and management (person-days): 9
- Operational costs and other resources: to be agreed (development and hosting environment, TOR 5.3)
- Delivery-cost total (once a day rate is agreed): to be agreed

**(b) Our profitability.** Whether the contract would generate enough value for the effort and costs.

- Target or required margin: to be agreed
- Assessment: to be agreed once a day rate is set

**(c) Customer affordability.** Whether a reasonable price would fit the customer's budget and expectations.

- Known budget and price expectations: not yet known
- Assessment: to be agreed

**Assumptions for this project** (from the human estimator)

- Day rate and currency: to be agreed
- What a person-day means (hours): 8 hours
- What is included or excluded: includes specification, research, prototype and evaluation work for each cycle. Commercial terms for client review time are to be agreed.
- Indicative contract price (once a day rate is agreed): to be agreed

**Estimator**

- Name: Anak
- Date: 2026-11-29

The client sees this section as part of the same plan. The team fills it in, and the client is never asked for these figures. The team then presents the plan, gathers the client's feedback, and iterates. Approval of the plan remains with the team only.

## 6. Risks

| ID | Risk | Internal or external | Scope affected | What we will do | Owner |
| --- | --- | --- | --- | --- | --- |
| R-001 | Access to a suitable development and hosting environment (TOR 5.3) is late or unavailable | external | IS-005, IS-006 | Confirm environment access before I-001 starts, and raise any delay at the end of the first cycle | Project Manager, Wewebplus |
| R-002 | One person holds every project role, including the reviewer, so reviews and approvals can become a bottleneck | internal | — | Agree a fixed review slot at the end of each weekly cycle, and keep evidence ready for quick review | Project Manager, Wewebplus |

## 7. Documents we will produce

| Document | What it is for | Standard / reference | Status |
| --- | --- | --- | --- |
| Terms of Reference (also the statement of work) | Agreed scope and purpose | WP-PS-SOW-01, A2-01 | agreed |
| This project plan (including the economic evaluation, risks, and this index) | Working arrangements, economic evaluation, and risks | WP-PS-PLAN-xx, WP-PP-COST-01, WP-SE-RISK-01, WP-SE-IA-04 | draft |
| Requirements specification (SRS) | What will be built | WP-SR-RS-01 | not yet |
| Design and Design Prototype | How it will be built, and the evidence for each prototype | WP-SA-SD-01, WP-SA-PT-01 | not yet |
