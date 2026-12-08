// Every transition of the UI/UX workflow in Slack, with how to verify it.
// ops: the underlying operations, each with an independent check ("check")
// that does not rely on what Slack shows. kind: valid | failure | prohibited.
// critical: on a critical end-to-end journey. checked: the checklist items
// already verified (only for orange). na: checklist items that do not apply.
const T = (id, from, to, o) => ({
  id, from, to, kind: "valid", critical: false, status: "gray", evidence: [], checked: [], na: {}, issues: [], tests: [], files: [],
  ui: { before: `V-${from}`, during: o.during ?? null, after: `V-${to}` }, ...o,
});

const SLACK = "Slack thread: read with conversations.replies (or the Slack connector) and compare text and buttons";
const DB = (q) => `Database (Neon org-brain, read-only): ${q}`;
const GH = (q) => `GitHub: ${q}`;

export const TRANSITIONS = [
  // ===== Lifecycle (L0) =======================================================
  T("TR-L0-01", "PH-0", "PH-1", { trigger: "A person asks for a project (top-level message or menu)", actor: "Member whose role includes project.create", critical: true, status: "orange", evidence: ["E-01", "E-02"], composite: ["TR-SU-01", "TR-SU-03"], effects: "Setup row opened, project message posted" }),
  T("TR-L0-02", "PH-1", "PH-2", { trigger: "Create project succeeds", actor: "Setup", critical: true, status: "orange", evidence: ["E-01", "E-02", "E-04"], composite: ["TR-SU-22", "TR-DS-01"] }),
  T("TR-L0-03", "PH-2", "PH-3", { trigger: "Design approved, baseline recorded, Release started", actor: "Approver of UI/UX design", critical: true, composite: ["TR-DS-31", "TR-DS-32"] }),
  T("TR-L0-04", "PH-3", "PH-4", { trigger: "Release approved, baseline recorded, Closure started", actor: "Approver of Release", critical: true, composite: ["TR-RL-08", "TR-RL-09"] }),
  T("TR-L0-05", "PH-4", "PH-5", { trigger: "Closure approved and recorded", actor: "Approver of Closure (PM only)", critical: true, composite: ["TR-CL-08", "TR-CL-09"] }),
  T("TR-L0-06", "PH-1", "PH-X", { trigger: "Cancel setup", actor: "Member with project.create", composite: ["TR-SU-25"] }),
  T("TR-L0-07", "PH-2", "PH-R", { trigger: "Reject on the design card", actor: "Approver", composite: ["TR-DS-29"] }),
  T("TR-L0-08", "PH-3", "PH-R", { trigger: "Reject on the Release card", actor: "Approver", composite: ["TR-RL-11"] }),
  T("TR-L0-09", "PH-4", "PH-R", { trigger: "Reject on the Closure card", actor: "Approver", composite: ["TR-CL-11"] }),

  // ===== Setup ================================================================
  T("TR-SU-01", "PH-0", "SU-01", {
    trigger: "Top-level message mentioning @karant.ai with a request (e.g. \"New UI/UX project. Brief: …\")", actor: "Member with project.create (PM by default)",
    pre: "No project or setup bound to the message; the specification agent's config is approved", guards: "isNewProjectRequest; mayAct project.create; setupByRequest dedupe",
    ops: [
      { op: "Project message posted at top level", check: SLACK },
      { op: "project_setups row created (status open, step connections, request_ts, workflow proposed uiux)", check: DB("select step,status,workflow,request_ts from project_setups where thread_ts=<project message ts>") },
      { op: "Pointer posted under the request: \"This request became a project…\"", check: SLACK },
      { op: "Connections checked (Slack, GitHub org, knowledge)", check: "Setup thread shows the checking card, then the step 1 record" },
    ],
    fail: "SU-00", recovery: "\"The setup could not be started: <msg>. Nothing was created.\" (a setup row may remain: see T-ST-04)",
    critical: true, status: "orange", evidence: ["E-01", "E-02"], checked: ["state0", "ui0", "trigger", "ops", "persist", "ui1", "evidence"],
    files: ["agents/specification/agent/channels/slack.ts (isNewProjectRequest path)", "lib/project-team.mjs openSetup", "lib/onboarding.mjs proposeDefinition"], tests: ["tests/project-setup-flow.test.mjs: a project asked for in a channel message…", "tests/onboarding.test.mjs: proposals"],
    note: "Observed before #383 changed the setup permission checks; retest on the current build.",
  }),
  T("TR-SU-02", "PH-0", "SU-00", { trigger: "Bare mention @karant.ai at top level", actor: "Member", ops: [{ op: "Menu card posted (only the asker may use it)", check: SLACK }], files: ["lib/org-settings-slack.mjs menuCard"], tests: ["tests/org-settings.test.mjs: the menu holds only what the person may do"] }),
  T("TR-SU-03", "SU-00", "SU-01", { trigger: "Start a project on the menu", actor: "The asker, with project.create", guards: "asker === clicker; mayAct project.create", ops: [{ op: "Menu message becomes the project message; setup row opened", check: DB("project_setups row with thread_ts = menu message ts") }, { op: "Connections checked", check: SLACK }], fail: "SU-00", recovery: "\"That did not work: …\"", critical: true }),
  T("TR-SU-04", "SU-01", "SU-03", { trigger: "All required connections work", actor: "System", ops: [{ op: "Step 1 record, then the workflow card", check: SLACK }, { op: "step = workflow", check: DB("project_setups.step") }], critical: true, status: "orange", evidence: ["E-01"], checked: ["ui1", "evidence"] }),
  T("TR-SU-05", "SU-01", "SU-02", { kind: "failure", trigger: "A required connection fails (Slack, GitHub or knowledge)", actor: "System", ops: [{ op: "Connections card names the failure and the fix", check: SLACK }, { op: "Root line waits for an admin", check: SLACK }], issues: ["T-UX-07"] }),
  T("TR-SU-06", "SU-02", "SU-01", { trigger: "Check again", actor: "Member with project.create", ops: [{ op: "Connections checked again", check: SLACK }] }),
  T("TR-SU-07", "SU-03", "SU-03", { trigger: "Choose another workflow in the select", actor: "Member with project.create", ops: [{ op: "Card redrawn with the selection", check: SLACK }] }),
  T("TR-SU-08", "SU-03", "SU-05", {
    trigger: "Continue with UI/UX", actor: "Member with project.create", guards: "UI/UX offered; setup open",
    ops: [{ op: "workflow = uiux, step = input, card_ts stored", check: DB("project_setups.workflow, step, card_ts") }, { op: "Choice card becomes \"Step 2 · Workflow: UI/UX… 3 approval steps\"", check: SLACK }, { op: "Brief card counts the request message", check: SLACK }],
    critical: true, status: "orange", evidence: ["E-01", "E-02"], checked: ["ui1", "persist", "evidence"], issues: ["T-ST-03"],
    note: "Goes to SU-04 instead when the request message had no brief text.",
  }),
  T("TR-SU-09", "SU-04", "SU-05", { trigger: "Reply in the thread with the brief (text or one .md/.txt file)", actor: "Starter, or member with project.create", ops: [{ op: "Brief card redrawn: \"Received from…\"", check: SLACK }], tests: ["tests/project-setup-flow.test.mjs: step 3…"] }),
  T("TR-SU-10", "SU-04", "SU-06", { kind: "failure", trigger: "Reply with a refused file (none .md/.txt, several, over 1 MB)", actor: "Member", ops: [{ op: "Card shows the problem, no Use button", check: SLACK }] }),
  T("TR-SU-11", "SU-05", "SU-04", { trigger: "Clear what I received", actor: "Member with project.create", ops: [{ op: "tor_after = latest message ts", check: DB("project_setups.tor_after") }, { op: "Card back to waiting", check: SLACK }] }),
  T("TR-SU-12", "SU-05", "SU-07", {
    trigger: "Use this text / Use this file", actor: "Member with project.create",
    ops: [{ op: "Brief read again (file downloaded if any)", check: "Card says what was used" }, { op: "step = team, project_title from the brief", check: DB("project_setups.step, project_title") }, { op: "Step 3 record and the team card", check: SLACK }],
    critical: true, status: "orange", evidence: ["E-01", "E-02"], checked: ["ui1", "persist", "evidence"], issues: ["T-BR-04"],
  }),
  T("TR-SU-13", "SU-07", "SU-08", { trigger: "Choose a person", actor: "Member with project.create", ops: [{ op: "Member card with role-limited ticks", check: SLACK }], critical: true, status: "orange", evidence: ["E-01"], checked: ["evidence"] }),
  T("TR-SU-14", "SU-08", "SU-08", { trigger: "Tick or untick Allow approval", actor: "Member with project.create", ops: [{ op: "Card redrawn (nothing stored yet)", check: SLACK }] }),
  T("TR-SU-15", "SU-08", "SU-07", {
    trigger: "Save / Add to project", actor: "Member with project.create", guards: "Role eligibility per step (Closure PM only)",
    ops: [{ op: "team JSON written with the ticked stages", check: DB("project_setups.team") }, { op: "Team card lists the person and what they approve", check: SLACK }],
    critical: true, status: "orange", evidence: ["E-01", "E-02"], checked: ["ui1", "evidence"], issues: ["T-BR-05"],
  }),
  T("TR-SU-16", "SU-08", "SU-07", { trigger: "Remove from project, or Back", actor: "Member with project.create", guards: "The starter cannot be removed", ops: [{ op: "team JSON without the person", check: DB("project_setups.team") }] }),
  T("TR-SU-17", "SU-07", "SU-09", {
    trigger: "Done", actor: "Member with project.create", guards: "setupBlocker: someone may approve UI/UX design",
    ops: [{ op: "Name suggested (taken names get a number)", check: GH("no repository with that name in the org") }, { op: "step = create", check: DB("project_setups.step") }, { op: "Step 4 record and the Create card", check: SLACK }],
    critical: true, status: "orange", evidence: ["E-01"], checked: ["ui1", "evidence"], issues: ["T-UX-05"],
  }),
  T("TR-SU-18", "SU-09", "SU-10", { trigger: "Change name", actor: "Member with project.create", ops: [{ op: "Rename card", check: SLACK }] }),
  T("TR-SU-19", "SU-10", "SU-09", { trigger: "A valid name (Enter), or Back", actor: "Member with project.create", ops: [{ op: "project_name stored; Create card with the name", check: DB("project_setups.project_name") }] }),
  T("TR-SU-20", "SU-10", "SU-10", { kind: "failure", trigger: "An invalid name", actor: "Member", ops: [{ op: "Rename card with the problem", check: SLACK }] }),
  T("TR-SU-21", "SU-09", "SU-11", {
    trigger: "Create project", actor: "Member with project.create", guards: "setupBlocker; the name is still free; atomic move create → creating",
    ops: [{ op: "Setup moved to creating (once)", check: DB("project_setups.status = creating") }, { op: "Create card becomes the step 5 record; channel line: being created", check: SLACK }],
    critical: true, status: "orange", evidence: ["E-01", "E-02"], checked: ["ui1", "persist", "evidence"],
  }),
  T("TR-SU-22", "SU-11", "SU-13", {
    trigger: "Repository and first files made, team applied", actor: "System (the person who pressed Create)",
    ops: [
      { op: "GitHub repository wewebplus-ai/<id> created", check: GH("GET /repos/wewebplus-ai/<id>") },
      { op: "One commit with projects/<id>/project.yaml (workflowDefinition uiux, startsFrom brief, brief sha256) and docs/brief.md unchanged", check: GH("contents at the default branch; sha256 of brief.md equals project.yaml") },
      { op: "projects row; setup claimed (status done, project_id)", check: DB("project_setups.status = done, project_id; projects row") },
      { op: "Team members get project_member; phase approvers set per stage (rule any)", check: DB("role assignments and phase approvers for the project") },
      { op: "Audit project.create and project.setup", check: DB("audit rows") },
      { op: "Created record with the repository link; channel line names the project", check: SLACK },
    ],
    fail: "SU-12", recovery: "Try again on the failed card",
    critical: true, status: "orange", evidence: ["E-01", "E-02", "E-03"], checked: ["ops", "persist", "ui1", "evidence"],
    issues: ["T-BR-01", "T-BR-02", "T-VE-02"], note: "Verified for the starter pressing Create (before #383). If someone else presses Create, the team is not applied (T-BR-01).",
  }),
  T("TR-SU-23", "SU-11", "SU-12", { kind: "failure", trigger: "Repository or files cannot be made", actor: "System", ops: [{ op: "step = failed (status stays creating)", check: DB("project_setups.step = failed") }, { op: "Failed card with Try again", check: SLACK }], issues: ["T-ER-03"] }),
  T("TR-SU-24", "SU-12", "SU-11", { trigger: "Try again", actor: "Member with project.create", guards: "Atomic move failed → creating; same name", ops: [{ op: "Same creation, idempotent (existing project.yaml kept)", check: GH("one repository, one setup commit") }] }),
  T("TR-SU-25", "SU-02", "PH-X", { trigger: "Cancel setup (from any card that offers it)", actor: "Member with project.create", guards: "status open", ops: [{ op: "status = cancelled", check: DB("project_setups.status") }, { op: "Card and channel line say cancelled", check: SLACK }], note: "Also from SU-04 to SU-09. Not offered on SU-03 or SU-12.", issues: ["T-UX-06"] }),
  T("TR-SU-26", "SU-09", "SU-09", { kind: "failure", trigger: "Create project when the name was taken meanwhile", actor: "Member", ops: [{ op: "Card redrawn with a new name; nothing created", check: GH("no repository created") }] }),
  T("TR-SU-27", "SU-11", "SU-13", {
    trigger: "Create project pressed by someone other than the starter (allowed since #383)", actor: "Member with project.create who did not start the setup",
    ops: [{ op: "The setup's team and approvers are applied to the project", check: DB("phase approvers for the project equal the setup's team") }, { op: "Setup claimed (status done)", check: DB("project_setups.status") }],
    status: "gray", issues: ["T-BR-01"], defect: "Confirmed by reading the code: claimSetup matches started_by = the clicker, so the team is not applied and the setup stays creating.",
  }),

  // ===== UI/UX design =========================================================
  T("TR-DS-01", "SU-13", "DS-01", {
    trigger: "Project created with the designer configured", actor: "System",
    ops: [{ op: "design_runs row (kind first, status started, key hash only)", check: DB("select status,kind from design_runs where project_key=<id>") }, { op: "Status message posted and stored (status_ts)", check: DB("design_runs.status_ts not empty") }],
    critical: true, status: "orange", evidence: ["E-04", "E-16"], checked: ["ops", "persist", "evidence"], note: "Seen live for clinic-booking-uiux; the start wording changed in #378.",
  }),
  T("TR-DS-02", "DS-01", "DS-03", {
    trigger: "Claude Code accepts the start", actor: "System → Karant designer task",
    ops: [{ op: "POST routines/<task>/fire with anthropic-version and the run's three addresses under /eve/specification/v1/design/runs/<id>", check: "The task's run list shows a run at that time (get_trigger last_run), and the session's first message names the run id" }, { op: "Session URL stored", check: DB("design_runs.session_url") }],
    critical: true, status: "green", evidence: ["E-04", "E-10"], files: ["lib/design-runs.mjs startDesignRun, fireDesigner, startText"], tests: ["tests/design-runs.test.mjs: starting a run…"],
  }),
  T("TR-DS-03", "DS-01", "DS-02", {
    kind: "failure", trigger: "Claude Code refuses the start (401/403/other)", actor: "System",
    ops: [{ op: "Run moved to failed with Claude Code's reason", check: DB("design_runs.status = failed, error") }, { op: "Notice with the reason and Start the design again", check: SLACK }],
    status: "orange", evidence: ["E-09", "E-04"], checked: ["ops", "persist", "evidence"], note: "Seen live (401) on an older build with plain text; the current notice with a button is untested live.", issues: ["T-ER-02"],
  }),
  T("TR-DS-04", "DS-03", "DS-06", {
    trigger: "The designer reads its inputs, then checks in", actor: "Karant designer (one-time run key)",
    ops: [{ op: "GET inputs answered 200 with the brief", check: "Designer session transcript" }, { op: "Run moved to inputs-read; signal recorded", check: DB("design_runs.status, last_signal_at, last_signal_kind") }, { op: "Status message edited: \"the designer is working. Latest…\"", check: SLACK }],
    critical: true, status: "green", evidence: ["E-04", "E-08"], files: ["lib/design-runs.mjs runInputs, receiveProgress"], tests: ["tests/design-runs.test.mjs: the designer reads the brief…"],
  }),
  T("TR-DS-05", "DS-03", "DS-04", {
    kind: "failure", trigger: "Nothing read 5 minutes after the start (watch, every 2 minutes)", actor: "Phase watch",
    ops: [{ op: "Run moved to not-started; a new run started once (auto_restart true)", check: DB("two design_runs rows, the second auto_restart = true") }, { op: "The same status message edited (no new post)", check: SLACK }],
    status: "orange", evidence: ["E-04", "E-16"], checked: ["ops", "persist", "evidence"], note: "Seen live before #378, which now edits the message instead of posting a second one.",
  }),
  T("TR-DS-06", "DS-04", "DS-06", { trigger: "The retried designer reads its inputs", actor: "Karant designer", status: "gray", ops: [{ op: "As TR-DS-04", check: "As TR-DS-04" }] }),
  T("TR-DS-07", "DS-04", "DS-05", {
    kind: "failure", trigger: "The retry also reads nothing in 5 minutes", actor: "Phase watch",
    ops: [{ op: "Run moved to not-started; no third start", check: DB("no further design_runs row") }, { op: "Status message becomes the notice with the cause and Start the design again", check: SLACK }],
    status: "orange", evidence: ["E-04", "E-08"], checked: ["ops", "evidence"],
  }),
  T("TR-DS-08", "DS-06", "DS-06", { trigger: "Check-in or a Figma edit seen by Karant", actor: "Karant designer / phase watch", ops: [{ op: "last_signal_at and note updated", check: DB("design_runs.last_signal_at, progress_note") }, { op: "Status edited in place only when its text changes", check: SLACK }], status: "green", evidence: ["E-04", "E-08"] }),
  T("TR-DS-09", "DS-06", "DS-07", { trigger: "5 minutes without a sign of life", actor: "Phase watch", ops: [{ op: "Status edited to quiet", check: SLACK }], tests: ["tests/design-runs.test.mjs: the watch keeps one status message…"], status: "orange", checked: ["trigger", "ui1"], note: "Automated test only." }),
  T("TR-DS-10", "DS-07", "DS-06", { trigger: "A sign of life after being quiet", actor: "Designer / phase watch", ops: [{ op: "Status back to working", check: SLACK }] }),
  T("TR-DS-11", "DS-07", "DS-08", { kind: "failure", trigger: "15 minutes without a sign of life", actor: "Phase watch", ops: [{ op: "Run moved to disconnected", check: DB("design_runs.status") }, { op: "Status becomes the notice with Start the design again", check: SLACK }], status: "orange", checked: ["trigger", "persist"], note: "Automated test only." }),
  T("TR-DS-12", "DS-08", "DS-06", { trigger: "A late check-in from the disconnected designer", actor: "Karant designer", ops: [{ op: "Run back to inputs-read", check: DB("design_runs.status") }], status: "orange", checked: ["trigger", "persist"], note: "Automated test only." }),
  T("TR-DS-13", "DS-06", "DS-09", { kind: "failure", trigger: "60 minutes since the start", actor: "Phase watch", ops: [{ op: "Run moved to timed-out; notice", check: DB("design_runs.status = timed-out") }] }),
  T("TR-DS-14", "DS-05", "DS-01", {
    trigger: "Start the design again", actor: "Project member (thread.reply)", guards: "Only the newest run, only when stopped; atomic claim",
    ops: [{ op: "Old run failed \"started again\"; new run started with the same kind, note and file", check: DB("design_runs: old failed 'started again', new started") }, { op: "The clicked notice becomes the new run's status", check: SLACK }],
    critical: true, status: "orange", evidence: ["E-04", "E-08"], checked: ["trigger", "ops", "effects", "persist", "evidence"], note: "A person's restart was seen live (run 3814ca98, E-04). The notice it is pressed on was reworded in #378, so the Slack side needs one more look. Also from DS-02, DS-08, DS-09.", issues: ["T-BR-08"],
  }),
  T("TR-DS-15", "DS-06", "DS-10", {
    trigger: "The designer reports (file key, design document, every script)", actor: "Karant designer",
    ops: [{ op: "Report checked; Karant reads the Figma file itself (version, pages, fingerprints)", check: "Figma REST GET /v1/files/<key> (version) equals design_runs.result.figma.version" }, { op: "Run moved to reported, result stored once", check: DB("design_runs.status = reported, reported_at, result") }, { op: "Status: \"the designer finished…\"", check: SLACK }],
    critical: true, status: "green", evidence: ["E-04", "E-05", "E-16"], files: ["lib/design-runs.mjs receiveReport, readFigmaState"], tests: ["tests/design-runs.test.mjs: a report is stored once…"],
  }),
  T("TR-DS-16", "DS-06", "DS-06", { kind: "failure", trigger: "A report that is refused (400) or Figma unreadable (502)", actor: "Karant designer", ops: [{ op: "Nothing stored; the designer is told to send again", check: DB("design_runs.status unchanged") }], tests: ["tests/design-runs.test.mjs: a report is checked…"], status: "orange", checked: ["trigger", "persist"] }),
  T("TR-DS-17", "DS-08", "DS-10", { trigger: "A late report from a disconnected or timed-out run", actor: "Karant designer", ops: [{ op: "Report accepted", check: DB("design_runs.status = reported") }], status: "orange", checked: ["trigger", "persist"], note: "Automated test only. Untrue after a restart: the replaced run's report is refused (T-UX-10)." }),
  T("TR-DS-18", "DS-10", "DS-12", {
    trigger: "Hand-over (after the report is acknowledged)", actor: "System",
    ops: [
      { op: "Commit on uiux/<id>/<stamp>: docs/uiux-design.md, docs/figma/provenance.json, docs/figma/scripts/NN.js; message names the Figma file, version, page fingerprints, scripts", check: GH("git show <head> in the project repository; provenance.json version equals the card") },
      { op: "Pull request opened", check: GH("GET pulls?head=uiux/<id>/") },
      { op: "Project check requested", check: GH("platform repository_dispatch run for that commit") },
      { op: "Card posted with Figma link, facts, approvers, readiness; draft PDF; next-step line", check: SLACK },
    ],
    fail: "DS-11", critical: true, status: "green", evidence: ["E-03", "E-05", "E-07"], files: ["lib/design-runs.mjs handOverDesign, openDesignPullRequest", "agents/specification/agent/channels/design.ts"], tests: ["tests/design-runs.test.mjs: a reported design opens one pull request…"],
  }),
  T("TR-DS-19", "DS-10", "DS-11", { kind: "failure", trigger: "GitHub refuses the hand-over", actor: "System", ops: [{ op: "Thread told; design kept in Figma", check: SLACK }], issues: ["T-ER-04"] }),
  T("TR-DS-20", "DS-12", "DS-15", {
    trigger: "The project check passes", actor: "Platform check (GitHub Actions) and the phase watch",
    ops: [{ op: "check run \"check\" succeeded on the head commit", check: GH("check-runs for the head commit in the project repository (or the platform run log)") }, { op: "Card redrawn: 1 of 1 passed, Approve", check: SLACK }],
    critical: true, status: "green", evidence: ["E-03", "E-06"], files: ["lib/readiness.mjs", "lib/readiness-watch.mjs", ".github/workflows/project-repo-ci.yml"],
  }),
  T("TR-DS-21", "DS-12", "DS-13", { kind: "failure", trigger: "The check has not started after 10 minutes", actor: "Phase watch", ops: [{ op: "Note on the card; check asked for again (every 10 min for an hour, then hourly)", check: GH("repository_dispatch runs at that cadence") }], status: "orange", evidence: ["E-07", "E-13"], checked: ["ui1", "evidence"], note: "Note seen live; the request cadence changed in #382 and is not yet observed." }),
  T("TR-DS-22", "DS-13", "DS-15", { trigger: "The late check passes", actor: "Platform check", ops: [{ op: "As TR-DS-20", check: "As TR-DS-20" }], status: "green", evidence: ["E-03", "E-06"] }),
  T("TR-DS-23", "DS-12", "DS-14", { kind: "failure", trigger: "The check fails", actor: "Platform check", ops: [{ op: "Card shows Checks failed", check: SLACK }] }),
  T("TR-DS-24", "DS-14", "DS-18", { trigger: "Automatic send-back (at most twice)", actor: "Phase watch", ops: [{ op: "A revision run with the failure as its note", check: DB("design_runs kind revision") }], issues: ["T-DC-03"] }),
  T("TR-DS-25", "DS-15", "DS-16", { trigger: "Request revision or Reject", actor: "Approver of UI/UX design", ops: [{ op: "Slack sends the click to the app (block_actions request)", check: "Vercel runtime logs show a POST from Slack at the time of the click" }, { op: "Buttons become the reason field", check: SLACK }], critical: true, status: "red", evidence: ["E-17"], checked: ["state0", "ui0", "auth", "pre", "evidence"], issues: ["T-BR-10"], note: "Tested live twice: nothing happened and no request reached the app. The cause is not known yet: the tester's click may not have reached Slack's interactivity at all. One press by the owner on the card tells the two apart (T-VE-13)." }),
  T("TR-DS-26", "DS-16", "DS-15", { trigger: "Cancel", actor: "Approver", ops: [{ op: "Buttons restored with readiness", check: SLACK }] }),
  T("TR-DS-27", "DS-16", "DS-18", {
    trigger: "Type the revision note and press Enter", actor: "Approver of UI/UX design",
    ops: [{ op: "Signed decision comment on the PR", check: GH("issue comments on the PR") }, { op: "Card closed; decision notice; decision log", check: SLACK }, { op: "Revision delivered to the designer", check: GH("factory-revision-delivered comment") }],
    critical: true, issues: ["T-BR-03"], defect: "Confirmed by reading the code (lib/slack-gate.ts line 281): the typed reason carries no button value, so the gate uses the platform repository, the repositories do not match, and the click is ignored silently on any project with its own repository.",
  }),
  T("TR-DS-28", "DS-18", "DS-01", {
    trigger: "Revision run starts on the same Figma file", actor: "System",
    ops: [{ op: "design_runs row kind revision, note, figma_file_key", check: DB("design_runs kind = revision") }, { op: "\"The revision went to the designer…\" becomes its status", check: SLACK }],
    critical: true, then: "The revision's report adds a commit to the same pull request and a new card follows (TR-DS-34)",
  }),
  T("TR-DS-29", "DS-16", "DS-21", { trigger: "Type the reject reason and press Enter", actor: "Approver", ops: [{ op: "Decision comment; PR closed", check: GH("PR state closed, not merged") }, { op: "Card closed; notice; channel line rejected", check: SLACK }], issues: ["T-BR-03", "T-MF-03"] }),
  T("TR-DS-30", "DS-15", "DS-17", { trigger: "Approve when every named approver must approve (not the last)", actor: "Approver", ops: [{ op: "Approval comment; nothing merged", check: GH("factory-gate-approval comment, PR open") }] }),
  T("TR-DS-31", "DS-15", "DS-19", {
    trigger: "Approve (the last needed approval)", actor: "Approver of UI/UX design (named on the project; role eligible)",
    guards: "Slack signature; button matches the gate repository; policy phase.approve; readiness passed; idempotency key",
    ops: [{ op: "Signed decision comment, then the PR merged", check: GH("PR merged; decision comment by the app") }, { op: "Card closed \"Approved by @X\"; decision notice; channel line; decision log", check: SLACK }],
    critical: true,
  }),
  T("TR-DS-32", "DS-19", "RL-01", {
    trigger: "Gate chain after the merge", actor: "System",
    ops: [
      { op: "Baseline recorded: sha256 of docs/uiux-design.md at the merge commit, in project.yaml (uiux block) via a recording PR", check: GH("recording PR merged; project.yaml uiux.baseline.sha256 equals sha256 of the merged design document") },
      { op: "Transition comment next = release", check: GH("transition comment on the PR") },
      { op: "Release agent session started", check: "phase-session comment; Release status message in the thread" },
    ],
    fail: "DS-20", critical: true, issues: ["T-ER-05", "T-MO-02"],
  }),
  T("TR-DS-33", "DS-19", "DS-20", { kind: "failure", trigger: "The recording PR's check does not pass in 5 minutes", actor: "System", ops: [{ op: "\"recording PR #N not merged\"; chain stops", check: SLACK }], issues: ["T-ER-05"] }),
  T("TR-DS-34", "DS-10", "DS-12", { trigger: "A revision's hand-over", actor: "System", ops: [{ op: "New commit on the same PR (no new PR); new card", check: GH("one PR, two commits; commit message \"Revision drawn by design run… for: <note>\"") }], critical: true }),

  // ===== Release ==============================================================
  T("TR-RL-01", "RL-01", "RL-03", {
    trigger: "The Release agent loads the approved design and opens its pull request", actor: "Release agent",
    ops: [
      { op: "Loader reads the uiux baseline at HEAD and at its merge commit; hashes match", check: GH("sha256 of docs/uiux-design.md at HEAD equals project.yaml uiux.baseline") },
      { op: "Figma read again; every page matches provenance.json", check: "Figma REST read of the file; compare page fingerprints with provenance.json" },
      { op: "No tests run; release-notes.md has What is delivered and Known limitations only", check: GH("release PR files") },
      { op: "release-verification.md: Figma at delivery, pages unchanged n/n", check: GH("file contents") },
      { op: "Card posted", check: SLACK },
    ],
    critical: true, issues: ["T-UX-09", "T-ST-07"], tests: ["tests/uiux-release.test.mjs"],
  }),
  T("TR-RL-02", "RL-01", "RL-02", { kind: "failure", trigger: "A Figma page was edited, added or removed after approval", actor: "Release agent", ops: [{ op: "No release PR; the reply names the changed pages", check: GH("no release/<id>/ PR") }], issues: ["T-MF-02"], tests: ["tests/uiux-release.test.mjs: …refused while the Figma pages changed"] }),
  T("TR-RL-03", "RL-01", "RL-02", { kind: "failure", trigger: "docs/uiux-design.md changed on main after approval", actor: "Release agent", ops: [{ op: "Loader stops with uiux-hash-mismatch", check: "Agent reply" }], issues: ["T-MF-02"] }),
  T("TR-RL-04", "RL-03", "RL-03", { trigger: "The release check passes; Approve appears", actor: "Platform check", ops: [{ op: "As TR-DS-20", check: "As TR-DS-20" }] }),
  T("TR-RL-05", "RL-03", "RL-04", { trigger: "Request revision (reason)", actor: "Approver of Release", ops: [{ op: "Revision delivered to the bound Release session", check: GH("factory-revision-delivered comment") }], issues: ["T-BR-03"] }),
  T("TR-RL-06", "RL-04", "RL-03", { trigger: "The agent revises; new commit on the same PR; new card", actor: "Release agent", ops: [{ op: "Same PR, new commit", check: GH("one release PR") }] }),
  T("TR-RL-08", "RL-03", "RL-05", { trigger: "Approve", actor: "Approver of Release", ops: [{ op: "Decision comment, PR merged", check: GH("PR merged") }, { op: "No hosting, Vercel or Neon message", check: SLACK }], critical: true, tests: ["tests/uiux-release.test.mjs: approving a release with no architecture…"] }),
  T("TR-RL-09", "RL-05", "CL-01", { trigger: "Gate chain: release baseline recorded; Closure started", actor: "System", ops: [{ op: "release baseline in project.yaml", check: GH("project.yaml release.baseline") }, { op: "Closure session started", check: "phase-session comment; Closure status message" }], critical: true }),
  T("TR-RL-11", "RL-03", "RL-06", { trigger: "Reject (reason)", actor: "Approver of Release", ops: [{ op: "PR closed", check: GH("PR closed") }], issues: ["T-MF-03"] }),

  // ===== Closure ==============================================================
  T("TR-CL-01", "CL-01", "CL-03", {
    trigger: "The Closure agent writes the report and opens its pull request", actor: "Closure agent",
    ops: [{ op: "Baselines uiux and release verified", check: GH("closure-report.md Record section") }, { op: "Outcome gives the approved Figma link; no production link asked", check: GH("closure-report.md") }, { op: "Card posted", check: SLACK }],
    critical: true, issues: ["T-UX-09"],
  }),
  T("TR-CL-02", "CL-01", "CL-02", { kind: "failure", trigger: "The closure report is refused (sections, findings)", actor: "Closure agent", ops: [{ op: "No PR; reply says why", check: SLACK }], issues: ["T-BR-06"] }),
  T("TR-CL-05", "CL-03", "CL-04", { trigger: "Request revision", actor: "Approver of Closure", ops: [{ op: "Revision delivered to the Closure session", check: GH("delivery comment") }], issues: ["T-BR-03"] }),
  T("TR-CL-06", "CL-04", "CL-03", { trigger: "The agent revises; new card", actor: "Closure agent", ops: [{ op: "Same PR, new commit", check: GH("one closure PR") }] }),
  T("TR-CL-08", "CL-03", "CL-05", { trigger: "Approve", actor: "Approver of Closure (PM only)", ops: [{ op: "PR merged", check: GH("PR merged") }], critical: true }),
  T("TR-CL-09", "CL-05", "PH-5", { trigger: "Gate chain: closure baseline recorded; no next step", actor: "System", ops: [{ op: "closure baseline; routeFor returns nothing", check: GH("project.yaml closure.baseline") }, { op: "\"UI/UX workflow complete…\"; channel line: every step approved", check: SLACK }], critical: true, issues: ["T-ER-06"] }),
  T("TR-CL-11", "CL-03", "CL-06", { trigger: "Reject", actor: "Approver of Closure", ops: [{ op: "PR closed", check: GH("PR closed") }] }),

  // ===== Shared: agent run (Release and Closure) ==============================
  T("TR-AR-01", "AR-01", "AR-02", { trigger: "The agent's stream shows activity", actor: "Agent", ops: [{ op: "Status edited with stage and time", check: SLACK }] }),
  T("TR-AR-02", "AR-02", "AR-03", { trigger: "The agent asks a question", actor: "Agent", ops: [{ op: "Question card; status waiting; channel line names who must answer", check: SLACK }] }),
  T("TR-AR-03", "AR-03", "AR-02", { trigger: "An option button is pressed", actor: "Project member", ops: [{ op: "Answer logged; session continued", check: "phase session continues; decision log" }] }),
  T("TR-AR-04", "AR-03", "AR-02", { trigger: "A typed answer in the thread", actor: "Project member", ops: [{ op: "Answer passed to the session", check: "Agent continues" }], issues: ["T-BR-02"], defect: "Confirmed by reading the code: on projects started from a brief every typed thread message is dropped before routing." }),
  T("TR-AR-05", "AR-02", "AR-04", { kind: "failure", trigger: "10 minutes without stream activity", actor: "Phase watch", ops: [{ op: "Status: may have stopped, with Check now", check: SLACK }] }),
  T("TR-AR-06", "AR-04", "AR-02", { trigger: "Check now, or the watch finds activity", actor: "Project member / phase watch", ops: [{ op: "Status: running again since…", check: SLACK }] }),
  T("TR-AR-07", "AR-02", "AR-05", { kind: "failure", trigger: "The agent's turn fails", actor: "Agent", ops: [{ op: "Status: stopped with an error", check: SLACK }] }),
  T("TR-AR-08", "AR-05", "AR-02", { trigger: "Reply \"continue\" (as the status advises)", actor: "Project member", ops: [{ op: "Session continued", check: "Agent continues" }], issues: ["T-BR-02"], defect: "Confirmed by reading the code: dropped on projects started from a brief." }),
  T("TR-AR-09", "AR-02", "AR-06", { trigger: "The agent replies without a card", actor: "Agent", ops: [{ op: "Reply posted; status done", check: SLACK }] }),
  T("TR-AR-10", "AR-02", "AR-07", { trigger: "The agent's tool posts the card", actor: "Agent", ops: [{ op: "Card and next-step line", check: SLACK }] }),
  T("TR-AR-11", "AR-06", "AR-02", { trigger: "Reply with an instruction (as the next-step line advises)", actor: "Project member", ops: [{ op: "Session continued", check: "Agent continues" }], issues: ["T-BR-02"], defect: "Confirmed by reading the code: dropped on projects started from a brief." }),

  // ===== Shared: approval card (all three gates) ==============================
  T("TR-GT-01", "GT-01", "GT-02", { trigger: "Mandatory checks pass", actor: "Phase watch", ops: [{ op: "Card redrawn with Approve", check: SLACK }], status: "green", evidence: ["E-06"], instances: ["TR-DS-20", "TR-RL-04"] }),
  T("TR-GT-02", "GT-01", "GT-03", { kind: "failure", trigger: "A mandatory check fails", actor: "Phase watch", ops: [{ op: "Checks failed button", check: SLACK }] }),
  T("TR-GT-03", "GT-02", "GT-04", { trigger: "Request revision or Reject", actor: "Approver", ops: [{ op: "Reason field", check: SLACK }], status: "red", evidence: ["E-17"], checked: ["state0", "ui0", "evidence"], issues: ["T-BR-10"], instances: ["TR-DS-25"], note: "Failed live on the design card (TR-DS-25)." }),
  T("TR-GT-04", "GT-04", "GT-02", { trigger: "Cancel", actor: "Approver", ops: [{ op: "Buttons back", check: SLACK }] }),
  T("TR-GT-05", "GT-02", "GT-06", { trigger: "Approve", actor: "Approver", ops: [{ op: "Decision comment, merge", check: GH("PR merged") }] }),
  T("TR-GT-06", "GT-02", "GT-05", { trigger: "Approve, not the last of several required", actor: "Approver", ops: [{ op: "Approval comment only", check: GH("PR open") }] }),
  T("TR-GT-07", "GT-04", "GT-07", { trigger: "Enter a revision reason", actor: "Approver", ops: [{ op: "Decision recorded; revision delivered", check: GH("comments") }], issues: ["T-BR-03"] }),
  T("TR-GT-08", "GT-04", "GT-08", { trigger: "Enter a reject reason", actor: "Approver", ops: [{ op: "PR closed", check: GH("PR closed") }], issues: ["T-BR-03"] }),
  T("TR-GT-09", "GT-02", "GT-09", { trigger: "Click on a card whose PR head moved", actor: "Approver", ops: [{ op: "A new card replaces it; nothing decided", check: SLACK }], issues: ["T-UX-11"] }),

  // ===== Help and typed messages (self-loops on any state) ====================
  T("TR-HP-01", "PH-0", "PH-0", { trigger: "@karant.ai /help at the top level", actor: "Member", ops: [{ op: "Private answer: organization, role, workflows, how to start", check: SLACK }], tests: ["tests/help.test.mjs"] }),
  T("TR-HP-02", "SU-03", "SU-03", { trigger: "@karant.ai /help in a setup thread", actor: "Member", ops: [{ op: "Private answer naming the step and who may continue", check: SLACK }], issues: ["T-UX-02"] }),
  T("TR-HP-03", "DS-12", "DS-12", { trigger: "@karant.ai /help during the design step", actor: "Member", ops: [{ op: "Private answer: step 1 of 3 UI/UX design, designing / stopped / waiting for approval and who approves", check: SLACK }], status: "orange", evidence: ["E-08"], checked: ["ui1"], note: "Seen live before #378 added the designing and stopped states." }),
  T("TR-HP-04", "RL-01", "RL-01", { trigger: "@karant.ai /help during Release or Closure", actor: "Member", ops: [{ op: "Private answer for the step", check: SLACK }] }),
  T("TR-HP-05", "PH-5", "PH-5", { trigger: "@karant.ai /help after completion", actor: "Member", ops: [{ op: "\"Every step of this project is approved\"", check: SLACK }] }),
  T("TR-TM-01", "DS-12", "DS-12", { trigger: "A typed mention in a UI/UX project's thread", actor: "Member", ops: [{ op: "The message reaches karant.ai", check: DB("audit_events action slack.message-dropped or a routed answer") }, { op: "An answer that fits the step (not \"still to be decided\")", check: SLACK }], status: "red", evidence: ["E-18"], checked: ["state0", "ui0", "auth", "pre", "trigger", "ops", "evidence"], issues: ["T-BR-02"], note: "Tested live twice on 8 Dec: both messages reached karant.ai and were dropped on purpose.", defect: "Confirmed by reading the code: answered with \"How the UI/UX workflow goes on from a brief is still to be decided\"." }),

  // ===== Prohibited transitions (must be refused) =============================
  T("TR-X-01", "SU-03", "SU-03", { kind: "prohibited", trigger: "A member whose role lacks project.create presses a setup card", actor: "Member without project.create", ops: [{ op: "Refused privately; nothing changes", check: DB("project_setups unchanged") }], status: "orange", evidence: ["E-11"], checked: ["ui1", "persist"], note: "Refusal seen before #383 (then: starter-only); the current role check is untested live." }),
  T("TR-X-02", "SU-00", "SU-00", { kind: "prohibited", trigger: "Someone presses another person's menu card", actor: "Any other member", ops: [{ op: "\"Only @X can answer this card…\"", check: SLACK }] }),
  T("TR-X-03", "SU-11", "SU-11", { kind: "prohibited", trigger: "A second click on Create project", actor: "Anyone", ops: [{ op: "\"already being created\"; one repository", check: GH("one repository") }], tests: ["tests/project-setup-flow.test.mjs: step 5… (store level)"], status: "orange", checked: ["persist"], note: "Store-level test only." }),
  T("TR-X-04", "SU-07", "SU-07", { kind: "prohibited", trigger: "Done while nobody may approve UI/UX design", actor: "Member", ops: [{ op: "Refused: \"Nobody is allowed to approve UI/UX design, the first step\"", check: SLACK }], tests: ["tests/project-setup-flow.test.mjs"] }),
  T("TR-X-05", "SU-08", "SU-08", { kind: "prohibited", trigger: "Allow Closure for a non-PM", actor: "Member", ops: [{ op: "No tick offered (🔒 PM only); stored stages refused", check: DB("team JSON") }] }),
  T("TR-X-06", "DS-12", "DS-12", { kind: "prohibited", trigger: "Approve before the checks pass", actor: "Approver", ops: [{ op: "Only the explaining button; the server also refuses", check: GH("no decision comment") }], status: "orange", evidence: ["E-07"], checked: ["ui0", "ui1"], note: "The disabled button was seen live; a forced Approve is untested." }),
  T("TR-X-07", "DS-15", "DS-15", { kind: "prohibited", trigger: "Someone who is not an approver presses a decision", actor: "Member not named for UI/UX design", ops: [{ op: "Refused privately; nothing recorded", check: GH("no decision comment") }] }),
  T("TR-X-08", "DS-15", "DS-15", { kind: "prohibited", trigger: "The same decision clicked twice", actor: "Approver", ops: [{ op: "Replay: one decision, one notice", check: GH("one decision comment") }] }),
  T("TR-X-09", "DS-06", "DS-06", { kind: "prohibited", trigger: "A report or check-in with a wrong key, or naming another Figma file", actor: "Anyone", ops: [{ op: "404 / 400; nothing stored", check: DB("design_runs unchanged") }], tests: ["tests/design-runs.test.mjs"], status: "orange", checked: ["trigger", "persist"], note: "Automated tests only." }),
  T("TR-X-10", "DS-06", "DS-06", { kind: "prohibited", trigger: "The replaced designer checks in after a restart", actor: "Old designer", ops: [{ op: "409 \"a newer run replaced this one: stop now\"", check: DB("old run unchanged") }], tests: ["tests/design-runs.test.mjs"], status: "orange", checked: ["trigger"] }),
  T("TR-X-11", "DS-05", "DS-05", { kind: "prohibited", trigger: "Start the design again pressed twice", actor: "Member", ops: [{ op: "One new run; the second click is refused", check: DB("one new design_runs row") }], tests: ["tests/design-runs.test.mjs"], status: "orange", checked: ["persist"] }),
  T("TR-X-12", "DS-18", "DS-18", { kind: "prohibited", trigger: "A revision while a design run is drawing", actor: "Approver", ops: [{ op: "No second designer; the person is told", check: DB("one open design run") }], issues: ["T-BR-09"] }),
  T("TR-X-13", "DS-12", "DS-12", { kind: "prohibited", trigger: "Release starts before the design is approved", actor: "System", ops: [{ op: "No Release session; loader would stop with uiux-not-approved", check: "No release status message" }], tests: ["tests/brief-start.test.mjs: routeFor"] }),
  T("TR-X-14", "CL-03", "CL-03", { kind: "prohibited", trigger: "A non-PM approves Closure", actor: "SA, AE or Dev", ops: [{ op: "Refused privately", check: GH("no decision comment") }], tests: ["tests/job-roles.test.mjs"] }),
  T("TR-X-15", "RL-01", "RL-01", { kind: "prohibited", trigger: "The Release or Closure agent asks for tests, How to run or a production link", actor: "Agent", ops: [{ op: "Never asked on a UI/UX project", check: "Thread and PR contents" }], issues: ["T-UX-09"] }),
];
