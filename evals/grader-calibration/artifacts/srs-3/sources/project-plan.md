# Project Plan — Task Tracker Lite

## 1. About this plan

This plan describes how the team and the client will work together on Task Tracker Lite. The team agrees it early, before a formal contract. It records our working arrangements and is not a legal contract.

- **Team:** examplecorp
- **Client:** Alex (PM, examplecorp)
- **Based on:** the agreed Terms of Reference (TOR), "Task Tracker Lite — Terms of Reference", Baseline ID TOR-001
- **Status:** agreed
- **Agreed on / by:** not yet agreed. This is filled in when the team agrees the plan. The client does not sign.

### Version history

| Version | Date | Agreed by (team) | What changed |
| --- | --- | --- | --- |
|  | 2026-11-30 | team | Agreed |
| 1 | 2026-11-30 | — | First plan |

### Delivery roles

- **Production deployment:** the gate approver role triggers the production deployment. Alex (PM, examplecorp; Slack user U0APPROVER1) holds that role.
- **User acceptance testing (UAT):** Alex (PM, examplecorp) carries out UAT on the UAT environment and is the only person who gives client feedback.
- **Work left open after closure:** Alex (PM, examplecorp) owns any work left open after closure. It is tracked only as a list in the closure report.
- **Approval of requirements and final deliverables:** Alex (PM, examplecorp), the designated reviewer named in the TOR.

## 2. Scope

This plan cites the agreed TOR. It does not rewrite the TOR, and it does not bring an out-of-scope item back in.

- **In scope:** IS-001 (create tasks with a title and description), IS-002 (view tasks and their current status), IS-003 (update task status), IS-004 (persist task information between sessions), IS-005 (support personal internal use by one user), IS-006 (restrict access to the single user through sign-in).
- **Out of scope:** OS-001 (external customer access), OS-002 (payment processing), OS-003 (third-party project-management integrations), OS-004 (advanced analytics), OS-005 (mobile-native applications), OS-006 (multiple users and assigning tasks to team members).

## 3. How we will work together

These are the **minimum** ways of working for the team and the client. A project can strengthen them but cannot relax them.

### Iterations

We work in short, repeating cycles. Each cycle has three steps, in this order:

1. **Specification:** write or update the requirements, based on the agreed TOR.
2. **Research:** study options that can meet those requirements, and record the choice we make.
3. **Prototype:** design and build a prototype from that research, and evaluate it against the requirements.

How we use the time inside a week is up to the team. A completed cycle and its evidence show progress. Hours reported do not.

### Weekly progress measure

We work in a weekly Specification → Research → Prototype cycle and complete at least one full cycle each week. A week with a completed cycle is on plan. A week without one is behind.

| Week starting | Cycle | On plan? (Y/N) | Where to find the evidence | Notes |
| --- | --- | --- | --- | --- |
| Week 1 (date to be agreed) | I-001 | — | Design Prototype document | Filled in during delivery |
| Week 2 (date to be agreed) | I-002 | — | Design Prototype document | Filled in during delivery |
| Week 3 (date to be agreed) | I-003 | — | Design Prototype document | Filled in during delivery |

### Evidence

Every prototype comes with evidence, such as test results, screenshots, logs or verification records. The Design Prototype document references that evidence, so the client or any reader can check progress for themselves instead of relying on a status report.

| Cycle | Kind of evidence | Where it is | What it shows | Scope (IS-nnn) |
| --- | --- | --- | --- | --- |
| I-001 | test results and screenshots | Design Prototype document | Tasks can be created and viewed with their status, and they persist between sessions | IS-001, IS-002, IS-004 |
| I-002 | test results and screenshots | Design Prototype document | Task status can be updated, and the update persists | IS-003 |
| I-003 | test results and verification records | Design Prototype document | Only the single signed-in user can reach the application | IS-005, IS-006 |

### End of each cycle

At the end of each cycle we answer two questions:

1. Does the prototype meet the current requirements?
2. Do those requirements still align with the agreed TOR?

If both answers are yes, that part of the work is done. If either answer is no, we improve one of two things:

- **Requirements gap:** the requirements are wrong, incomplete, unclear or out of line with the TOR, or the prototype showed that. We revise the requirements.
- **Design gap:** the requirements are right, but the prototype does not meet them yet. We revise the design or the prototype.

The TOR is never changed. A change to the TOR means starting a new project.

Each cycle should shrink the gap between the current prototype and the result the TOR describes. We track the in-scope items that remain. That list should get shorter, and it must never gain an out-of-scope item.

| After cycle | In-scope items done | In-scope items remaining | Open gap (if any) | Notes |
| --- | --- | --- | --- | --- |
| I-001 | IS-001, IS-002, IS-004 (planned) | IS-003, IS-005, IS-006 | none expected | Filled in during delivery |
| I-002 | IS-003 (planned) | IS-005, IS-006 | none expected | Filled in during delivery |
| I-003 | IS-005, IS-006 (planned) | none | none expected | Filled in during delivery |

## 4. Planned work

Each cycle lasts one week and contains at least one complete cycle. The TOR sets no delivery date, so start dates are still to be agreed.

