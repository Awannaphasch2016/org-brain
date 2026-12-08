# Checklists: Shared: agent run

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-AR-01

**AR-01 Agent starting → AR-02 Agent running** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The agent's stream shows activity |
| Who | Agent |
| Slack before | `V-AR-01`: "⏳ 🔵 <Step> started for `id`." |
| Slack after | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Status edited with stage and time | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-AR-02

**AR-02 Agent running → AR-03 Agent asked a question** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The agent asks a question |
| Who | Agent |
| Slack before | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |
| Slack after | `V-AR-03`: Question card with option buttons; status "💬 waiting for your answer below". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Question card; status waiting; channel line names who must answer | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-AR-05 ⚪, TR-AR-07 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-AR-03

**AR-03 Agent asked a question → AR-02 Agent running** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | An option button is pressed |
| Who | Project member |
| Slack before | `V-AR-03`: Question card with option buttons; status "💬 waiting for your answer below". |
| Slack after | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Answer logged; session continued | phase session continues; decision log | ☐ |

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

## TR-AR-04

**AR-03 Agent asked a question → AR-02 Agent running** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | A typed answer in the thread |
| Who | Project member |
| Slack before | `V-AR-03`: Question card with option buttons; status "💬 waiting for your answer below". |
| Slack after | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Answer passed to the session | Agent continues | ☐ |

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

> ⚠️ **Defect, confirmed by reading the code, not yet tested:** on projects started from a brief every typed thread message is dropped before routing.

**Evidence:** none yet

**Open issues:** [T-BR-02](../gaps.md#t-br-02) Typed messages in a UI/UX project's thread are dropped

**Decision:** UNTESTED

## TR-AR-05

**AR-02 Agent running → AR-04 Agent may have stopped** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | 10 minutes without stream activity |
| Who | Phase watch |
| Slack before | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |
| Slack after | `V-AR-04`: "🟠 <Step> may have stopped. … Press Check now, or reply continue" with Check now. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Status: may have stopped, with Check now | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-AR-06

**AR-04 Agent may have stopped → AR-02 Agent running** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Check now, or the watch finds activity |
| Who | Project member / phase watch |
| Slack before | `V-AR-04`: "🟠 <Step> may have stopped. … Press Check now, or reply continue" with Check now. |
| Slack after | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Status: running again since… | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-AR-07

**AR-02 Agent running → AR-05 Agent failed** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | The agent's turn fails |
| Who | Agent |
| Slack before | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |
| Slack after | `V-AR-05`: "🔴 <Step> stopped with an error: <msg>. Reply continue in this thread to try again…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Status: stopped with an error | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-AR-08

**AR-05 Agent failed → AR-02 Agent running** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reply "continue" (as the status advises) |
| Who | Project member |
| Slack before | `V-AR-05`: "🔴 <Step> stopped with an error: <msg>. Reply continue in this thread to try again…" |
| Slack after | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Session continued | Agent continues | ☐ |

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

> ⚠️ **Defect, confirmed by reading the code, not yet tested:** dropped on projects started from a brief.

**Evidence:** none yet

**Open issues:** [T-BR-02](../gaps.md#t-br-02) Typed messages in a UI/UX project's thread are dropped

**Decision:** UNTESTED

## TR-AR-09

**AR-02 Agent running → AR-06 Agent replied, no card** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The agent replies without a card |
| Who | Agent |
| Slack before | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |
| Slack after | `V-AR-06`: "✅ <Step>: done. The reply is below." and the reply. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Reply posted; status done | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-AR-05 ⚪, TR-AR-07 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-AR-10

**AR-02 Agent running → AR-07 Agent posted its card** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The agent's tool posts the card |
| Who | Agent |
| Slack before | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |
| Slack after | `V-AR-07`: "✅ <Step>: done. Your decision is needed on the card below. Waiting for @…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Card and next-step line | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-AR-05 ⚪, TR-AR-07 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-AR-11

**AR-06 Agent replied, no card → AR-02 Agent running** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reply with an instruction (as the next-step line advises) |
| Who | Project member |
| Slack before | `V-AR-06`: "✅ <Step>: done. The reply is below." and the reply. |
| Slack after | `V-AR-02`: "<Step> running · stage k of 4: …", bar, minutes, "Reply continue…". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Session continued | Agent continues | ☐ |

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

> ⚠️ **Defect, confirmed by reading the code, not yet tested:** dropped on projects started from a brief.

**Evidence:** none yet

**Open issues:** [T-BR-02](../gaps.md#t-br-02) Typed messages in a UI/UX project's thread are dropped

**Decision:** UNTESTED
