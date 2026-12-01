# Project Plan — Task Tracker Lite

## 1. About this plan

This plan describes how the team and the client will work together on Task Tracker Lite. It is agreed by the team, early, before a formal contract, and it records our working arrangements — not a legal contract.

- **Team:** Delivery team (internal)
- **Client:** Project requester (internal team)
- **Based on:** the agreed Terms of Reference (TOR), "Terms of Reference: Task Tracker Lite" (TOR-001), agreed 2026-12-01
- **Status:** agreed
- **Agreed on / by:** — (filled when the team agrees the plan; the client does not sign)

### Roles

- **Project owner, customer contact and designated reviewer:** Project requester (Slack user U0CFRUV378D)
- **Approver of each stage:** Project requester, the stage approver (Slack user U0CFRUV378D)
- **Carries out user acceptance testing (UAT) and gives client feedback:** Project requester, the stage approver (Slack user U0CFRUV378D)
- **Production deployer (triggers the production deployment):** Project requester, the stage approver (Slack user U0CFRUV378D)
- **Owns work left open after closure:** Project requester, the project owner (Slack user U0CFRUV378D); tracked as GitHub issues in this project's repository

### Version history

| Version | Date | Agreed by (team) | What changed |
| --- | --- | --- | --- |
|  | 2026-12-01 | team | Agreed |
| 1 | 2026-12-01 | — | First plan |

## 2. Scope

This plan follows the agreed TOR. It does not rewrite the TOR and does not bring an out-of-scope item back in.

- **In scope:** IS-001 (create tasks with a title and description), IS-002 (assign tasks to team members), IS-003 (view tasks and their current status), IS-004 (update task status), IS-005 (persist task information between sessions), IS-006 (support internal team use).
- **Out of scope:** OS-001 (external customer access), OS-002 (payment processing), OS-003 (third-party project-management integrations), OS-004 (advanced analytics), OS-005 (mobile-native applications).

## 3. How we will work together

These are the **minimum** ways of working for the team and the client. They can be strengthened for a given project, but not relaxed.

### Iterations

We work in short, repeating weekly cycles. Each cycle has three steps, in this order: Specification → Research → Prototype.

1. **Specification** — write or update the requirements, based on the agreed TOR.
2. **Research** — study options that can meet those requirements, and record the choice we make.
3. **Prototype** — design and build a prototype from that research, and evaluate it against the requirements.

How we use the time inside a week is up to the team. Progress is shown by a completed cycle and its evidence, not by hours reported.

### Weekly progress measure

We complete at least one complete Specification → Research → Prototype cycle each week. If we do, that week is on plan. If we do not, that week is behind.

| Week starting | Cycle | On plan? (Y/N) | Where to find the evidence | Notes |
| --- | --- | --- | --- | --- |
| Week 1 (date set when work starts) | I-001 | — | Design Prototype document | — |
| Week 2 | I-002 | — | Design Prototype document | — |
| Week 3 | I-003 | — | Design Prototype document | — |

### Evidence

Every prototype is accompanied by evidence — for example test results, screenshots, logs, or verification records — and that evidence is referenced from the Design Prototype document. The client (or any reader) can verify progress themselves, rather than relying on a status report alone.

| Cycle | Kind of evidence | Where it is | What it shows | Scope (IS-nnn) |
| --- | --- | --- | --- | --- |
| I-001 | test results, screenshots | referenced from the Design Prototype document | tasks are created with title and description and are still there in a new session | IS-001, IS-005, IS-006 |
| I-002 | test results, screenshots | referenced from the Design Prototype document | tasks are assigned to team members and listed with their status | IS-002, IS-003 |
| I-003 | test results, verification record | referenced from the Design Prototype document | task status is updated and the full flow works end to end | IS-004 (and IS-001 to IS-006 together) |

### End of each cycle

At the end of each cycle we answer two questions:

1. Does the prototype meet the current requirements?
2. Do those requirements still align with the agreed TOR?

If both answers are yes, that part of the work is done. If not, we improve one of two things:

- **Requirements gap** — the requirements are wrong, incomplete, unclear, or out of line with the TOR, or the prototype showed that. We revise the requirements.
- **Design gap** — the requirements are right, but the prototype does not yet meet them. We revise the design or the prototype.

The TOR is never changed. A change to the TOR means starting a new project.

Each cycle should shrink the gap between the current prototype and the result described in the TOR. We track remaining in-scope items; that list should get shorter, and it must never gain an out-of-scope item.

| After cycle | In-scope items done | In-scope items remaining | Open gap (if any) | Notes |
| --- | --- | --- | --- | --- |
| I-001 | — | IS-001 to IS-006 | — | filled at the end of the cycle |

## 4. Planned work

One week per cycle, with at least one complete cycle per week, is the minimum.

