# Project Plan: Task Tracker Lite

## 1. About this plan

This plan describes how the team and the client will work together on Task Tracker Lite. The team agrees it early, before any formal contract. It records our working arrangements and is not a legal contract.

- **Team:** Anak (PM), supported by the delivery team
- **Client:** Anak (PM and sole operator). There are no other stakeholders.
- **Based on:** the agreed Terms of Reference (TOR), "Terms of Reference: Task Tracker Lite" (TOR-001), agreed 2026-11-30
- **Status:** agreed
- **Agreed on / by:** to be filled when the team agrees the plan

### Roles and responsibilities

| Responsibility | Role | Person | Slack user |
| --- | --- | --- | --- |
| Approves requirements, this plan, and final deliverables | Gate approver (owner, PM) | Anak | U0CFRUV378D |
| Carries out user acceptance testing (UAT) and gives client feedback | Gate approver | Anak | U0CFRUV378D |
| Triggers the production deployment | Gate approver | Anak | U0CFRUV378D |
| Owns work left open after closure | Owner (PM) | Anak | U0CFRUV378D |

Work left open after closure is listed in the closure report, and Anak owns it from then on.

### Version history

| Version | Date | Agreed by (team) | What changed |
| --- | --- | --- | --- |
|  | 2026-11-30 | team | Agreed |
| 1 | 2026-11-30 | — | First plan |

## 2. Scope

This plan follows the agreed TOR. It does not rewrite the TOR, and it does not bring an out-of-scope item back in.

- **In scope:** IS-001 (create tasks with a title and description), IS-002 (view tasks and their current status), IS-003 (update task status), IS-004 (persist task information between sessions), IS-005 (internal use by a single user, the owner).
- **Out of scope:** OS-001, OS-002, OS-003, OS-004, OS-005, OS-006.

## 3. How we will work together

These are the **minimum** ways of working for the team and the client. We can strengthen them for this project, but we cannot relax them.

### Iterations

We work in short, repeating cycles. Each cycle has three steps, in this order:

1. **Specification:** write or update the requirements, based on the agreed TOR.
2. **Research:** study options that can meet those requirements, and record the choice we make.
3. **Prototype:** design and build a prototype from that research, and evaluate it against the requirements.

The team decides how to use the time inside a week. Progress is shown by a completed cycle and its evidence, not by hours reported.

### Weekly progress measure

We run a weekly Specification → Research → Prototype cycle and complete at least one full cycle each week. If we do, that week is on plan. If we do not, that week is behind.

| Week starting | Cycle | On plan? (Y/N) | Where to find the evidence | Notes |
| --- | --- | --- | --- | --- |
| 2026-12-07 | I-001 | | Design Prototype document | |
| 2026-12-14 | I-002 | | Design Prototype document | |
| 2026-12-21 | I-003 | | Design Prototype document | |

### Evidence

Every prototype comes with evidence, such as test results, screenshots, logs, or verification records. That evidence is referenced from the Design Prototype document, so the client (or any reader) can check progress for themselves instead of relying on a status report alone.

| Cycle | Kind of evidence | Where it is | What it shows | Scope (IS-nnn) |
| --- | --- | --- | --- | --- |
| I-001 | Test results and screenshots | Referenced from the Design Prototype document | Tasks can be created and viewed, and they are still there in a new session | IS-001, IS-002, IS-004 |
| I-002 | Test results and verification records | Referenced from the Design Prototype document | Status can be updated, and only the owner's account can sign in | IS-003, IS-005 |
| I-003 | UAT record and release verification record | Referenced from the Design Prototype document | The owner accepted the build in UAT and it runs in production | IS-001, IS-002, IS-003, IS-004, IS-005 |

### End of each cycle

At the end of each cycle we answer two questions:

1. Does the prototype meet the current requirements?
2. Do those requirements still align with the agreed TOR?

If both answers are yes, that part of the work is done. If not, we fix one of two things:

- **Requirements gap:** the requirements are wrong, incomplete, unclear, or out of line with the TOR, or the prototype showed this. We revise the requirements.
- **Design gap:** the requirements are right, but the prototype does not meet them yet. We revise the design or the prototype.

The TOR is never changed. A change to the TOR means starting a new project.

Each cycle should shrink the gap between the current prototype and the result described in the TOR. We track the in-scope items that remain. That list should get shorter, and it must never gain an out-of-scope item.

| After cycle | In-scope items done | In-scope items remaining | Open gap (if any) | Notes |
| --- | --- | --- | --- | --- |
| I-001 | | | | |
| I-002 | | | | |
| I-003 | | | | |

## 4. Planned work

Each cycle takes one week, and we complete at least one full cycle per week. The TOR sets no delivery date. The week dates below are the agreed planning dates.

