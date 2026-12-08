# Evidence

Builds referred to:

- `026d81c`: PR #371 deployed (7 Dec, 23:4x UTC): setup of clinic-booking-uiux
- `eec127d`: PR #377 deployed (8 Dec, 00:1x UTC): design addresses fixed; successful design run
- `98073bf`: PR #378: one design status message, stop wording
- `a8e759d`: PR #384 (current main, 8 Dec 15:19 UTC): 3-day watch; also #382 next-step names deciders, #383 anyone may continue a setup

## E-01

**live-slack** · build 026d81c

clinic-booking-uiux thread: setup records step 1 to 5, project created record, repository and brief path.

Where: Slack #karant-ai, thread 1796687223.788509 (read with the Slack connector, 8 Dec)

Used by: [TR-L0-01](checklists/lifecycle.md#tr-l0-01), [TR-L0-02](checklists/lifecycle.md#tr-l0-02), [TR-SU-01](checklists/setup.md#tr-su-01), [TR-SU-04](checklists/setup.md#tr-su-04), [TR-SU-08](checklists/setup.md#tr-su-08), [TR-SU-12](checklists/setup.md#tr-su-12), [TR-SU-13](checklists/setup.md#tr-su-13), [TR-SU-15](checklists/setup.md#tr-su-15), [TR-SU-17](checklists/setup.md#tr-su-17), [TR-SU-21](checklists/setup.md#tr-su-21), [TR-SU-22](checklists/setup.md#tr-su-22)

## E-02

**live-db** · build 026d81c

project_setups row for thread 1796687223.788509: workflow uiux, status done, step creating, project_id set, project_name clinic-booking-uiux, from a channel message.

Where: Neon project org-brain (frosty-firefly-19937359), table project_setups, read-only query 8 Dec

Used by: [TR-L0-01](checklists/lifecycle.md#tr-l0-01), [TR-L0-02](checklists/lifecycle.md#tr-l0-02), [TR-SU-01](checklists/setup.md#tr-su-01), [TR-SU-08](checklists/setup.md#tr-su-08), [TR-SU-12](checklists/setup.md#tr-su-12), [TR-SU-15](checklists/setup.md#tr-su-15), [TR-SU-21](checklists/setup.md#tr-su-21), [TR-SU-22](checklists/setup.md#tr-su-22)

## E-03

**live-github** · build a8e759d

Platform check run 48090623144 checked out wewebplus-ai/clinic-booking-uiux at a77bef6 "UI/UX design of clinic-booking-uiux from Figma version 2430404646822382481"; jobs target, layout, project, verify, report-verify, report-project all succeeded.

Where: https://github.com/Awannaphasch2016/org-brain/actions/runs/48090623144

Used by: [TR-SU-22](checklists/setup.md#tr-su-22), [TR-DS-18](checklists/design.md#tr-ds-18), [TR-DS-20](checklists/design.md#tr-ds-20), [TR-DS-22](checklists/design.md#tr-ds-22)

## E-04

**live-db** · build 026d81c to eec127d

design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0ffae auto_restart, replaced; 3814ca98 restarted by a person, replaced; cd213b48 auto_restart, replaced; a18f1526 reported 00:35:02 after check-ins (last: "writing the design document"), Figma file I5laWGRJFUE24v0ov0hMzM.

Where: Neon org-brain, table design_runs, read-only query 8 Dec

Used by: [TR-L0-02](checklists/lifecycle.md#tr-l0-02), [TR-DS-01](checklists/design.md#tr-ds-01), [TR-DS-02](checklists/design.md#tr-ds-02), [TR-DS-03](checklists/design.md#tr-ds-03), [TR-DS-04](checklists/design.md#tr-ds-04), [TR-DS-05](checklists/design.md#tr-ds-05), [TR-DS-07](checklists/design.md#tr-ds-07), [TR-DS-08](checklists/design.md#tr-ds-08), [TR-DS-14](checklists/design.md#tr-ds-14), [TR-DS-15](checklists/design.md#tr-ds-15)

## E-05

**live-db** · build eec127d

Stored report of a18f1526: Figma version 2430404646822382481, last edited 2026-12-08T00:34:44Z, 1 page "Screens", 5 scripts, design document 4394 characters, read by Karant at 00:35:02Z. Matches the card and the commit message.

Where: Neon org-brain, design_runs.result (JSON), read-only query 8 Dec

Used by: [TR-DS-15](checklists/design.md#tr-ds-15), [TR-DS-18](checklists/design.md#tr-ds-18)

## E-06

**live-slack** · build a8e759d

UI/UX card after the check passed: "Mandatory checks (1 of 1 passed): ✓ Repository layout", Approve, Reject and Request revision buttons, Approver: Anak.

Where: Slack thread 1796687223.788509, read 8 Dec 15:31 UTC

Used by: [TR-DS-20](checklists/design.md#tr-ds-20), [TR-DS-22](checklists/design.md#tr-ds-22), [TR-GT-01](checklists/approval.md#tr-gt-01)

## E-07

**live-slack** · build eec127d to a8e759d

UI/UX card while the check never ran: "Mandatory checks (0 of 1 passed): ⏳ Repository layout", the 10-minute late note, "Checks running (0 of 1)" button, Reject, Request revision; links View document, View changes, Open pull request, Open in Figma, View draft design document.

Where: Slack thread 1796687223.788509, read 8 Dec 14:50 UTC; Grokbot issue #380

Used by: [TR-DS-18](checklists/design.md#tr-ds-18), [TR-DS-21](checklists/design.md#tr-ds-21), [TR-X-06](checklists/refusals.md#tr-x-06)

## E-08

**live-report** · build 026d81c to eec127d

Grokbot reports: the designer never started (stopped twice, not started), then after #377 the status showed "the designer is working. Latest: planned 5 screens…", "drew screen 1 of 5", and the card arrived at 07:35 ICT.

Where: GitHub issue #376 (body and comments)

Used by: [TR-DS-04](checklists/design.md#tr-ds-04), [TR-DS-07](checklists/design.md#tr-ds-07), [TR-DS-08](checklists/design.md#tr-ds-08), [TR-DS-14](checklists/design.md#tr-ds-14), [TR-HP-03](checklists/help.md#tr-hp-03)

## E-09

**live-slack** · build pre-#371

First UI/UX project: "UI/UX design did not start: the designer could not be started (401). The project exists; nothing else changed." (plain text, no button: older build).

Where: Slack thread 1796685628.246939

Used by: [TR-DS-03](checklists/design.md#tr-ds-03)

## E-10

**live-session** · build 026d81c

Designer session transcript: GET …/eve/v1/design/runs/<id>/inputs answered Vercel 404 NOT_FOUND; the designer stopped as instructed.

Where: Claude Code session session_01AcBo5jjXWk6pYsBg3NzyZy (Karant designer task run)

Used by: [TR-DS-02](checklists/design.md#tr-ds-02)

## E-11

**live-report** · build pre-#383

Grokbot pressed Continue on a setup the owner started: ephemeral "Only @Anak can answer this card…", card unchanged. Behaviour changed by #383 since.

Where: GitHub issue #373

Used by: [TR-X-01](checklists/refusals.md#tr-x-01)

## E-12

**live-report** · build eec127d

Grokbot: the card's Repository layout check never started; "Next step for you" shown to a non-approver.

Where: GitHub issue #380

Used by: states only

## E-13

**live-github** · build before 8 Dec 15:1x

Project repository checks: 400 of 400 recent runs failed at create-github-app-token (Invalid keyData) until the owner updated ORG_BRAIN_APP_PRIVATE_KEY; first success run 48090623144.

Where: GitHub Actions, workflow project-repo-ci.yml in Awannaphasch2016/org-brain

Used by: [TR-DS-21](checklists/design.md#tr-ds-21)

## E-14

**automated** · build a8e759d

pnpm check at a8e759d: 819 tests pass, type check, build and agent builds.

Where: Local run 8 Dec; test files named per transition

Used by: states only

## E-15

**live-db** · build 026d81c

Two setups left open at step workflow since 7 Dec (threads 1796675398.791359 and 1796686459.473439); nothing expires them.

Where: Neon org-brain, project_setups, read-only query 8 Dec

Used by: states only

## E-18

**live-db** · build 6f13709

Grokbot wrote "@karant.ai what happens next?" (17:37:44 UTC) and "@karant.ai continue" (17:38:07) in the clinic-booking-uiux thread; both got "…still to be decided, so nothing starts from a message here yet." The database holds two slack.message-dropped rows (reason starts-from-brief) with the same message ids.

Where: GitHub issue #386 (Part B); Neon org-brain, audit_events, read-only query 8 Dec 17:50 UTC

Used by: [TR-TM-01](checklists/help.md#tr-tm-01)

## E-17

**live-report** · build a8e759d

Request revision pressed twice on the clinic-booking-uiux card (22:19 and 22:48 ICT, from Anak's account by the tester): no note box, no private message, no reply, card unchanged. Vercel runtime logs for 22:17 to 22:22 ICT showed cron requests only, no Slack interaction request.

Where: GitHub issue #385 (Grokbot, relayed run)

Used by: [TR-DS-25](checklists/design.md#tr-ds-25), [TR-GT-03](checklists/approval.md#tr-gt-03)

## E-16

**live-slack** · build 026d81c

clinic-booking-uiux thread: status messages edited to "UI/UX design stopped (not started)" four times, then ":white_check_mark: UI/UX design: the designer finished…".

Where: Slack thread 1796687223.788509

Used by: [TR-DS-01](checklists/design.md#tr-ds-01), [TR-DS-05](checklists/design.md#tr-ds-05), [TR-DS-15](checklists/design.md#tr-ds-15)
