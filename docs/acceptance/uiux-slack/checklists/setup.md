# Checklists: Setup

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-SU-01

**PH-0 No project → SU-01 Checking connections** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Top-level message mentioning @karant.ai with a request (e.g. "New UI/UX project. Brief: …") |
| Who | Member with project.create (PM by default) |
| Preconditions | No project or setup bound to the message; the specification agent's config is approved |
| Guards | isNewProjectRequest; mayAct project.create; setupByRequest dedupe |
| On failure | goes to SU-00 Menu shown; "The setup could not be started: <msg>. Nothing was created." (a setup row may remain: see T-ST-04) |
| Slack before | `V-PH-0`: The channel. Nothing is set up. |
| Slack after | `V-SU-01`: Project message in the channel ("New project · started by @X · being set up"); in the thread a checking card. |
| Code | agents/specification/agent/channels/slack.ts (isNewProjectRequest path); lib/project-team.mjs openSetup; lib/onboarding.mjs proposeDefinition |
| Automated tests | tests/project-setup-flow.test.mjs: a project asked for in a channel message…; tests/onboarding.test.mjs: proposals |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Project message posted at top level | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |
| 2 | project_setups row created (status open, step connections, request_ts, workflow proposed uiux) | Database (Neon org-brain, read-only): select step,status,workflow,request_ts from project_setups where thread_ts=<project message ts> | ✅ |
| 3 | Pointer posted under the request: "This request became a project…" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |
| 4 | Connections checked (Slack, GitHub org, knowledge) | Setup thread shows the checking card, then the step 1 record | ✅ |

**Checklist:**

- [x] Initial workflow state is correct.
- [x] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [x] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [x] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified. _"The setup could not be started: <msg>. Nothing was created." (a setup row may remain: see T-ST-04)_
- [x] Test evidence is attached.

> Observed before #383 changed the setup permission checks; retest on the current build.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…)

**Decision:** PARTIAL

## TR-SU-02

**PH-0 No project → SU-00 Menu shown** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Bare mention @karant.ai at top level |
| Who | Member |
| Slack before | `V-PH-0`: The channel. Nothing is set up. |
| Slack after | `V-SU-00`: "What would you like to do?" with Start a project, Organization settings (admins), Cancel. |
| Code | lib/org-settings-slack.mjs menuCard |
| Automated tests | tests/org-settings.test.mjs: the menu holds only what the person may do |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Menu card posted (only the asker may use it) | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-SU-03

**SU-00 Menu shown → SU-01 Checking connections** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Start a project on the menu |
| Who | The asker, with project.create |
| Guards | asker === clicker; mayAct project.create |
| On failure | goes to SU-00 Menu shown; "That did not work: …" |
| Slack before | `V-SU-00`: "What would you like to do?" with Start a project, Organization settings (admins), Cancel. |
| Slack after | `V-SU-01`: Project message in the channel ("New project · started by @X · being set up"); in the thread a checking card. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Menu message becomes the project message; setup row opened | Database (Neon org-brain, read-only): project_setups row with thread_ts = menu message ts | ☐ |
| 2 | Connections checked | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [ ] Failure and recovery behavior are verified. _"That did not work: …"_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-SU-04

**SU-01 Checking connections → SU-03 Choosing the workflow** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | All required connections work |
| Who | System |
| Slack before | `V-SU-01`: Project message in the channel ("New project · started by @X · being set up"); in the thread a checking card. |
| Slack after | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Step 1 record, then the workflow card | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |
| 2 | step = workflow | Database (Neon org-brain, read-only): project_setups.step | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-SU-05 ⚪_
- [x] Test evidence is attached.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …)

**Decision:** PARTIAL

## TR-SU-05