| Cycle | Week starting | Scope (IS-nnn) | Specification aim | Research question | Prototype aim |
| --- | --- | --- | --- | --- | --- |
| I-001 | Week 1 (date to be agreed) | IS-001, IS-002, IS-004 | Requirements for creating tasks (title, description), listing tasks with status, and persisting data | How will task data be stored so that it persists between sessions in UAT and in production? | Web pages to create and view tasks, with data that persists, evaluated against the requirements |
| I-002 | Week 2 (date to be agreed) | IS-003 | Requirements for task statuses and status changes | Which set of statuses, and which way of changing them, fits the single user's workflow? | Status updates in the web interface, persisted, evaluated against the requirements |
| I-003 | Week 3 (date to be agreed) | IS-005, IS-006 | Requirements for sign-in and personal use by the single user | How is the single account provisioned, with a demo identity in UAT and email and password sign-in in production? | Sign-in that restricts access to the single user, evaluated on the UAT environment |

**Where we keep the work.** Documents and working material are kept in the project's shared document repository. The client reviews the prototype on a protected UAT preview link.

## 5. Economic evaluation

This section helps decide whether a contract is financially worthwhile and sets a price that is commercially reasonable, profitable for us and justifiable to the customer. The price balances three factors: (a) our delivery cost, (b) our profitability, and (c) what the customer can afford. It is a planning evaluation, not an invoice.

The unit of effort is **person-days**. Final person-day estimates and economic assumptions come from a named human estimator. Suggested durations are marked as suggestions only and are not final figures.

**Work and effort** (person-days; final figures from the human estimator)

| Cycle | Scope (IS-nnn) | Work required | Suggested duration (optional, marked as suggestion) | Final person-days (human) |
| --- | --- | --- | --- | --- |
| I-001 | IS-001, IS-002, IS-004 | Specify, research, prototype and evaluate task creation, task viewing and data persistence, including review and supervision | 3 person-days (suggestion only) | 3 |
| I-002 | IS-003 | Specify, research, prototype and evaluate task status updates, including review and supervision | 2 person-days (suggestion only) | 2 |
| I-003 | IS-005, IS-006 | Specify, research, prototype and evaluate single-user sign-in and account provisioning, including review and supervision | 2 person-days (suggestion only) | 2 |
| **Total** |  |  |  | 7 |

**(a) Delivery cost.** The human effort, operational costs and resources needed to complete the work. This includes human time to supervise, review, decide and manage.

- Human effort, including supervision, review, decisions and management (person-days): 7, the sum of the final figures above
- Operational costs and other resources: hosting on the UAT and production environments, to be agreed
- Delivery-cost total (once a day rate is agreed): to be agreed

**(b) Our profitability.**

- Target or required margin: to be agreed
- Assessment: to be agreed once a day rate is set

**(c) Customer affordability.**

- Known budget and price expectations: not yet known
- Assessment: to be agreed. The project is for internal use within examplecorp.

**Assumptions for this project** (from the human estimator)

- Day rate and currency: to be agreed
- What a person-day means (hours): to be agreed
- What is included or excluded: the final figures include review and supervision time
- Indicative contract price (once a day rate is agreed): to be agreed

**Estimator**

- Name: Alex
- Date: 2026-11-30

The client sees this section as part of the same plan. The team fills it in, presents the plan, gathers the client's feedback and iterates. The client is never asked for these figures. Approval of the plan stays with the team.

## 6. Risks

| ID | Risk | Internal or external | Scope affected | What we will do | Owner |
| --- | --- | --- | --- | --- | --- |
| R-001 | The uploaded TOR described several users. The agreed TOR is single-user, and later feedback might ask for multi-user features or task assignment again. | internal | IS-005, IS-006 | Treat multiple users and assignment as out of scope (OS-006). A change would mean a new project. | Alex (PM, examplecorp) |
| R-002 | Where data is stored in UAT and in production is not yet decided, which could delay persistence work. | internal | IS-004 | Decide during research in I-001, before the prototype is built. | Alex (PM, examplecorp) |
| R-003 | The project depends on access to a suitable development and hosting environment (TOR 5.3). | external | IS-001, IS-002, IS-003, IS-004, IS-005, IS-006 | Confirm access to the UAT and production hosting before I-001 starts. | Alex (PM, examplecorp) |
| R-004 | One person is the client, the only user, the UAT performer and the approver, so that person's availability limits progress. | internal | — | Agree review slots at the start of each weekly cycle. | Alex (PM, examplecorp) |

## 7. Documents we will produce

This is a short index of the project's documents and the standards or work-product references each one satisfies. The list below is not updated after the plan is agreed. Each document's current status is kept in the project's status record (the project record file), not in this plan.

| Document | What it is for | Standard / reference |
| --- | --- | --- |
| Terms of Reference (also the statement of work) | Agreed scope and purpose | WP-PS-SOW-01, A2-01 |
| This project plan (including the economic evaluation, risks and this index) | Working arrangements, economic evaluation and risks | WP-PS-PLAN-01, WP-PP-COST-01, WP-SE-RISK-01, WP-SE-IA-04 |
| Requirements specification (SRS) | What will be built | WP-SR-RS-01 |
| Design and Design Prototype | How it will be built, and the evidence for each prototype | WP-SA-SD-01, WP-SA-PT-01 |
