# Checklists: UI/UX design

Generated from `model/transitions.mjs` (8 December 2026, 16:00 UTC, main at a8e759d). Status rules: [README](../README.md#status-rules). Slack visuals: [site/index.html](../site/index.html).

## TR-DS-01

**SU-13 Project created → DS-01 Design start requested** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Project created with the designer configured |
| Who | System |
| Slack before | `V-SU-13`: "✅ <title> · `id` · UI/UX workflow · created by @X. Repository: … The brief is saved there, unchanged… Setup is complete. The first step, UI/UX design, starts now." |
| Slack after | `V-DS-01`: "UI/UX design: starting the designer…" (first run) or "The revision went to the designer…" (revision). This message is the run's status. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | design_runs row (kind first, status started, key hash only) | Database (Neon org-brain, read-only): select status,kind from design_runs where project_key=<id> | ✅ |
| 2 | Status message posted and stored (status_ts) | Database (Neon org-brain, read-only): design_runs.status_ts not empty | ✅ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

> Seen live for clinic-booking-uiux; the start wording changed in #378.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-16](../evidence.md#e-16) (clinic-booking-uiux thread: status messages edited to "UI/UX design stopped (not started)"…)

**Decision:** PARTIAL

## TR-DS-02

**DS-01 Design start requested → DS-03 Waiting for the designer** · 🟢 PASS · valid · critical path

| Field | Value |
|---|---|
| Trigger | Claude Code accepts the start |
| Who | System → Karant designer task |
| Slack before | `V-DS-01`: "UI/UX design: starting the designer…" (first run) or "The revision went to the designer…" (revision). This message is the run's status. |
| Slack after | `V-DS-03`: "⏳ UI/UX design: waiting for the designer to start (asked at HH:MM)." |
| Code | lib/design-runs.mjs startDesignRun, fireDesigner, startText |
| Automated tests | tests/design-runs.test.mjs: starting a run… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | POST routines/<task>/fire with anthropic-version and the run's three addresses under /eve/specification/v1/design/runs/<id> | The task's run list shows a run at that time (get_trigger last_run), and the session's first message names the run id | ✅ |
| 2 | Session URL stored | Database (Neon org-brain, read-only): design_runs.session_url | ✅ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-03 🟠_
- [x] Test evidence is attached.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-10](../evidence.md#e-10) (Designer session transcript: GET …/eve/v1/design/runs/<id>/inputs answered Vercel 404 NOT_…)

**Decision:** PASS

## TR-DS-03

**DS-01 Design start requested → DS-02 Designer start refused** · 🟠 PARTIAL · failure

| Field | Value |
|---|---|
| Trigger | Claude Code refuses the start (401/403/other) |
| Who | System |
| Slack before | `V-DS-01`: "UI/UX design: starting the designer…" (first run) or "The revision went to the designer…" (revision). This message is the run's status. |
| Slack after | `V-DS-02`: "UI/UX design for `id` did not start: <reason>. The project exists. Once the cause is fixed, press Start the design again." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Run moved to failed with Claude Code's reason | Database (Neon org-brain, read-only): design_runs.status = failed, error | ✅ |
| 2 | Notice with the reason and Start the design again | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

> Seen live (401) on an older build with plain text; the current notice with a button is untested live.

**Evidence:** [E-09](../evidence.md#e-09) (First UI/UX project: "UI/UX design did not start: the designer could not be started (401).…); [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…)

**Open issues:** [T-ER-02](../gaps.md#t-er-02) A designer start that Claude Code refuses offers a button that fails the same way

**Decision:** PARTIAL

## TR-DS-04

**DS-03 Waiting for the designer → DS-06 Designer working** · 🟢 PASS · valid · critical path

| Field | Value |
|---|---|
| Trigger | The designer reads its inputs, then checks in |
| Who | Karant designer (one-time run key) |
| Slack before | `V-DS-03`: "⏳ UI/UX design: waiting for the designer to start (asked at HH:MM)." |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Code | lib/design-runs.mjs runInputs, receiveProgress |
| Automated tests | tests/design-runs.test.mjs: the designer reads the brief… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | GET inputs answered 200 with the brief | Designer session transcript | ✅ |
| 2 | Run moved to inputs-read; signal recorded | Database (Neon org-brain, read-only): design_runs.status, last_signal_at, last_signal_kind | ✅ |
| 3 | Status message edited: "the designer is working. Latest…" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-05 🟠_
- [x] Test evidence is attached.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-08](../evidence.md#e-08) (Grokbot reports: the designer never started (stopped twice, not started), then after #377 …)

**Decision:** PASS

## TR-DS-05

**DS-03 Waiting for the designer → DS-04 Retried automatically** · 🟠 PARTIAL · failure

| Field | Value |
|---|---|
| Trigger | Nothing read 5 minutes after the start (watch, every 2 minutes) |
| Who | Phase watch |
| Slack before | `V-DS-03`: "⏳ UI/UX design: waiting for the designer to start (asked at HH:MM)." |
| Slack after | `V-DS-04`: "⏳ … the designer did not start the first time, so karant.ai asked it once more at HH:MM. Waiting for it to start." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Run moved to not-started; a new run started once (auto_restart true) | Database (Neon org-brain, read-only): two design_runs rows, the second auto_restart = true | ✅ |
| 2 | The same status message edited (no new post) | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

> Seen live before #378, which now edits the message instead of posting a second one.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-16](../evidence.md#e-16) (clinic-booking-uiux thread: status messages edited to "UI/UX design stopped (not started)"…)

**Decision:** PARTIAL

## TR-DS-06

**DS-04 Retried automatically → DS-06 Designer working** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | The retried designer reads its inputs |
| Who | Karant designer |
| Slack before | `V-DS-04`: "⏳ … the designer did not start the first time, so karant.ai asked it once more at HH:MM. Waiting for it to start." |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | As TR-DS-04 | As TR-DS-04 | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-07 🟠_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-DS-07

**DS-04 Retried automatically → DS-05 Never started, twice** · 🟠 PARTIAL · failure

| Field | Value |
|---|---|
| Trigger | The retry also reads nothing in 5 minutes |
| Who | Phase watch |
| Slack before | `V-DS-04`: "⏳ … the designer did not start the first time, so karant.ai asked it once more at HH:MM. Waiting for it to start." |
| Slack after | `V-DS-05`: "🟠 … stopped: the designer never started, twice. An admin has to check the Karant designer task first…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Run moved to not-started; no third start | Database (Neon org-brain, read-only): no further design_runs row | ✅ |
| 2 | Status message becomes the notice with the cause and Start the design again | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-08](../evidence.md#e-08) (Grokbot reports: the designer never started (stopped twice, not started), then after #377 …)

**Decision:** PARTIAL

## TR-DS-08

**DS-06 Designer working → DS-06 Designer working** · 🟢 PASS · valid

| Field | Value |
|---|---|
| Trigger | Check-in or a Figma edit seen by Karant |
| Who | Karant designer / phase watch |
| Slack before | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | last_signal_at and note updated | Database (Neon org-brain, read-only): design_runs.last_signal_at, progress_note | ✅ |
| 2 | Status edited in place only when its text changes | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-13 ⚪, TR-DS-16 🟠_
- [x] Test evidence is attached.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-08](../evidence.md#e-08) (Grokbot reports: the designer never started (stopped twice, not started), then after #377 …)

**Decision:** PASS

## TR-DS-09

**DS-06 Designer working → DS-07 Quiet** · 🟠 PARTIAL · valid

| Field | Value |
|---|---|
| Trigger | 5 minutes without a sign of life |
| Who | Phase watch |
| Slack before | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Slack after | `V-DS-07`: "⌛ … no news from the designer since HH:MM … with no sign of life by HH:MM, karant.ai calls it stopped." |
| Automated tests | tests/design-runs.test.mjs: the watch keeps one status message… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Status edited to quiet | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [x] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [x] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-13 ⚪, TR-DS-16 🟠_
- [ ] Test evidence is attached.

> Automated test only.

**Evidence:** none yet

**Decision:** PARTIAL

## TR-DS-10

**DS-07 Quiet → DS-06 Designer working** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | A sign of life after being quiet |
| Who | Designer / phase watch |
| Slack before | `V-DS-07`: "⌛ … no news from the designer since HH:MM … with no sign of life by HH:MM, karant.ai calls it stopped." |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Status back to working | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-11 🟠_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED

## TR-DS-11

**DS-07 Quiet → DS-08 Designer disconnected** · 🟠 PARTIAL · failure

| Field | Value |
|---|---|
| Trigger | 15 minutes without a sign of life |
| Who | Phase watch |
| Slack before | `V-DS-07`: "⌛ … no news from the designer since HH:MM … with no sign of life by HH:MM, karant.ai calls it stopped." |
| Slack after | `V-DS-08`: "🟠 … stopped: the designer stopped responding: no sign of life for 15 minutes…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Run moved to disconnected | Database (Neon org-brain, read-only): design_runs.status | ☐ |
| 2 | Status becomes the notice with Start the design again | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

> Automated test only.

**Evidence:** none yet

**Decision:** PARTIAL

## TR-DS-12

**DS-08 Designer disconnected → DS-06 Designer working** · 🟠 PARTIAL · valid

| Field | Value |
|---|---|
| Trigger | A late check-in from the disconnected designer |
| Who | Karant designer |
| Slack before | `V-DS-08`: "🟠 … stopped: the designer stopped responding: no sign of life for 15 minutes…" |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Run back to inputs-read | Database (Neon org-brain, read-only): design_runs.status | ☐ |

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

> Automated test only.

**Evidence:** none yet

**Decision:** PARTIAL

## TR-DS-13

**DS-06 Designer working → DS-09 Designer over time** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | 60 minutes since the start |
| Who | Phase watch |
| Slack before | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Slack after | `V-DS-09`: "🟠 … stopped: the designer has worked for 60 minutes without finishing…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Run moved to timed-out; notice | Database (Neon org-brain, read-only): design_runs.status = timed-out | ☐ |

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

## TR-DS-14

**DS-05 Never started, twice → DS-01 Design start requested** · 🟠 PARTIAL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Start the design again |
| Who | Project member (thread.reply) |
| Guards | Only the newest run, only when stopped; atomic claim |
| Slack before | `V-DS-05`: "🟠 … stopped: the designer never started, twice. An admin has to check the Karant designer task first…" |
| Slack after | `V-DS-01`: "UI/UX design: starting the designer…" (first run) or "The revision went to the designer…" (revision). This message is the run's status. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Old run failed "started again"; new run started with the same kind, note and file | Database (Neon org-brain, read-only): design_runs: old failed 'started again', new started | ✅ |
| 2 | The clicked notice becomes the new run's status | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

**Checklist:**

- [ ] Initial workflow state is correct.
- [ ] Initial Slack interface is correct.
- [ ] User is authorized to perform the action.
- [ ] Required preconditions are satisfied.
- [x] The triggering event is handled correctly.
- [x] All required underlying operations are executed.
- [x] Expected side effects are independently verified.
- [x] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

> A person's restart was seen live (run 3814ca98, E-04). The notice it is pressed on was reworded in #378, so the Slack side needs one more look. Also from DS-02, DS-08, DS-09.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-08](../evidence.md#e-08) (Grokbot reports: the designer never started (stopped twice, not started), then after #377 …)

**Open issues:** [T-BR-08](../gaps.md#t-br-08) Two design runs can be live at the same time

**Decision:** PARTIAL

## TR-DS-15

**DS-06 Designer working → DS-10 Design reported** · 🟢 PASS · valid · critical path

| Field | Value |
|---|---|
| Trigger | The designer reports (file key, design document, every script) |
| Who | Karant designer |
| Slack before | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Slack after | `V-DS-10`: "✅ UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows." |
| Code | lib/design-runs.mjs receiveReport, readFigmaState |
| Automated tests | tests/design-runs.test.mjs: a report is stored once… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Report checked; Karant reads the Figma file itself (version, pages, fingerprints) | Figma REST GET /v1/files/<key> (version) equals design_runs.result.figma.version | ✅ |
| 2 | Run moved to reported, result stored once | Database (Neon org-brain, read-only): design_runs.status = reported, reported_at, result | ✅ |
| 3 | Status: "the designer finished…" | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-13 ⚪, TR-DS-16 🟠_
- [x] Test evidence is attached.

**Evidence:** [E-04](../evidence.md#e-04) (design_runs: 6 rows. af122e46 failed 401 (first project); ae16e96a failed, replaced; 7ec0f…); [E-05](../evidence.md#e-05) (Stored report of a18f1526: Figma version 2430404646822382481, last edited 2026-12-08T00:34…); [E-16](../evidence.md#e-16) (clinic-booking-uiux thread: status messages edited to "UI/UX design stopped (not started)"…)

**Decision:** PASS

## TR-DS-16

**DS-06 Designer working → DS-06 Designer working** · 🟠 PARTIAL · failure

| Field | Value |
|---|---|
| Trigger | A report that is refused (400) or Figma unreadable (502) |
| Who | Karant designer |
| Slack before | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Slack after | `V-DS-06`: "🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in)." |
| Automated tests | tests/design-runs.test.mjs: a report is checked… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Nothing stored; the designer is told to send again | Database (Neon org-brain, read-only): design_runs.status unchanged | ☐ |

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

**Evidence:** none yet

**Decision:** PARTIAL

## TR-DS-17

**DS-08 Designer disconnected → DS-10 Design reported** · 🟠 PARTIAL · valid

| Field | Value |
|---|---|
| Trigger | A late report from a disconnected or timed-out run |
| Who | Karant designer |
| Slack before | `V-DS-08`: "🟠 … stopped: the designer stopped responding: no sign of life for 15 minutes…" |
| Slack after | `V-DS-10`: "✅ UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Report accepted | Database (Neon org-brain, read-only): design_runs.status = reported | ☐ |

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

> Automated test only. Untrue after a restart: the replaced run's report is refused (T-UX-10).

**Evidence:** none yet

**Decision:** PARTIAL

## TR-DS-18

**DS-10 Design reported → DS-12 Design card: checks running** · 🟢 PASS · valid · critical path

| Field | Value |
|---|---|
| Trigger | Hand-over (after the report is acknowledged) |
| Who | System |
| On failure | goes to DS-11 Hand-over failed |
| Slack before | `V-DS-10`: "✅ UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows." |
| Slack after | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Code | lib/design-runs.mjs handOverDesign, openDesignPullRequest; agents/specification/agent/channels/design.ts |
| Automated tests | tests/design-runs.test.mjs: a reported design opens one pull request… |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Commit on uiux/<id>/<stamp>: docs/uiux-design.md, docs/figma/provenance.json, docs/figma/scripts/NN.js; message names the Figma file, version, page fingerprints, scripts | GitHub: git show <head> in the project repository; provenance.json version equals the card | ✅ |
| 2 | Pull request opened | GitHub: GET pulls?head=uiux/<id>/ | ✅ |
| 3 | Project check requested | GitHub: platform repository_dispatch run for that commit | ✅ |
| 4 | Card posted with Figma link, facts, approvers, readiness; draft PDF; next-step line | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-19 ⚪_
- [x] Test evidence is attached.

**Evidence:** [E-03](../evidence.md#e-03) (Platform check run 48090623144 checked out wewebplus-ai/clinic-booking-uiux at a77bef6 "UI…); [E-05](../evidence.md#e-05) (Stored report of a18f1526: Figma version 2430404646822382481, last edited 2026-12-08T00:34…); [E-07](../evidence.md#e-07) (UI/UX card while the check never ran: "Mandatory checks (0 of 1 passed): ⏳ Repository layo…)

**Decision:** PASS

## TR-DS-19

**DS-10 Design reported → DS-11 Hand-over failed** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | GitHub refuses the hand-over |
| Who | System |
| Slack before | `V-DS-10`: "✅ UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows." |
| Slack after | `V-DS-11`: "The designer finished, but karant.ai could not put the design in the project's repository: <reason>…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Thread told; design kept in Figma | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-ER-04](../gaps.md#t-er-04) A design the designer finished but karant.ai could not hand over has no recovery

**Decision:** UNTESTED

## TR-DS-20

**DS-12 Design card: checks running → DS-15 Design card: ready to decide** · 🟢 PASS · valid · critical path

| Field | Value |
|---|---|
| Trigger | The project check passes |
| Who | Platform check (GitHub Actions) and the phase watch |
| Slack before | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Slack after | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |
| Code | lib/readiness.mjs; lib/readiness-watch.mjs; .github/workflows/project-repo-ci.yml |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | check run "check" succeeded on the head commit | GitHub: check-runs for the head commit in the project repository (or the platform run log) | ✅ |
| 2 | Card redrawn: 1 of 1 passed, Approve | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ✅ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-21 🟠, TR-DS-23 ⚪_
- [x] Test evidence is attached.

**Evidence:** [E-03](../evidence.md#e-03) (Platform check run 48090623144 checked out wewebplus-ai/clinic-booking-uiux at a77bef6 "UI…); [E-06](../evidence.md#e-06) (UI/UX card after the check passed: "Mandatory checks (1 of 1 passed): ✓ Repository layout"…)

**Decision:** PASS

## TR-DS-21

**DS-12 Design card: checks running → DS-13 Design card: checks late** · 🟠 PARTIAL · failure

| Field | Value |
|---|---|
| Trigger | The check has not started after 10 minutes |
| Who | Phase watch |
| Slack before | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Slack after | `V-DS-13`: As DS-12 plus ":warning: The checks have not started after 10 minutes…" |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Note on the card; check asked for again (every 10 min for an hour, then hourly) | GitHub: repository_dispatch runs at that cadence | ☐ |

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

> Note seen live; the request cadence changed in #382 and is not yet observed.

**Evidence:** [E-07](../evidence.md#e-07) (UI/UX card while the check never ran: "Mandatory checks (0 of 1 passed): ⏳ Repository layo…); [E-13](../evidence.md#e-13) (Project repository checks: 400 of 400 recent runs failed at create-github-app-token (Inval…)

**Decision:** PARTIAL

## TR-DS-22

**DS-13 Design card: checks late → DS-15 Design card: ready to decide** · 🟢 PASS · valid

| Field | Value |
|---|---|
| Trigger | The late check passes |
| Who | Platform check |
| Slack before | `V-DS-13`: As DS-12 plus ":warning: The checks have not started after 10 minutes…" |
| Slack after | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | As TR-DS-20 | As TR-DS-20 | ✅ |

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
- [x] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

**Evidence:** [E-03](../evidence.md#e-03) (Platform check run 48090623144 checked out wewebplus-ai/clinic-booking-uiux at a77bef6 "UI…); [E-06](../evidence.md#e-06) (UI/UX card after the check passed: "Mandatory checks (1 of 1 passed): ✓ Repository layout"…)

**Decision:** PASS

## TR-DS-23

**DS-12 Design card: checks running → DS-14 Design card: checks failed** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | The check fails |
| Who | Platform check |
| Slack before | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |
| Slack after | `V-DS-14`: "✗ Checks failed" instead of Approve; maybe "Sent back to the agent automatically". |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Card shows Checks failed | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-DS-24

**DS-14 Design card: checks failed → DS-18 Revision requested** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Automatic send-back (at most twice) |
| Who | Phase watch |
| Slack before | `V-DS-14`: "✗ Checks failed" instead of Approve; maybe "Sent back to the agent automatically". |
| Slack after | `V-DS-18`: Closed card "Revision requested by @X: “note”. A new card follows…" and "The revision went to the designer, who edits the same Figma file." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | A revision run with the failure as its note | Database (Neon org-brain, read-only): design_runs kind revision | ☐ |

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

**Open issues:** [T-DC-03](../gaps.md#t-dc-03) Automatic send-back after a failed check is not suited to design cards

**Decision:** UNTESTED

## TR-DS-25

**DS-15 Design card: ready to decide → DS-16 Design card: writing a reason** · 🔴 FAIL · valid · critical path

| Field | Value |
|---|---|
| Trigger | Request revision or Reject |
| Who | Approver of UI/UX design |
| Slack before | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |
| Slack after | `V-DS-16`: The buttons become one text field for the reason (sent with Enter) and Cancel. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Slack sends the click to the app (block_actions request) | Vercel runtime logs show a POST from Slack at the time of the click | ☐ |
| 2 | Buttons become the reason field | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

**Checklist:**

- [x] Initial workflow state is correct.
- [x] Initial Slack interface is correct.
- [x] User is authorized to perform the action.
- [x] Required preconditions are satisfied.
- [ ] The triggering event is handled correctly.
- [ ] All required underlying operations are executed.
- [ ] Expected side effects are independently verified.
- [ ] Workflow state is persisted correctly.
- [ ] Resulting Slack interface matches the expected design.
- [ ] Subsequent user actions are available as intended.
- [ ] Failure and recovery behavior are verified.
- [x] Test evidence is attached.

> Tested live twice: nothing happened and no request reached the app. The cause is not known yet: the tester's click may not have reached Slack's interactivity at all. One press by the owner on the card tells the two apart (T-VE-13).

**Evidence:** [E-17](../evidence.md#e-17) (Request revision pressed twice on the clinic-booking-uiux card (22:19 and 22:48 ICT, from …)

**Open issues:** [T-BR-10](../gaps.md#t-br-10) Request revision on the design card did nothing when tested live

**Decision:** FAIL

## TR-DS-26

**DS-16 Design card: writing a reason → DS-15 Design card: ready to decide** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Cancel |
| Who | Approver |
| Slack before | `V-DS-16`: The buttons become one text field for the reason (sent with Enter) and Cancel. |
| Slack after | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Buttons restored with readiness | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-DS-27

**DS-16 Design card: writing a reason → DS-18 Revision requested** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Type the revision note and press Enter |
| Who | Approver of UI/UX design |
| Slack before | `V-DS-16`: The buttons become one text field for the reason (sent with Enter) and Cancel. |
| Slack after | `V-DS-18`: Closed card "Revision requested by @X: “note”. A new card follows…" and "The revision went to the designer, who edits the same Figma file." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Signed decision comment on the PR | GitHub: issue comments on the PR | ☐ |
| 2 | Card closed; decision notice; decision log | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |
| 3 | Revision delivered to the designer | GitHub: factory-revision-delivered comment | ☐ |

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

> ⚠️ **Defect, confirmed by reading the code, not yet tested:** the typed reason carries no button value, so the gate uses the platform repository, the repositories do not match, and the click is ignored silently on any project with its own repository.

**Evidence:** none yet

**Open issues:** [T-BR-03](../gaps.md#t-br-03) A typed Reject or Request revision reason is ignored, silently, on projects with their own repository

**Decision:** UNTESTED

## TR-DS-28

**DS-18 Revision requested → DS-01 Design start requested** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Revision run starts on the same Figma file |
| Who | System |
| Slack before | `V-DS-18`: Closed card "Revision requested by @X: “note”. A new card follows…" and "The revision went to the designer, who edits the same Figma file." |
| Slack after | `V-DS-01`: "UI/UX design: starting the designer…" (first run) or "The revision went to the designer…" (revision). This message is the run's status. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | design_runs row kind revision, note, figma_file_key | Database (Neon org-brain, read-only): design_runs kind = revision | ☐ |
| 2 | "The revision went to the designer…" becomes its status | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-DS-29

**DS-16 Design card: writing a reason → DS-21 Design rejected** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Type the reject reason and press Enter |
| Who | Approver |
| Slack before | `V-DS-16`: The buttons become one text field for the reason (sent with Enter) and Cancel. |
| Slack after | `V-DS-21`: Closed card "Closed. Rejected by @X: “reason”. Nothing was merged." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Decision comment; PR closed | GitHub: PR state closed, not merged | ☐ |
| 2 | Card closed; notice; channel line rejected | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-BR-03](../gaps.md#t-br-03) A typed Reject or Request revision reason is ignored, silently, on projects with their own repository; [T-MF-03](../gaps.md#t-mf-03) No way on after Reject

**Decision:** UNTESTED

## TR-DS-30

**DS-15 Design card: ready to decide → DS-17 Design card: approvals partial** · ⚪ UNTESTED · valid

| Field | Value |
|---|---|
| Trigger | Approve when every named approver must approve (not the last) |
| Who | Approver |
| Slack before | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |
| Slack after | `V-DS-17`: "Approvals: n of m" when every named approver must approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Approval comment; nothing merged | GitHub: factory-gate-approval comment, PR open | ☐ |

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

## TR-DS-31

**DS-15 Design card: ready to decide → DS-19 Design approved, recording** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Approve (the last needed approval) |
| Who | Approver of UI/UX design (named on the project; role eligible) |
| Guards | Slack signature; button matches the gate repository; policy phase.approve; readiness passed; idempotency key |
| Slack before | `V-DS-15`: "Mandatory checks (1 of 1 passed): ✓ Repository layout" and Approve. |
| Slack after | `V-DS-19`: Closed card "✅ Approved by @X"; "Approved: UI/UX design (pull request #N). Recording it as the new baseline. Release starts next." |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Signed decision comment, then the PR merged | GitHub: PR merged; decision comment by the app | ☐ |
| 2 | Card closed "Approved by @X"; decision notice; channel line; decision log | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

## TR-DS-32

**DS-19 Design approved, recording → RL-01 Release agent running** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | Gate chain after the merge |
| Who | System |
| On failure | goes to DS-20 Recording blocked |
| Slack before | `V-DS-19`: Closed card "✅ Approved by @X"; "Approved: UI/UX design (pull request #N). Recording it as the new baseline. Release starts next." |
| Slack after | `V-RL-01`: One pinned status: "Release running · stage k of 4…", bar, time; shared agent-run states AR-*. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | Baseline recorded: sha256 of docs/uiux-design.md at the merge commit, in project.yaml (uiux block) via a recording PR | GitHub: recording PR merged; project.yaml uiux.baseline.sha256 equals sha256 of the merged design document | ☐ |
| 2 | Transition comment next = release | GitHub: transition comment on the PR | ☐ |
| 3 | Release agent session started | phase-session comment; Release status message in the thread | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-33 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Open issues:** [T-ER-05](../gaps.md#t-er-05) When the recording pull request's check does not pass, the chain stops with no way on; [T-MO-02](../gaps.md#t-mo-02) A gate-chain step that failed is shown as done

**Decision:** UNTESTED

## TR-DS-33

**DS-19 Design approved, recording → DS-20 Recording blocked** · ⚪ UNTESTED · failure

| Field | Value |
|---|---|
| Trigger | The recording PR's check does not pass in 5 minutes |
| Who | System |
| Slack before | `V-DS-19`: Closed card "✅ Approved by @X"; "Approved: UI/UX design (pull request #N). Recording it as the new baseline. Release starts next." |
| Slack after | `V-DS-20`: "recording PR #N not merged: CI <state>"; no Release run. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | "recording PR #N not merged"; chain stops | Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons | ☐ |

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

**Open issues:** [T-ER-05](../gaps.md#t-er-05) When the recording pull request's check does not pass, the chain stops with no way on

**Decision:** UNTESTED

## TR-DS-34

**DS-10 Design reported → DS-12 Design card: checks running** · ⚪ UNTESTED · valid · critical path

| Field | Value |
|---|---|
| Trigger | A revision's hand-over |
| Who | System |
| Slack before | `V-DS-10`: "✅ UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows." |
| Slack after | `V-DS-12`: "UI/UX design: ready for your decision", facts, links incl. Open in Figma, Approver, "Mandatory checks (0 of 1)", disabled Approve. |

**Underlying operations, each checked on its own (not from what Slack shows):**

| # | Operation | How to verify independently | Verified |
|---|---|---|---|
| 1 | New commit on the same PR (no new PR); new card | GitHub: one PR, two commits; commit message "Revision drawn by design run… for: <note>" | ☐ |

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
- [–] Failure and recovery behavior are verified. _Failure paths are their own transitions: TR-DS-19 ⚪_
- [ ] Test evidence is attached.

**Evidence:** none yet

**Decision:** UNTESTED