**SU-01 Checking connections → SU-02 Connections blocked** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | A required connection fails (Slack, GitHub or knowledge) |
| Who | System |
| Slack before | `V-SU-01`: Project message in the channel ("New project · started by @X · being set up"); in the thread a checking card. |
| Slack after | `V-SU-02`: Step 1 card listing ✅/❌ per connection, "Needs attention", waiting for an organization admin. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Connections card names the failure and the fix | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |
| 2 | Root line waits for an admin | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-UX-07](../gaps.md#t-ux-07) "Waiting for an organization admin" tells no admin

**Decision:** UNTESTED

## TR-SU-06

**SU-02 Connections blocked → SU-01 Checking connections** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Check again |
| Who | Member with project.create |
| Slack before | `V-SU-02`: Step 1 card listing ✅/❌ per connection, "Needs attention", waiting for an organization admin. |
| Slack after | `V-SU-01`: Project message in the channel ("New project · started by @X · being set up"); in the thread a checking card. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Connections checked again | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-SU-07

**SU-03 Choosing the workflow → SU-03 Choosing the workflow** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Choose another workflow in the select |
| Who | Member with project.create |
| Slack before | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |
| Slack after | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Card redrawn with the selection | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-SU-08

**SU-03 Choosing the workflow → SU-05 Brief received** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Continue with UI/UX |
| Who | Member with project.create |
| Guards | UI/UX offered; setup open |
| Slack before | `V-SU-03`: "Setup · step 2 of 5 · Workflow" with a suggestion (UI/UX) and the workflow list. |
| Slack after | `V-SU-05`: Step 3 card: "Received from @X: the message that started this project (…)" or N messages / 1 file. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | workflow = uiux, step = input, card_ts stored | Database (Neon org-brain, read-only): project_setups.workflow, step, card_ts | ☐ |
| 2 | Choice card becomes "Step 2 · Workflow: UI/UX… 3 approval steps" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |
| 3 | Brief card counts the request message | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [x] Test evidence is attached.

> Goes to SU-04 instead when the request message had no brief text.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…)

**Open issues:** [T-ST-03](../gaps.md#t-st-03) An old card can move a setup back a step

**Decision:** PARTIAL

## TR-SU-09

**SU-04 Waiting for the brief → SU-05 Brief received** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reply in the thread with the brief (text or one .md/.txt file) |
| Who | Starter, or member with project.create |
| Slack before | `V-SU-04`: "Setup · step 3 of 5 · Brief": reply with the brief as text or a .md/.txt file. |
| Slack after | `V-SU-05`: Step 3 card: "Received from @X: the message that started this project (…)" or N messages / 1 file. |
| Automated tests | tests/project-setup-flow.test.mjs: step 3… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Brief card redrawn: "Received from…" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-SU-10 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-SU-10

**SU-04 Waiting for the brief → SU-06 Brief refused** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | Reply with a refused file (none .md/.txt, several, over 1 MB) |
| Who | Member |
| Slack before | `V-SU-04`: "Setup · step 3 of 5 · Brief": reply with the brief as text or a .md/.txt file. |
| Slack after | `V-SU-06`: Step 3 card with a warning (no .md/.txt, more than one file, over 1 MB). |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Card shows the problem, no Use button | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-SU-11

**SU-05 Brief received → SU-04 Waiting for the brief** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Clear what I received |
| Who | Member with project.create |
| Slack before | `V-SU-05`: Step 3 card: "Received from @X: the message that started this project (…)" or N messages / 1 file. |
| Slack after | `V-SU-04`: "Setup · step 3 of 5 · Brief": reply with the brief as text or a .md/.txt file. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | tor_after = latest message ts | Database (Neon org-brain, read-only): project_setups.tor_after | ☐ |
| 2 | Card back to waiting | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-SU-12

**SU-05 Brief received → SU-07 Team and approvals** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Use this text / Use this file |
| Who | Member with project.create |
| Slack before | `V-SU-05`: Step 3 card: "Received from @X: the message that started this project (…)" or N messages / 1 file. |
| Slack after | `V-SU-07`: "Setup · step 4 of 5 · Team and approvals": each person, role and what they approve; coverage warning or ✅. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Brief read again (file downloaded if any) | Card says what was used | ☐ |
| 2 | step = team, project_title from the brief | Database (Neon org-brain, read-only): project_setups.step, project_title | ☐ |
| 3 | Step 3 record and the team card | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [x] Test evidence is attached.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…)

**Open issues:** [T-BR-04](../gaps.md#t-br-04) The brief is read again at Create project, not frozen when Use this text was pressed

**Decision:** PARTIAL

## TR-SU-13

**SU-07 Team and approvals → SU-08 One member's approvals** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Choose a person |
| Who | Member with project.create |
| Slack before | `V-SU-07`: "Setup · step 4 of 5 · Team and approvals": each person, role and what they approve; coverage warning or ✅. |
| Slack after | `V-SU-08`: Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Member card with role-limited ticks | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [x] Test evidence is attached.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …)

**Decision:** PARTIAL

## TR-SU-14

**SU-08 One member's approvals → SU-08 One member's approvals** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Tick or untick Allow approval |
| Who | Member with project.create |
| Slack before | `V-SU-08`: Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels. |
| Slack after | `V-SU-08`: Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Card redrawn (nothing stored yet) | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-SU-15

**SU-08 One member's approvals → SU-07 Team and approvals** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Save / Add to project |
| Who | Member with project.create |
| Guards | Role eligibility per step (Closure PM only) |
| Slack before | `V-SU-08`: Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels. |
| Slack after | `V-SU-07`: "Setup · step 4 of 5 · Team and approvals": each person, role and what they approve; coverage warning or ✅. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | team JSON written with the ticked stages | Database (Neon org-brain, read-only): project_setups.team | ☐ |
| 2 | Team card lists the person and what they approve | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…)