| Cycle | Week starting | Scope (IS-nnn) | Specification aim | Research question | Prototype aim |
| --- | --- | --- | --- | --- | --- |
| I-001 | 2026-12-07 | IS-001, IS-002, IS-004 | Requirements for creating a task (title, description), listing tasks with their status, and keeping data between sessions | How should tasks be stored so they persist between sessions? | A browser page where tasks can be created and listed, with data saved |
| I-002 | 2026-12-14 | IS-003, IS-005 | Requirements for changing a task's status and for access limited to the single owner | How should sign-in with Google be limited to the owner's account? | Status updates and owner-only sign-in added to the prototype |
| I-003 | 2026-12-21 | IS-001, IS-002, IS-003, IS-004, IS-005 | Final acceptance criteria against the agreed requirements | What fixes does the owner's UAT walkthrough need before release? | The UAT build, fixes from the walkthrough, and the production release |

**Production deployment.** The gate approver (Anak, Slack user U0CFRUV378D) triggers the production deployment, after UAT has been accepted. UAT runs on a preview deployment and the release runs on a production deployment.

**Where we keep the work.** All documents and working material are kept in the project's shared document repository, which the client can see.

## 5. Economic evaluation

This section is used to decide whether the work is financially worthwhile and to set a price that is commercially reasonable, profitable for us, and justifiable to the customer. The price balances three factors: (a) our delivery cost, (b) our profitability, and (c) what the customer can afford. It is a planning evaluation, not an invoice.

The unit of effort is **person-days**. The final person-day figures and assumptions below come from the named human estimator. The suggested durations are suggestions only.

**Work and effort** (person-days; final figures from the human estimator)

| Cycle | Scope (IS-nnn) | Work required | Suggested duration (optional, marked as suggestion) | Final person-days (human) |
| --- | --- | --- | --- | --- |
| I-001 | IS-001, IS-002, IS-004 | Specify, research, and build task creation, task listing, and persistence | 3 (suggestion only) | 3 |
| I-002 | IS-003, IS-005 | Specify, research, and build status updates and owner-only sign-in | 3 (suggestion only) | 3 |
| I-003 | IS-001, IS-002, IS-003, IS-004, IS-005 | UAT walkthrough, fixes, and production release | 2 (suggestion only) | 2 |
| **Total** | | | 8 (suggestion only) | 8 |

**(a) Delivery cost.** The human effort, operational costs, and resources needed to complete the work, including the human time to supervise, review, decide, and manage.

- Human effort, including supervision, review, decisions, and management (person-days): 8, included in the figures above
- Operational costs and other resources: to be agreed
- Delivery-cost total (once a day rate is agreed): to be agreed

**(b) Our profitability.**

- Target or required margin: to be agreed
- Assessment: to be agreed. This is an internal tool for the owner.

**(c) Customer affordability.**

- Known budget and price expectations: not yet known
- Assessment: to be agreed

**Assumptions for this project** (from the human estimator)

- Day rate and currency: to be agreed
- What a person-day means (hours): 8 hours
- What is included or excluded: the owner's review and decision time is included
- Indicative contract price (once a day rate is agreed): to be agreed

**Estimator**

- Name: Anak
- Date: 2026-11-30

The client sees this section as part of the same plan. The team fills it in (the client is never asked for these figures), presents the plan, collects the client's feedback, and revises the plan. Only the team approves the plan.

## 6. Risks

| ID | Risk | Internal or external | Scope affected | What we will do | Owner |
| --- | --- | --- | --- | --- | --- |
| R-001 | Anak is the owner, the only user, the approver, and the UAT tester, so every approval and all feedback depend on one person | Internal | IS-001, IS-002, IS-003, IS-004, IS-005 | Plan review and UAT time into each week, and keep each decision short and recorded | Anak (PM) |
| R-002 | Multi-user features were removed from scope. If other people need access later, that is outside this project | External | IS-005 | Keep OS-006 out of scope. Any need for more users starts a new project | Anak (PM) |
| R-003 | The work depends on access to suitable development and hosting environments | External | IS-004 | Confirm environment access during I-001, before the build starts | Anak (PM) |

## 7. Documents we will produce

A short index of the documents for this project and the standards or work-product references they meet. This list is not updated after the plan is agreed, so it does not record document status. The current status of each document is kept in the project record, not in this plan.

| Document | What it is for | Standard / reference |
| --- | --- | --- |
| Terms of Reference (also the statement of work) | Agreed scope and purpose | WP-PS-SOW-01, A2-01 |
| This project plan (including the economic evaluation, risks, and this index) | Working arrangements, economic evaluation, and risks | WP-PS-PLAN-01, WP-PP-COST-01, WP-SE-RISK-01, WP-SE-IA-04 |
| Requirements specification (SRS) | What will be built | WP-SR-RS-01 |
| Design and Design Prototype | How it will be built, and the evidence for each prototype | WP-SA-SD-01, WP-SA-PT-01 |
| Closure report | What was delivered, and the work left open after closure with its owner | — |
