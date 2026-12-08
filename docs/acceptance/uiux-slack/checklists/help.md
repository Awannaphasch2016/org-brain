# Checklists: Help and typed messages

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-HP-01

**PH-0 No project → PH-0 No project** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | @karant.ai /help at the top level |
| Who | Member |
| Slack before | `V-PH-0`: The channel. Nothing is set up. |
| Slack after | `V-PH-0`: The channel. Nothing is set up. |
| Automated tests | tests/help.test.mjs |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Private answer: organization, role, workflows, how to start | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-HP-02

**SU-03 Choosing the workflow → SU-03 Choosing the workflow** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | @karant.ai /help in a setup thread |
| Who | Member |
| Slack before | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |
| Slack after | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Private answer naming the step and who may continue | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-UX-02](../gaps.md#t-ux-02) Setup help says only the starter can answer the cards (contradicts #383)

**Decision:** UNTESTED

## TR-HP-03

**DS-12 Design card: checks running → DS-12 Design card: checks running** · 🟠 PARTIAL · valid

| Field | Value |
|---|---|
| Trigger | @karant.ai /help during the design step |
| Who | Member |
| Slack before | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Slack after | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Private answer: step 1 of 3 UI/UX design, designing / stopped / waiting for approval and who approves | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [x] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-21 🟠, TR-DS-23 ⚪_
- [ ] Test evidence is attached.

> Seen live before #378 added the designing and stopped states.

**Evidence:** [E-08](../evidence.md#e-08) (Grokbot reports: the designer never started (stopped twice, not started), then after #377 …)

**Decision:** PARTIAL

## TR-HP-04

**RL-01 Release agent running → RL-01 Release agent running** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | @karant.ai /help during Release or Closure |
| Who | Member |
| Slack before | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |
| Slack after | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Private answer for the step | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-RL-02 ⚪, TR-RL-03 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-HP-05

**PH-5 Complete → PH-5 Complete** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | @karant.ai /help after completion |
| Who | Member |
| Slack before | `V-PH-5`: "UI/UX workflow complete"; the channel line says every step is approved. |
| Slack after | `V-PH-5`: "UI/UX workflow complete"; the channel line says every step is approved. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | "Every step of this project is approved" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-TM-01

**DS-12 Design card: checks running → DS-12 Design card: checks running** · 🔴 FAIL · valid

| Field | Value |
|---|---|
| Trigger | A typed mention in a UI/UX project's thread |
| Who | Member |
| Slack before | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Slack after | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | The message reaches karant.ai | Database (Neon org-brain, read-only): audit_events action slack.message-dropped or a routed answer | ✅ |
| 2 | An answer that fits the step (not "still to be decided") | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

**Checklist:**

- [x] Initial workflow state is correct.
- [x] Initial Slack interface is correct.
- [x] User is authorized to perform the action.
- [x] Required preconditions are satisfied.
- [x] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-21 🟠, TR-DS-23 ⚪_
- [x] Test evidence is attached.

> ⚠️ **Defect, confirmed by reading the code, not yet tested:** answered with "How the UI/UX workflow goes on from a brief is still to be decided".

> Tested live twice on 8 Dec: both messages reached karant.ai and were dropped on purpose.

**Evidence:** [E-18](../evidence.md#e-18) (Grokbot wrote "@karant.ai what happens next?" (17:37:44 UTC) and "@karant.ai continue" (17…)

**Open issues:** [T-BR-02](../gaps.md#t-br-02) Typed messages in a UI/UX project's thread are dropped

**Decision:** FAIL