**Open issues:** [T-BR-05](../gaps.md#t-br-05) Two people editing the team at once overwrite each other

**Decision:** PARTIAL

## TR-SU-16

**SU-08 One member's approvals → SU-07 Team and approvals** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Remove from project, or Back |
| Who | Member with project.create |
| Guards | The starter cannot be removed |
| Slack before | `V-SU-08`: Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels. |
| Slack after | `V-SU-07`: "Setup · step 4 of 5 · Team and approvals": each person, role and what they approve; coverage warning or ✅. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | team JSON without the person | Database (Neon org-brain, read-only): project_setups.team | ☐ |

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

## TR-SU-17

**SU-07 Team and approvals → SU-09 Ready to create** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Done |
| Who | Member with project.create |
| Guards | setupBlocker: someone may approve UI/UX design |
| Slack before | `V-SU-07`: "Setup · step 4 of 5 · Team and approvals": each person, role and what they approve; coverage warning or ✅. |
| Slack after | `V-SU-09`: "Setup · step 5 of 5 · Create the project": name, what Create does, which step starts. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Name suggested (taken names get a number) | GitHub: no repository with that name in the org | ☐ |
| 2 | step = create | Database (Neon org-brain, read-only): project_setups.step | ☐ |
| 3 | Step 4 record and the Create card | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …)

**Open issues:** [T-UX-05](../gaps.md#t-ux-05) The Create card promises the design starts even when the designer is not configured

**Decision:** PARTIAL

## TR-SU-18

**SU-09 Ready to create → SU-10 Changing the name** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Change name |
| Who | Member with project.create |
| Slack before | `V-SU-09`: "Setup · step 5 of 5 · Create the project": name, what Create does, which step starts. |
| Slack after | `V-SU-10`: A name field (letters, digits, hyphens). |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Rename card | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-SU-26 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-SU-19

**SU-10 Changing the name → SU-09 Ready to create** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | A valid name (Enter), or Back |
| Who | Member with project.create |
| Slack before | `V-SU-10`: A name field (letters, digits, hyphens). |
| Slack after | `V-SU-09`: "Setup · step 5 of 5 · Create the project": name, what Create does, which step starts. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | project_name stored; Create card with the name | Database (Neon org-brain, read-only): project_setups.project_name | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-SU-20 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-SU-20

**SU-10 Changing the name → SU-10 Changing the name** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | An invalid name |
| Who | Member |
| Slack before | `V-SU-10`: A name field (letters, digits, hyphens). |
| Slack after | `V-SU-10`: A name field (letters, digits, hyphens). |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Rename card with the problem | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-SU-21

**SU-09 Ready to create → SU-11 Creating the project** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Create project |
| Who | Member with project.create |
| Guards | setupBlocker; the name is still free; atomic move create → creating |
| Slack before | `V-SU-09`: "Setup · step 5 of 5 · Create the project": name, what Create does, which step starts. |
| Slack after | `V-SU-11`: "Step 5 · Create the project: `x`, started by @X."; channel line: being created. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Setup moved to creating (once) | Database (Neon org-brain, read-only): project_setups.status = creating | ☐ |
| 2 | Create card becomes the step 5 record; channel line: being created | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-SU-26 ⚪_
- [x] Test evidence is attached.

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…)

**Decision:** PARTIAL

## TR-SU-22

**SU-11 Creating the project → SU-13 Project created** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Repository and first files made, team applied |
| Who | System (the person who pressed Create) |
| On failure | goes to SU-12 Creation failed; Try again on the failed card |
| Slack before | `V-SU-11`: "Step 5 · Create the project: `x`, started by @X."; channel line: being created. |
| Slack after | `V-SU-13`: "✅ <title> · `id` · UI/UX workflow · created by @X. Repository: … The brief is saved there, unchanged… Setup is complete. The first step, UI/UX design, starts now." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | GitHub repository wewebplus-ai/<id> created | GitHub: GET /repos/wewebplus-ai/<id> | ✅ |
| 2 | One commit with projects/<id>/project.yaml (workflowDefinition uiux, startsFrom brief, brief sha256) and docs/brief.md unchanged | GitHub: contents at the default branch; sha256 of brief.md equals project.yaml | ✅ |
| 3 | projects row; setup claimed (status done, project_id) | Database (Neon org-brain, read-only): project_setups.status = done, project_id; projects row | ✅ |
| 4 | Team members get project_member; phase approvers set per stage (rule any) | Database (Neon org-brain, read-only): role assignments and phase approvers for the project | ✅ |
| 5 | Audit project.create and project.setup | Database (Neon org-brain, read-only): audit rows | ✅ |
| 6 | Created record with the repository link; channel line names the project | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [x] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-SU-23 ⚪_
- [x] Test evidence is attached.