| Cycle | Week starting | Scope (IS-nnn) | Specification aim | Research question | Prototype aim |
| --- | --- | --- | --- | --- | --- |
| I-001 | Week 1 (date set when work starts) | IS-001, IS-005, IS-006 | Requirements for creating a task (title, description), keeping task data between sessions, and use by the internal team | How tasks are stored so they persist between sessions, and how internal team members are distinguished | A browser page where a team member creates a task that is still there after signing in again |
| I-002 | Week 2 | IS-002, IS-003 | Requirements for assigning a task to a team member and for viewing tasks with their current status | How assignment and task permissions work for the team's users | Assign tasks to team members and list tasks with their status |
| I-003 | Week 3 | IS-004, IS-001, IS-002, IS-003, IS-005, IS-006 | Requirements for updating task status, and acceptance criteria for the whole product | Which status values and transitions are needed, and who may change them | Update task status and walk through create, assign, view and update with persisted data |

**Where we keep the work.** Documents and working material are kept in this project's GitHub repository, which the client can read. Work left open after closure is tracked there as GitHub issues.

## 5. Economic evaluation

This section is used to decide whether a contract is financially worthwhile, and to set a price that is commercially reasonable, profitable for us, and justifiable to the customer. The price balances three factors: (a) our delivery cost, (b) our profitability, and (c) what the customer can afford. It is a planning evaluation, not an invoice.

The unit of effort is **person-days**. Final person-day estimates and economic assumptions come from a named human estimator. Suggested durations are marked as suggestions only.

**Work and effort** (person-days; final figures from the human estimator)

| Cycle | Scope (IS-nnn) | Work required | Suggested duration (optional, marked as suggestion) | Final person-days (human) |
| --- | --- | --- | --- | --- |
| I-001 | IS-001, IS-005, IS-006 | specify, research and prototype task creation and persistence for internal users | suggestion only: 3 | 3 |
| I-002 | IS-002, IS-003 | specify, research and prototype assignment and task viewing with status | suggestion only: 3 | 3 |
| I-003 | IS-004, IS-001, IS-002, IS-003, IS-005, IS-006 | specify, research and prototype status updates; end-to-end check | suggestion only: 2 | 2 |
| **Total** |  |  |  | 8 |

**(a) Delivery cost.**

- Human effort, including supervision, review, decisions, and management (person-days): 8 (the total above)
- Operational costs and other resources: hosting and database for UAT and production (amount to be agreed)
- Delivery-cost total (once a day rate is agreed): to be agreed

**(b) Our profitability.**

- Target or required margin: to be agreed
- Assessment: to be agreed once a day rate is set

**(c) Customer affordability.**

- Known budget and price expectations: not yet known (internal project)
- Assessment: to be agreed

**Assumptions for this project** (from the human estimator)

- Day rate and currency: to be agreed
- What a person-day means (hours): 8 hours
- What is included or excluded: client review time is excluded
- Indicative contract price (once a day rate is agreed): to be agreed

**Estimator**

- Name: Project requester
- Date: 2026-12-01

The client sees this section as part of the same plan. The team fills it in (the client is never asked for these figures), presents the plan, gathers the client's feedback, and iterates. Approval of the plan remains team only.

## 6. Risks

| ID | Risk | Internal or external | Scope affected | What we will do | Owner |
| --- | --- | --- | --- | --- | --- |
| R-001 | Whether the product has one user or many, their roles, and how accounts are created is not yet decided; this affects assignment and permissions | internal | IS-002, IS-004, IS-006 | Decide it with the project owner during the requirements specification, before cycle I-002 | Project requester |
| R-002 | The sign-in provider for real users in production is not yet chosen | internal | IS-006 | Decide it during design, before the release | Project requester |
| R-003 | The project depends on access to a suitable development and hosting environment (TOR 5.3) | external | IS-005, IS-006 | Confirm access to the hosting and database before cycle I-001 starts | Delivery team |
| R-004 | The project owner is the only reviewer and approver, so their availability sets the pace | internal | — | Agree review times each week; a week waiting on review is reported as behind | Project requester |

## 7. Documents we will produce

A short index of the documents for this project and the standards or work-product references they satisfy. This list is not updated after the plan is agreed. The current status of each document is kept in the project record in the repository, not in this plan.

| Document | What it is for | Standard / reference |
| --- | --- | --- |
| Terms of Reference (also the statement of work) | Agreed scope and purpose | WP-PS-SOW-01, A2-01 |
| This project plan (including the economic evaluation, risks, and this index) | Working arrangements, economic evaluation, and risks | WP-PS-PLAN-xx, WP-PP-COST-01, WP-SE-RISK-01, WP-SE-IA-04 |
| Requirements specification (SRS) | What will be built | WP-SR-RS-01 |
| Design and Design Prototype | How it will be built, and the evidence for each prototype | WP-SA-SD-01, WP-SA-PT-01 |
