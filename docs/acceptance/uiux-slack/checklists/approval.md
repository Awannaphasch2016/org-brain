# Checklists: Shared: approval card

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-GT-01

**GT-01 Card: checks running → GT-02 Card: ready** · 🟢 PASS · valid

| Field | Value |
|---|---|
| Trigger | Mandatory checks pass |
| Who | Phase watch |
| Slack before | `V-GT-01`: Disabled Approve "Checks running (x of y)". |
| Slack after | `V-GT-02`: Approve enabled. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Card redrawn with Approve | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

**Checklist:**

- [x] Initial workflow state is correct.
- [x] Initial Slack interface is correct.
- [x] User is authorized to perform the action.
- [x] Required preconditions are satisfied.
- [x] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [x] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [x] Resulting Slack interface matches the expected design.
- [x] Subsequent user actions are available as intended.
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-GT-02 ⚪_
- [x] Test evidence is attached.

**Evidence:** [E-06](../evidence.md#e-06) (UI/UX card after the check passed: "Mandatory checks (1 of 1 passed): ✓ Repository layout"…)

**Decision:** PASS

## TR-GT-02

**GT-01 Card: checks running → GT-03 Card: checks failed** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | A mandatory check fails |
| Who | Phase watch |
| Slack before | `V-GT-01`: Disabled Approve "Checks running (x of y)". |
| Slack after | `V-GT-03`: "✗ Checks failed". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Checks failed button | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-GT-03

**GT-02 Card: ready → GT-04 Card: writing a reason** · 🔴 FAIL · valid

| Field | Value |
|---|---|
| Trigger | Request revision or Reject |
| Who | Approver |
| Slack before | `V-GT-02`: Approve enabled. |
| Slack after | `V-GT-04`: Text field and Cancel. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Reason field | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

**Checklist:**

- [x] Initial workflow state is correct.
- [x] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

> Failed live on the design card (TR-DS-25).

**Evidence:** [E-17](../evidence.md#e-17) (Request revision pressed twice on the clinic-booking-uiux card (22:19 and 22:48 ICT, from …)

**Open issues:** [T-BR-10](../gaps.md#t-br-10) Request revision on the design card did nothing when tested live

**Decision:** FAIL

## TR-GT-04

**GT-04 Card: writing a reason → GT-02 Card: ready** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Cancel |
| Who | Approver |
| Slack before | `V-GT-04`: Text field and Cancel. |
| Slack after | `V-GT-02`: Approve enabled. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Buttons back | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-GT-05

**GT-02 Card: ready → GT-06 Card: approved** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Approve |
| Who | Approver |
| Slack before | `V-GT-02`: Approve enabled. |
| Slack after | `V-GT-06`: "✅ Approved by @X." No buttons. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Decision comment, merge | GitHub: PR merged | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-GT-06

**GT-02 Card: ready → GT-05 Card: approvals partial** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Approve, not the last of several required |
| Who | Approver |
| Slack before | `V-GT-02`: Approve enabled. |
| Slack after | `V-GT-05`: "Approvals: n of m". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Approval comment only | GitHub: PR open | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-GT-07

**GT-04 Card: writing a reason → GT-07 Card: revision requested** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Enter a revision reason |
| Who | Approver |
| Slack before | `V-GT-04`: Text field and Cancel. |
| Slack after | `V-GT-07`: "Closed. Revision requested by @X: “…”." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Decision recorded; revision delivered | GitHub: comments | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Open issues:** [T-BR-03](../gaps.md#t-br-03) A typed Reject or Request revision reason is ignored, silently, on projects with their own repository

**Decision:** UNTESTED

## TR-GT-08

**GT-04 Card: writing a reason → GT-08 Card: rejected** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Enter a reject reason |
| Who | Approver |
| Slack before | `V-GT-04`: Text field and Cancel. |
| Slack after | `V-GT-08`: "Closed. Rejected by @X: “…”. Nothing was merged." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | PR closed | GitHub: PR closed | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Open issues:** [T-BR-03](../gaps.md#t-br-03) A typed Reject or Request revision reason is ignored, silently, on projects with their own repository

**Decision:** UNTESTED

## TR-GT-09

**GT-02 Card: ready → GT-09 Card: replaced (stale)** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Click on a card whose PR head moved |
| Who | Approver |
| Slack before | `V-GT-02`: Approve enabled. |
| Slack after | `V-GT-09`: A new card: "This card replaces an earlier one: people added commits after it…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | A new card replaces it; nothing decided | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Open issues:** [T-UX-11](../gaps.md#t-ux-11) A card rebuilt by the gate loses the Open in Figma link; a lost design card is not posted again

**Decision:** UNTESTED