> Verified for the starter pressing Create (before #383). If someone else presses Create, the team is not applied (T-BR-01).

**Evidence:** [E-01](../evidence.md#e-01) (clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository …); [E-02](../evidence.md#e-02) (project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating…); [E-03](../evidence.md#e-03) (Platform check run 48090623144 checked out wewebplus-ai/clinic-booking-uiux at a77bef6 "UI…)

**Open issues:** [T-BR-01](../gaps.md#t-br-01) Create project pressed by someone other than the starter: no team or approvers applied, setup stuck; [T-BR-02](../gaps.md#t-br-02) Typed messages in a UI/UX project's thread are dropped; [T-VE-02](../gaps.md#t-ve-02) Verify Create project by a second person (after T-BR-01)

**Decision:** PARTIAL

## TR-SU-23

**SU-11 Creating the project → SU-12 Creation failed** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | Repository or files cannot be made |
| Who | System |
| Slack before | `V-SU-11`: "Step 5 · Create the project: `x`, started by @X."; channel line: being created. |
| Slack after | `V-SU-12`: ":warning: The project `x` was not created. <reason> … Try again". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | step = failed (status stays creating) | Database (Neon org-brain, read-only): project_setups.step = failed | ☐ |
| 2 | Failed card with Try again | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-ER-03](../gaps.md#t-er-03) A creation that failed cannot be cancelled; an over-size brief is refused only at Create

**Decision:** UNTESTED

## TR-SU-24

**SU-12 Creation failed → SU-11 Creating the project** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Try again |
| Who | Member with project.create |
| Guards | Atomic move failed → creating; same name |
| Slack before | `V-SU-12`: ":warning: The project `x` was not created. <reason> … Try again". |
| Slack after | `V-SU-11`: "Step 5 · Create the project: `x`, started by @X."; channel line: being created. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Same creation, idempotent (existing project.yaml kept) | GitHub: one repository, one setup commit | ☐ |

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

## TR-SU-25

**SU-02 Connections blocked → PH-X Setup cancelled** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Cancel setup (from any card that offers it) |
| Who | Member with project.create |
| Guards | status open |
| Slack before | `V-SU-02`: Step 1 card listing ✅/❌ per connection, "Needs attention", waiting for an organization admin. |
| Slack after | `V-PH-X`: "Setup cancelled by @X. Nothing was created." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | status = cancelled | Database (Neon org-brain, read-only): project_setups.status | ☐ |
| 2 | Card and channel line say cancelled | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

> Also from SU-04 to SU-09. Not offered on SU-03 or SU-12.

**Evidence:** none yet

**Open issues:** [T-UX-06](../gaps.md#t-ux-06) The workflow card (step 2) has no Cancel setup

**Decision:** UNTESTED

## TR-SU-26

**SU-09 Ready to create → SU-09 Ready to create** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | Create project when the name was taken meanwhile |
| Who | Member |
| Slack before | `V-SU-09`: "Setup · step 5 of 5 · Create the project": name, what Create does, which step starts. |
| Slack after | `V-SU-09`: "Setup · step 5 of 5 · Create the project": name, what Create does, which step starts. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Card redrawn with a new name; nothing created | GitHub: no repository created | ☐ |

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

## TR-SU-27

**SU-11 Creating the project → SU-13 Project created** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Create project pressed by someone other than the starter (allowed since #383) |
| Who | Member with project.create who did not start the setup |
| Slack before | `V-SU-11`: "Step 5 · Create the project: `x`, started by @X."; channel line: being created. |
| Slack after | `V-SU-13`: "✅ <title> · `id` · UI/UX workflow · created by @X. Repository: … The brief is saved there, unchanged… Setup is complete. The first step, UI/UX design, starts now." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | The setup's team and approvers are applied to the project | Database (Neon org-brain, read-only): phase approvers for the project equal the setup's team | ☐ |
| 2 | Setup claimed (status done) | Database (Neon org-brain, read-only): project_setups.status | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-SU-23 ⚪_
- [ ] Test evidence is attached.

> ⚠️ **Defect, confirmed by reading the code, not yet tested:** claimSetup matches started_by = the clicker, so the team is not applied and the setup stays creating.

**Evidence:** none yet

**Open issues:** [T-BR-01](../gaps.md#t-br-01) Create project pressed by someone other than the starter: no team or approvers applied, setup stuck

**Decision:** UNTESTED
