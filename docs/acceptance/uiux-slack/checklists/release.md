# Checklists: Release

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-RL-01

**RL-01 Release agent running → RL-03 Release card** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | The Release agent loads the approved design and opens its pull request |
| Who | Release agent |
| Slack before | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |
| Slack after | `V-RL-03`: "Release: ready for your decision": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*. |
| Automated tests | tests/uiux-release.test.mjs |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Loader reads the uiux baseline at HEAD and at its merge commit; hashes match | GitHub: sha256 of docs/uiux-design.md at HEAD equals project.yaml uiux.baseline | ☐ |
| 2 | Figma read again; every page matches provenance.json | Figma REST read of the file; compare page fingerprints with provenance.json | ☐ |
| 3 | No tests run; release-notes.md has What is delivered and Known limitations only | GitHub: release PR files | ☐ |
| 4 | release-verification.md: Figma at delivery, pages unchanged n/n | GitHub: file contents | ☐ |
| 5 | Card posted | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-UX-09](../gaps.md#t-ux-09) Release and Closure may ask a UI/UX project for tests, How to run, or a production link; [T-ST-07](../gaps.md#t-st-07) The design's provenance record is not part of the recorded baseline

**Decision:** UNTESTED

## TR-RL-02

**RL-01 Release agent running → RL-02 Release refused: design changed** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | A Figma page was edited, added or removed after approval |
| Who | Release agent |
| Slack before | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |
| Slack after | `V-RL-02`: The agent's reply names the Figma pages edited, added or removed (or the design document changed) since approval; no card. |
| Automated tests | tests/uiux-release.test.mjs: …refused while the Figma pages changed |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | No release PR; the reply names the changed pages | GitHub: no release/<id>/ PR | ☐ |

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

**Open issues:** [T-MF-02](../gaps.md#t-mf-02) No way back to the design step when the design changed after approval

**Decision:** UNTESTED

## TR-RL-03

**RL-01 Release agent running → RL-02 Release refused: design changed** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | docs/uiux-design.md changed on main after approval |
| Who | Release agent |
| Slack before | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |
| Slack after | `V-RL-02`: The agent's reply names the Figma pages edited, added or removed (or the design document changed) since approval; no card. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Loader stops with uiux-hash-mismatch | Agent reply | ☐ |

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

**Open issues:** [T-MF-02](../gaps.md#t-mf-02) No way back to the design step when the design changed after approval

**Decision:** UNTESTED

## TR-RL-04

**RL-03 Release card → RL-03 Release card** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The release check passes; Approve appears |
| Who | Platform check |
| Slack before | `V-RL-03`: "Release: ready for your decision": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*. |
| Slack after | `V-RL-03`: "Release: ready for your decision": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | As TR-DS-20 | As TR-DS-20 | ☐ |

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

## TR-RL-05

**RL-03 Release card → RL-04 Release revision requested** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Request revision (reason) |
| Who | Approver of Release |
| Slack before | `V-RL-03`: "Release: ready for your decision": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*. |
| Slack after | `V-RL-04`: Closed card; "Revision requested: Release… The agent is revising it." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Revision delivered to the bound Release session | GitHub: factory-revision-delivered comment | ☐ |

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

## TR-RL-06

**RL-04 Release revision requested → RL-03 Release card** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The agent revises; new commit on the same PR; new card |
| Who | Release agent |
| Slack before | `V-RL-04`: Closed card; "Revision requested: Release… The agent is revising it." |
| Slack after | `V-RL-03`: "Release: ready for your decision": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Same PR, new commit | GitHub: one release PR | ☐ |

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

## TR-RL-08

**RL-03 Release card → RL-05 Release approved, recording** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Approve |
| Who | Approver of Release |
| Slack before | `V-RL-03`: "Release: ready for your decision": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*. |
| Slack after | `V-RL-05`: "Approved: Release (pull request #N). Recording it as the new baseline. Closure starts next." No hosting or Vercel line. |
| Automated tests | tests/uiux-release.test.mjs: approving a release with no architecture… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Decision comment, PR merged | GitHub: PR merged | ☐ |
| 2 | No hosting, Vercel or Neon message | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-RL-09

**RL-05 Release approved, recording → CL-01 Closure agent running** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Gate chain: release baseline recorded; Closure started |
| Who | System |
| Slack before | `V-RL-05`: "Approved: Release (pull request #N). Recording it as the new baseline. Closure starts next." No hosting or Vercel line. |
| Slack after | `V-CL-01`: "Closure running · stage k of 4…"; shared agent-run states AR-*. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | release baseline in project.yaml | GitHub: project.yaml release.baseline | ☐ |
| 2 | Closure session started | phase-session comment; Closure status message | ☐ |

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

## TR-RL-11

**RL-03 Release card → RL-06 Release rejected** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Reject (reason) |
| Who | Approver of Release |
| Slack before | `V-RL-03`: "Release: ready for your decision": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*. |
| Slack after | `V-RL-06`: "Rejected: Release (pull request #N). Nothing was merged." |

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

**Open issues:** [T-MF-03](../gaps.md#t-mf-03) No way on after Reject

**Decision:** UNTESTED
