# Checklists: Lifecycle

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-L0-01

**PH-0 No project → PH-1 Setup** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | A person asks for a project (top-level message or menu) |
| Who | Member whose role includes project.create |
| Made of | [TR-SU-01](../checklists/setup.md#tr-su-01), [TR-SU-03](../checklists/setup.md#tr-su-03) |
| Slack before | `V-PH-0`: The channel. Nothing is set up. |
| Slack after | `V-PH-1`: The project's message in the channel and five setup steps in its thread. |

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

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…)

**Decision:** PARTIAL

## TR-L0-02

**PH-1 Setup → PH-2 UI/UX design** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Create project succeeds |
| Who | Setup |
| Made of | [TR-SU-22](../checklists/setup.md#tr-su-22), [TR-DS-01](../checklists/design.md#tr-ds-01) |
| Slack before | `V-PH-1`: The project's message in the channel and five setup steps in its thread. |
| Slack after | `V-PH-2`: A design status message, then the approval card with the Figma link. |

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

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…); [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…)

**Decision:** PARTIAL

## TR-L0-03

**PH-2 UI/UX design → PH-3 Release** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Design approved, baseline recorded, Release started |
| Who | Approver of UI/UX design |
| Made of | [TR-DS-31](../checklists/design.md#tr-ds-31), [TR-DS-32](../checklists/design.md#tr-ds-32) |
| Slack before | `V-PH-2`: A design status message, then the approval card with the Figma link. |
| Slack after | `V-PH-3`: A Release agent run, then its approval card (the design hand-over record). |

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

## TR-L0-04

**PH-3 Release → PH-4 Closure** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Release approved, baseline recorded, Closure started |
| Who | Approver of Release |
| Made of | [TR-RL-08](../checklists/release.md#tr-rl-08), [TR-RL-09](../checklists/release.md#tr-rl-09) |
| Slack before | `V-PH-3`: A Release agent run, then its approval card (the design hand-over record). |
| Slack after | `V-PH-4`: A Closure agent run, then its approval card. |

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

## TR-L0-05

**PH-4 Closure → PH-5 Complete** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Closure approved and recorded |
| Who | Approver of Closure (PM only) |
| Made of | [TR-CL-08](../checklists/closure.md#tr-cl-08), [TR-CL-09](../checklists/closure.md#tr-cl-09) |
| Slack before | `V-PH-4`: A Closure agent run, then its approval card. |
| Slack after | `V-PH-5`: "UI/UX workflow complete"; the channel line says every step is approved. |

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

## TR-L0-06

**PH-1 Setup → PH-X Setup cancelled** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Cancel setup |
| Who | Member with project.create |
| Made of | [TR-SU-25](../checklists/setup.md#tr-su-25) |
| Slack before | `V-PH-1`: The project's message in the channel and five setup steps in its thread. |
| Slack after | `V-PH-X`: "Setup cancelled by @X. Nothing was created." |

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

## TR-L0-07

**PH-2 UI/UX design → PH-R Rejected at a gate** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reject on the design card |
| Who | Approver |
| Made of | [TR-DS-29](../checklists/design.md#tr-ds-29) |
| Slack before | `V-PH-2`: A design status message, then the approval card with the Figma link. |
| Slack after | `V-PH-R`: "Rejected: <step> (pull request #N). Nothing was merged." |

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

## TR-L0-08

**PH-3 Release → PH-R Rejected at a gate** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reject on the Release card |
| Who | Approver |
| Made of | [TR-RL-11](../checklists/release.md#tr-rl-11) |
| Slack before | `V-PH-3`: A Release agent run, then its approval card (the design hand-over record). |
| Slack after | `V-PH-R`: "Rejected: <step> (pull request #N). Nothing was merged." |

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

## TR-L0-09

**PH-4 Closure → PH-R Rejected at a gate** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reject on the Closure card |
| Who | Approver |
| Made of | [TR-CL-11](../checklists/closure.md#tr-cl-11) |
| Slack before | `V-PH-4`: A Closure agent run, then its approval card. |
| Slack after | `V-PH-R`: "Rejected: <step> (pull request #N). Nothing was merged." |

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
