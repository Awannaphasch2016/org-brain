# Checklists: Closure

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-CL-01

**CL-01 Closure agent running → CL-03 Closure card** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | The Closure agent writes the report and opens its pull request |
| Who | Closure agent |
| Slack before | `V-CL-01`: "Closure running · stage k of 4…"; shared agent-run states AR-*. |
| Slack after | `V-CL-03`: "Closure: ready for your decision": baselines verified 2/2, "Approve closes the project." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Baselines uiux and release verified | GitHub: closure-report.md Record section | ☐ |
| 2 | Outcome gives the approved Figma link; no production link asked | GitHub: closure-report.md | ☐ |
| 3 | Card posted | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-CL-02 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Open issues:** [T-UX-09](../gaps.md#t-ux-09) Release and Closure may ask a UI/UX project for tests, How to run, or a production link

**Decision:** UNTESTED

## TR-CL-02

**CL-01 Closure agent running → CL-02 Closure refused** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | The closure report is refused (sections, findings) |
| Who | Closure agent |
| Slack before | `V-CL-01`: "Closure running · stage k of 4…"; shared agent-run states AR-*. |
| Slack after | `V-CL-02`: The agent's reply says why the closure report was refused (missing sections, findings). |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | No PR; reply says why | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-BR-06](../gaps.md#t-br-06) The Release and Closure skills are written for ISO projects

**Decision:** UNTESTED

## TR-CL-05

**CL-03 Closure card → CL-04 Closure revision requested** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Request revision |
| Who | Approver of Closure |
| Slack before | `V-CL-03`: "Closure: ready for your decision": baselines verified 2/2, "Approve closes the project." |
| Slack after | `V-CL-04`: Closed card; "Revision requested: Closure… The agent is revising it." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Revision delivered to the Closure session | GitHub: delivery comment | ☐ |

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

## TR-CL-06

**CL-04 Closure revision requested → CL-03 Closure card** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The agent revises; new card |
| Who | Closure agent |
| Slack before | `V-CL-04`: Closed card; "Revision requested: Closure… The agent is revising it." |
| Slack after | `V-CL-03`: "Closure: ready for your decision": baselines verified 2/2, "Approve closes the project." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Same PR, new commit | GitHub: one closure PR | ☐ |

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

## TR-CL-08

**CL-03 Closure card → CL-05 Closure approved, recording** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Approve |
| Who | Approver of Closure (PM only) |
| Slack before | `V-CL-03`: "Closure: ready for your decision": baselines verified 2/2, "Approve closes the project." |
| Slack after | `V-CL-05`: "Approved: Closure (pull request #N). Recording it as the new baseline." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | PR merged | GitHub: PR merged | ☐ |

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

## TR-CL-09

**CL-05 Closure approved, recording → PH-5 Complete** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Gate chain: closure baseline recorded; no next step |
| Who | System |
| Slack before | `V-CL-05`: "Approved: Closure (pull request #N). Recording it as the new baseline." |
| Slack after | `V-PH-5`: "UI/UX workflow complete"; the channel line says every step is approved. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | closure baseline; routeFor returns nothing | GitHub: project.yaml closure.baseline | ☐ |
| 2 | "UI/UX workflow complete…"; channel line: every step approved | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-ER-06](../gaps.md#t-er-06) Completion is not said or recorded

**Decision:** UNTESTED

## TR-CL-11

**CL-03 Closure card → CL-06 Closure rejected** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reject |
| Who | Approver of Closure |
| Slack before | `V-CL-03`: "Closure: ready for your decision": baselines verified 2/2, "Approve closes the project." |
| Slack after | `V-CL-06`: "Rejected: Closure (pull request #N). Nothing was merged." |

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

**Decision:** UNTESTED
