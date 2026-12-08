# Checklists: Prohibited transitions

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-X-01

**SU-03 Choosing the workflow → SU-03 Choosing the workflow** · 🟠 PARTIAL · prohibited

| Field | Value |
|---|---|
| Trigger | A member whose role lacks project.create presses a setup card |
| Who | Member without project.create |
| Slack before | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |
| Slack after | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Refused privately; nothing changes | Database (Neon org-brain, read-only): project_setups unchanged | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [x] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

> Refusal seen before #383 (then: starter-only); the current role check is untested live.

**Evidence:** [E-11](../evidence.md#e-11) (Grokbot pressed Continue on a setup the owner started: ephemeral "Only @Anak can answer th…)

**Decision:** PARTIAL

## TR-X-02

**SU-00 Menu shown → SU-00 Menu shown** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | Someone presses another person's menu card |
| Who | Any other member |
| Slack before | `V-SU-00`: "What would you like to do?" with Start a project, Organization settings (admins), Cancel. |
| Slack after | `V-SU-00`: "What would you like to do?" with Start a project, Organization settings (admins), Cancel. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | "Only @X can answer this card…" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-X-03

**SU-11 Creating the project → SU-11 Creating the project** · 🟠 PARTIAL · prohibited

| Field | Value |
|---|---|
| Trigger | A second click on Create project |
| Who | Anyone |
| Slack before | `V-SU-11`: "Step 5 · Create the project: `x`, started by @X."; channel line: being created. |
| Slack after | `V-SU-11`: "Step 5 · Create the project: `x`, started by @X."; channel line: being created. |
| Automated tests | tests/project-setup-flow.test.mjs: step 5… (store level) |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | "already being created"; one repository | GitHub: one repository | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

> Store-level test only.

**Evidence:** none yet

**Decision:** PARTIAL

## TR-X-04

**SU-07 Team and approvals → SU-07 Team and approvals** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | Done while nobody may approve UI/UX design |
| Who | Member |
| Slack before | `V-SU-07`: "Setup · step 4 of 5 · Team and approvals": each person, role and what they approve; coverage warning or ✅. |
| Slack after | `V-SU-07`: "Setup · step 4 of 5 · Team and approvals": each person, role and what they approve; coverage warning or ✅. |
| Automated tests | tests/project-setup-flow.test.mjs |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Refused: "Nobody is allowed to approve UI/UX design, the first step" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-X-05

**SU-08 One member's approvals → SU-08 One member's approvals** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | Allow Closure for a non-PM |
| Who | Member |
| Slack before | `V-SU-08`: Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels. |
| Slack after | `V-SU-08`: Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | No tick offered (🔒 PM only); stored stages refused | Database (Neon org-brain, read-only): team JSON | ☐ |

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

## TR-X-06

**DS-12 Design card: checks running → DS-12 Design card: checks running** · 🟠 PARTIAL · prohibited

| Field | Value |
|---|---|
| Trigger | Approve before the checks pass |
| Who | Approver |
| Slack before | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Slack after | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Only the explaining button; the server also refuses | GitHub: no decision comment | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [x] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [x] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

> The disabled button was seen live; a forced Approve is untested.

**Evidence:** [E-07](../evidence.md#e-07) (UI/UX card while the check never ran: "Mandatory checks (0 of 1 passed): ⏳ Repository layo…)

**Decision:** PARTIAL

## TR-X-07

**DS-15 Design card: ready to decide → DS-15 Design card: ready to decide** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | Someone who is not an approver presses a decision |
| Who | Member not named for UI/UX design |
| Slack before | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |
| Slack after | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Refused privately; nothing recorded | GitHub: no decision comment | ☐ |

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

## TR-X-08

**DS-15 Design card: ready to decide → DS-15 Design card: ready to decide** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | The same decision clicked twice |
| Who | Approver |
| Slack before | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |
| Slack after | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Replay: one decision, one notice | GitHub: one decision comment | ☐ |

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

## TR-X-09

**DS-06 Designer working → DS-06 Designer working** · 🟠 PARTIAL · prohibited

| Field | Value |
|---|---|
| Trigger | A report or check-in with a wrong key, or naming another Figma file |
| Who | Anyone |
| Slack before | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Automated tests | tests/design-runs.test.mjs |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | 404 / 400; nothing stored | Database (Neon org-brain, read-only): design_runs unchanged | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [x] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

> Automated tests only.

**Evidence:** none yet

**Decision:** PARTIAL

## TR-X-10

**DS-06 Designer working → DS-06 Designer working** · 🟠 PARTIAL · prohibited

| Field | Value |
|---|---|
| Trigger | The replaced designer checks in after a restart |
| Who | Old designer |
| Slack before | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Automated tests | tests/design-runs.test.mjs |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | 409 "a newer run replaced this one: stop now" | Database (Neon org-brain, read-only): old run unchanged | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [x] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** PARTIAL

## TR-X-11

**DS-05 Never started, twice → DS-05 Never started, twice** · 🟠 PARTIAL · prohibited

| Field | Value |
|---|---|
| Trigger | Start the design again pressed twice |
| Who | Member |
| Slack before | `V-DS-05`: "🟠 … stopped: the designer never started, twice. An admin has to check the Karant designer task first…" |
| Slack after | `V-DS-05`: "🟠 … stopped: the designer never started, twice. An admin has to check the Karant designer task first…" |
| Automated tests | tests/design-runs.test.mjs |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | One new run; the second click is refused | Database (Neon org-brain, read-only): one new design_runs row | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** PARTIAL

## TR-X-12

**DS-18 Revision requested → DS-18 Revision requested** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | A revision while a design run is drawing |
| Who | Approver |
| Slack before | `V-DS-18`: Closed card "Revision requested by @X: “note”. A new card follows…" and "The revision went to the designer, who edits the same Figma file." |
| Slack after | `V-DS-18`: Closed card "Revision requested by @X: “note”. A new card follows…" and "The revision went to the designer, who edits the same Figma file." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | No second designer; the person is told | Database (Neon org-brain, read-only): one open design run | ☐ |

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

**Open issues:** [T-BR-09](../gaps.md#t-br-09) A revision asked for while the designer is drawing loses the reviewer's note

**Decision:** UNTESTED

## TR-X-13

**DS-12 Design card: checks running → DS-12 Design card: checks running** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | Release starts before the design is approved |
| Who | System |
| Slack before | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Slack after | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Automated tests | tests/brief-start.test.mjs: routeFor |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | No Release session; loader would stop with uiux-not-approved | No release status message | ☐ |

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

## TR-X-14

**CL-03 Closure card → CL-03 Closure card** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | A non-PM approves Closure |
| Who | SA, AE or Dev |
| Slack before | `V-CL-03`: "Closure: ready for your decision": baselines verified 2/2, "Approve closes the project." |
| Slack after | `V-CL-03`: "Closure: ready for your decision": baselines verified 2/2, "Approve closes the project." |
| Automated tests | tests/job-roles.test.mjs |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Refused privately | GitHub: no decision comment | ☐ |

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

## TR-X-15

**RL-01 Release agent running → RL-01 Release agent running** · ⚪ UNTESTED · prohibited

| Field | Value |
|---|---|
| Trigger | The Release or Closure agent asks for tests, How to run or a production link |
| Who | Agent |
| Slack before | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |
| Slack after | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Never asked on a UI/UX project | Thread and PR contents | ☐ |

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

**Open issues:** [T-UX-09](../gaps.md#t-ux-09) Release and Closure may ask a UI/UX project for tests, How to run, or a production link

**Decision:** UNTESTED
