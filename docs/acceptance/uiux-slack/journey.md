# The ideal journey and the other end-to-end journeys

Generated (8 December 2026, 16:00 UTC, main at a8e759d). Each step is a transition; its status is today's evidence for it.

## J-01 Ideal journey: from a request to a completed UI/UX project

Critical journey. 25 steps: 🟢 6 · 🔴 0 · 🟠 10 · ⚪ 9

| # | Transition | What happens | Status |
|---|---|---|---|
| 1 | [TR-SU-01](checklists/setup.md#tr-su-01) | Anak (PM) writes in the channel: "@karant.ai New UI/UX project. Brief: …". karant.ai posts the project's message and opens the setup in its thread. | 🟠 PARTIAL |
| 2 | [TR-SU-04](checklists/setup.md#tr-su-04) | The connections (Slack, GitHub, knowledge base) are checked and pass; step 1 is recorded. | 🟠 PARTIAL |
| 3 | [TR-SU-08](checklists/setup.md#tr-su-08) | The workflow card suggests UI/UX; Anak presses Continue with UI/UX. The brief card shows the request's text. | 🟠 PARTIAL |
| 4 | [TR-SU-12](checklists/setup.md#tr-su-12) | Anak presses Use this text. The team card follows. | 🟠 PARTIAL |
| 5 | [TR-SU-13](checklists/setup.md#tr-su-13) | Anak chooses a person (Krit, Dev) and ticks UI/UX design. | 🟠 PARTIAL |
| 6 | [TR-SU-15](checklists/setup.md#tr-su-15) | Save. The team card shows who approves each of the three steps; all are covered. | 🟠 PARTIAL |
| 7 | [TR-SU-17](checklists/setup.md#tr-su-17) | Done. The Create card shows the name clinic-booking-uiux and what Create does. | 🟠 PARTIAL |
| 8 | [TR-SU-21](checklists/setup.md#tr-su-21) | Create project. The setup moves to creating. | 🟠 PARTIAL |
| 9 | [TR-SU-22](checklists/setup.md#tr-su-22) | The repository is made with the brief unchanged; the team and approvers are applied; Setup is complete. | 🟠 PARTIAL |
| 10 | [TR-DS-01](checklists/design.md#tr-ds-01) | The design starts: a status message is posted and stored. | 🟠 PARTIAL |
| 11 | [TR-DS-02](checklists/design.md#tr-ds-02) | Claude Code accepts the Karant designer task. | 🟢 PASS |
| 12 | [TR-DS-04](checklists/design.md#tr-ds-04) | The designer reads the brief and checks in; the status says it is working. | 🟢 PASS |
| 13 | [TR-DS-08](checklists/design.md#tr-ds-08) | Check-ins and Figma edits keep the status current. | 🟢 PASS |
| 14 | [TR-DS-15](checklists/design.md#tr-ds-15) | The designer reports; karant.ai reads the Figma file itself and stores the result. | 🟢 PASS |
| 15 | [TR-DS-18](checklists/design.md#tr-ds-18) | The design goes into the project's repository as a pull request; the approval card is posted with Open in Figma. | 🟢 PASS |
| 16 | [TR-DS-20](checklists/design.md#tr-ds-20) | The mandatory check passes; Approve appears. | 🟢 PASS |
| 17 | [TR-DS-31](checklists/design.md#tr-ds-31) | Anak approves; the pull request is merged. | ⚪ UNTESTED |
| 18 | [TR-DS-32](checklists/design.md#tr-ds-32) | The design is recorded as the baseline; Release starts. | ⚪ UNTESTED |
| 19 | [TR-RL-01](checklists/release.md#tr-rl-01) | The Release agent checks Figma has not changed, writes the release notes and posts its card. | ⚪ UNTESTED |
| 20 | [TR-RL-04](checklists/release.md#tr-rl-04) | The release check passes. | ⚪ UNTESTED |
| 21 | [TR-RL-08](checklists/release.md#tr-rl-08) | Anak approves the Release. | ⚪ UNTESTED |
| 22 | [TR-RL-09](checklists/release.md#tr-rl-09) | The release is recorded; Closure starts. | ⚪ UNTESTED |
| 23 | [TR-CL-01](checklists/closure.md#tr-cl-01) | The Closure agent writes the closure report and posts its card. | ⚪ UNTESTED |
| 24 | [TR-CL-08](checklists/closure.md#tr-cl-08) | Anak (PM) approves Closure. | ⚪ UNTESTED |
| 25 | [TR-CL-09](checklists/closure.md#tr-cl-09) | Closure is recorded; the workflow is complete and the thread and channel say so. | ⚪ UNTESTED |

## J-02 Design revision loop

Critical journey. 8 steps: 🟢 3 · 🔴 1 · 🟠 0 · ⚪ 4

| # | Transition | What happens | Status |
|---|---|---|---|
| 1 | [TR-DS-25](checklists/design.md#tr-ds-25) | The approver presses Request revision; the reason field appears. | 🔴 FAIL |
| 2 | [TR-DS-27](checklists/design.md#tr-ds-27) | The approver types the note and presses Enter; the decision is recorded. | ⚪ UNTESTED |
| 3 | [TR-DS-28](checklists/design.md#tr-ds-28) | A revision run starts on the same Figma file. | ⚪ UNTESTED |
| 4 | [TR-DS-04](checklists/design.md#tr-ds-04) | The designer reads the inputs, with the note. | 🟢 PASS |
| 5 | [TR-DS-15](checklists/design.md#tr-ds-15) | The designer reports the revised design. | 🟢 PASS |
| 6 | [TR-DS-34](checklists/design.md#tr-ds-34) | A new commit on the same pull request; a new card. | ⚪ UNTESTED |
| 7 | [TR-DS-20](checklists/design.md#tr-ds-20) | Checks pass. | 🟢 PASS |
| 8 | [TR-DS-31](checklists/design.md#tr-ds-31) | Approve. | ⚪ UNTESTED |

## J-03 The designer does not start, and recovers

4 steps: 🟢 1 · 🔴 0 · 🟠 3 · ⚪ 0

| # | Transition | What happens | Status |
|---|---|---|---|
| 1 | [TR-DS-05](checklists/design.md#tr-ds-05) | Nothing read in 5 minutes: karant.ai asks the designer once more. | 🟠 PARTIAL |
| 2 | [TR-DS-07](checklists/design.md#tr-ds-07) | Nothing read again: the status says it never started, twice. | 🟠 PARTIAL |
| 3 | [TR-DS-14](checklists/design.md#tr-ds-14) | After an admin fixes the task, a person presses Start the design again. | 🟠 PARTIAL |
| 4 | [TR-DS-04](checklists/design.md#tr-ds-04) | The new run reads its inputs. | 🟢 PASS |

## J-04 The designer stops responding, and recovers

4 steps: 🟢 0 · 🔴 0 · 🟠 4 · ⚪ 0

| # | Transition | What happens | Status |
|---|---|---|---|
| 1 | [TR-DS-09](checklists/design.md#tr-ds-09) | Quiet after 5 minutes. | 🟠 PARTIAL |
| 2 | [TR-DS-11](checklists/design.md#tr-ds-11) | Disconnected after 15 minutes; Start the design again offered. | 🟠 PARTIAL |
| 3 | [TR-DS-12](checklists/design.md#tr-ds-12) | A late check-in revives the run, or | 🟠 PARTIAL |
| 4 | [TR-DS-14](checklists/design.md#tr-ds-14) | a person starts it again. | 🟠 PARTIAL |

## J-05 Reject

2 steps: 🟢 0 · 🔴 1 · 🟠 0 · ⚪ 1

| # | Transition | What happens | Status |
|---|---|---|---|
| 1 | [TR-DS-25](checklists/design.md#tr-ds-25) | Reject pressed; reason field. | 🔴 FAIL |
| 2 | [TR-DS-29](checklists/design.md#tr-ds-29) | Reason entered; pull request closed; the project waits (no way on today). | ⚪ UNTESTED |

## J-06 Cancel during setup

1 steps: 🟢 0 · 🔴 0 · 🟠 0 · ⚪ 1

| # | Transition | What happens | Status |
|---|---|---|---|
| 1 | [TR-SU-25](checklists/setup.md#tr-su-25) | Cancel setup on any card that offers it; nothing is created. | ⚪ UNTESTED |

## J-07 An agent run fails in Release, and is resumed

2 steps: 🟢 0 · 🔴 0 · 🟠 0 · ⚪ 2

| # | Transition | What happens | Status |
|---|---|---|---|
| 1 | [TR-AR-07](checklists/agent-run.md#tr-ar-07) | The Release run fails; the status says to reply continue. | ⚪ UNTESTED |
| 2 | [TR-AR-08](checklists/agent-run.md#tr-ar-08) | A person replies continue; the run resumes (dropped today: T-BR-02). | ⚪ UNTESTED |
