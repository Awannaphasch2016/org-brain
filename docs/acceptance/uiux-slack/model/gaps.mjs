// Gaps found, the tasks that close them, the owner's decisions they wait on,
// and the journeys the report walks. Nothing here is fixed yet: the report
// is for review before any implementation (owner, 8 Dec 2026).
//
// confidence: "observed" (seen live) | "code" (confirmed by reading the code,
// not yet tested) | "inference" (likely, from reading the code; needs a test).
// priority: P0 blocks the workflow's release | P1 must fix before wider use |
// P2 should fix | P3 polish. effort: S (hours) | M (a day) | L (days).

export const CATEGORIES = Object.freeze({
  BR: "Defect: behaviour is wrong",
  ER: "Error handling and recovery",
  UX: "Slack wording and guidance",
  MF: "Missing path or feature",
  ST: "State integrity",
  MO: "Visibility and monitoring",
  DC: "Waits on an owner decision",
  VE: "Verification still to run",
});

const I = (id, priority, title, o) => ({ id, category: id.slice(2, 4), priority, title, depends: [], decision: null, states: [], transitions: [], files: [], confidence: "inference", effort: "S", ...o });

export const ISSUES = [
  // ===== Defects ===============================================================
  I("T-BR-01", "P0", "Create project pressed by someone other than the starter: no team or approvers applied, setup stuck", {
    confidence: "code", effort: "S", transitions: ["TR-SU-27", "TR-SU-22"], states: ["SU-11", "SU-13"],
    what: "Since #383 anyone whose role allows starting a project may press Create project. The creation then looks for the setup with started_by = the person who pressed it (platform-store claimSetup) and applies the team only when project.created_by is that person (project-registration record). For anyone else no setup is found: the project is created with no project members and no approvers for any step, and the setup stays at \"creating\".",
    impact: "Nobody can approve the UI/UX design (the card has no approver), and the setup row never closes. A regression from #383, in production now.",
    task: "Claim the setup by its thread (place + thread_ts, status creating) instead of by who started it; apply its team whoever pressed Create. Add a test where a second person creates the project.",
    files: ["lib/platform-store.mjs claimSetup", "lib/project-registration.mjs record", "lib/project-start.mjs"],
  }),
  I("T-BR-02", "P0", "Typed messages in a UI/UX project's thread are dropped", {
    confidence: "observed", effort: "M", decision: "D-01", transitions: ["TR-AR-04", "TR-AR-08", "TR-AR-11", "TR-TM-01", "TR-CL-02"], states: ["AR-03", "AR-04", "AR-05", "AR-06", "CL-02", "RL-02"],
    what: "In the thread of any project started from a brief, every typed mention is answered \"How the UI/UX workflow goes on from a brief is still to be decided, so nothing starts from a message here yet\" (agents/specification/agent/channels/slack.ts, around line 1527). The Release and Closure messages tell people to \"reply continue\", answer a question, or \"give the agent an instruction\": all of those are dropped.",
    impact: "Release and Closure cannot be steered, resumed after an error, or answered by text. A stalled or failed agent run has no working recovery except the Check now button.",
    task: "Route a typed mention in a UI/UX project's thread to the step that is running (Release or Closure session), and during the design step answer with the design's state (as /help does). Decide first what typed messages may do (D-01).",
    files: ["agents/specification/agent/channels/slack.ts (brief-project branch)", "lib/orchestrator.mjs"],
  }),
  I("T-BR-03", "P0", "A typed Reject or Request revision reason is ignored, silently, on projects with their own repository", {
    confidence: "code", effort: "S", transitions: ["TR-DS-27", "TR-DS-29", "TR-RL-05", "TR-CL-05", "TR-GT-07", "TR-GT-08"], states: ["DS-16", "GT-04"],
    what: "After Request revision or Reject the card shows a text field. When Enter is pressed, Slack sends the typed text as the action's value; the card's target (project, repository) is only in the block id. lib/slack-gate.ts (line 281) reads the repository from action.value, finds none, and uses the platform repository; handleGateClick then refuses \"button repo does not match\", and that reason is in the list of reasons not shown to the person (line 307). The person sees nothing happen.",
    impact: "No revision and no rejection can be made on a UI/UX project (each has its own repository). Grokbot's scenario S9 will hit it.",
    task: "Read the card's target from the block id when the action is a typed reason (as handleGateClick does), and tell the person when a decision is not recorded. Add a test with a project repository.",
    files: ["lib/slack-gate.ts buttonTarget / clientFor", "lib/slack-gate.mjs handleGateClick"],
  }),
  I("T-BR-04", "P2", "The brief is read again at Create project, not frozen when Use this text was pressed", {
    decision: "D-09", transitions: ["TR-SU-12", "TR-SU-22"], states: ["SU-05", "SU-13"],
    what: "Messages sent in the thread after Use this text (by anyone allowed to continue the setup since #383) are part of the brief that Create project saves. The card said a different text was used.",
    task: "Store the brief's text (or its hash and the last message ts) at Use this text and save exactly that at Create.",
    files: ["lib/project-start.mjs", "lib/onboarding.mjs setupRequestFrom"],
  }),
  I("T-BR-05", "P2", "Two people editing the team at once overwrite each other", {
    transitions: ["TR-SU-15", "TR-SU-16"], states: ["SU-07", "SU-08"],
    what: "The team is one JSON value written whole on each Save; since #383 several people may edit it. The later Save drops the earlier change without saying so.",
    task: "Write one member at a time (a row per member, or a JSON update of one key) and redraw the team card from what is stored.",
    files: ["lib/project-team.mjs setSetupMember", "lib/platform-store.mjs updateSetup"],
  }),
  I("T-BR-06", "P1", "The Release and Closure skills are written for ISO projects", {
    effort: "M", transitions: ["TR-CL-02", "TR-RL-01", "TR-CL-01"], states: ["CL-02", "RL-02"],
    what: "prepare-delivery and write-closure-report describe ISO documents (TOR, SRS, test results, deployment). The UI/UX tools were added in #370 but the agents' instructions still lead with ISO wording; a closure report may be refused for missing ISO sections or the agent may ask for things a UI/UX project does not have.",
    task: "Give each agent a UI/UX branch in its instructions and skills: what to read (the approved design, provenance), what to write, what never to ask (tests, How to run, production link).",
    files: ["agents/release/agent/skills/prepare-delivery", "agents/closure/agent/skills/write-closure-report", "agents/*/agent/instructions.md"],
  }),
  I("T-BR-08", "P1", "Two design runs can be live at the same time", {
    transitions: ["TR-DS-14", "TR-DS-28"], states: ["DS-06", "DS-18"],
    what: "Start the design again replaces only the newest run, and a revision is started while an older run of the same project may still be drawing (for example one marked disconnected that is still working). Both edit the same Figma file.",
    task: "Allow one open run per project: refuse or queue a start while another run is open, and stop the replaced run's designer before starting.",
    files: ["lib/design-runs.mjs startDesignRun, restartDesignRun, reviseDesignRun"],
  }),
  I("T-BR-09", "P1", "A revision asked for while the designer is drawing loses the reviewer's note", {
    confidence: "code", transitions: ["TR-X-12", "TR-DS-27"], states: ["DS-18"],
    what: "reviseDesignRun returns \"running\" when a run is open, without keeping the note or telling the person. The card is already closed as \"Revision requested\".",
    task: "Keep the note and start the revision when the open run ends, or refuse the revision on the card before it is closed.",
    files: ["lib/design-runs.mjs reviseDesignRun", "agents/specification/agent/channels/design.ts"],
  }),

  I("T-BR-10", "P0", "Request revision on the design card did nothing when tested live", {
    confidence: "observed", effort: "S", transitions: ["TR-DS-25", "TR-GT-03"], states: ["DS-15", "DS-16"],
    what: "Pressed twice on the clinic-booking-uiux card (#385): no note box, no message, card unchanged, and the app's logs show no Slack request at that time. Either the press never reached Slack's interactivity (a test-harness problem) or Slack did not deliver it to the app. Not known which.",
    impact: "If it is the app, no design can be revised or rejected; together with T-BR-03 the revision path is blocked twice over.",
    task: "First have the owner press Request revision once (T-VE-13). If the note box appears, the button works and the tester's clicks are the problem. If not, check the Slack app's interactivity URL and the request logs for that minute.",
    files: ["lib/slack-gate.ts", "Slack app settings: Interactivity request URL"],
  }),

  I("T-BR-11", "P1", "Thread history is read from the start: in a thread over 50 messages, the newest cards are not seen", {
    confidence: "code", transitions: ["TR-TM-01", "TR-AR-11"], states: ["CL-03", "RL-03"],
    what: "eve's thread refresh asks Slack for 50 replies with no cursor, which returns the oldest 50. The gate lock, the next-step line, help and the thread's project all read that list, so a card posted after the 50th message is invisible. Logged live 9 Dec 07:06 UTC: 51 messages read, no card found, while the Closure card waited.",
    task: "Read the newest messages of a long thread (page conversations.replies to the end) wherever a check looks for the open card.",
    files: ["lib/gate-lock.mjs", "lib/next-step.mjs", "agents/specification/agent/channels/slack.ts"],
  }),
  I("T-BR-12", "P0", "A decision card is not recognised in thread history, so a waiting card never holds messages", {
    confidence: "code", transitions: ["TR-TM-01", "TR-AR-11"], states: ["DS-15", "RL-03", "CL-03"],
    what: "A card is found by its text ending in 'ready for your decision (pull request #N)'. eve replaces a message's text with text built from its blocks when those are much longer, which is every card, so the ending is gone. Typed messages then reach the agent while a card waits, and the next-step line says nothing is waiting. Seen live on the Release card (8 Dec 18:59) and the Closure card (9 Dec 07:06).",
    task: "Recognise a card from the raw Slack message (raw.text, or the card's block ids) instead of eve's rewritten text.",
    files: ["lib/gate-lock.mjs latestGateCard", "lib/thread-target.mjs"],
  }),

  // ===== Error handling and recovery ==========================================
  I("T-ER-01", "P2", "A revision entered on the card says karant.ai \"tries again in a few minutes\", with no retry behind it", {
    transitions: ["TR-DS-27"], states: ["DS-18"],
    what: "When the revision cannot be delivered, the message promises another try; nothing schedules one for design revisions.",
    task: "Either retry from the phase watch or say plainly that it was not delivered and what to do.",
    files: ["lib/gate-chain.mjs / revision delivery"],
  }),
  I("T-ER-02", "P1", "A designer start that Claude Code refuses offers a button that fails the same way", {
    confidence: "observed", transitions: ["TR-DS-03", "TR-DS-14"], states: ["DS-02"],
    what: "After a 401/403 the notice offers Start the design again. Until an admin fixes the Karant designer token, every press fails again, and the notice does not say who must fix what.",
    task: "Name the cause and the person who fixes it (an admin: the designer token in Vercel), and keep the button but say it works only after that.",
    files: ["lib/design-runs.mjs stoppedRunNotice, startDesignRun"],
  }),
  I("T-ER-03", "P2", "A creation that failed cannot be cancelled; an over-size brief is refused only at Create", {
    transitions: ["TR-SU-23", "TR-SU-24"], states: ["SU-12", "SU-06"],
    what: "The failed card has only Try again. A brief over 1 MB is accepted at Use this text and refused when the repository is written.",
    task: "Add Cancel setup to the failed card; check the brief's size at Use this text.",
    files: ["lib/project-setup-slack.mjs createFailedCard", "lib/project-start.mjs"],
  }),
  I("T-ER-04", "P1", "A design the designer finished but karant.ai could not hand over has no recovery", {
    transitions: ["TR-DS-19"], states: ["DS-11"],
    what: "The thread is told to \"tell the platform team\". There is no button, no retry, and the report stays stored with no pull request.",
    task: "Retry the hand-over from the phase watch (the report is stored), and offer Try again on the message.",
    files: ["agents/specification/agent/channels/design.ts", "lib/design-runs.mjs handOverDesign"],
  }),
  I("T-ER-05", "P1", "When the recording pull request's check does not pass, the chain stops with no way on", {
    transitions: ["TR-DS-32", "TR-DS-33"], states: ["DS-20"],
    what: "After Approve, the baseline is recorded through a second pull request. If its check does not pass within 5 minutes the thread says \"recording PR #N not merged\" and Release never starts; nothing retries.",
    task: "Let the phase watch finish the recording when the check passes later, and say in plain words what happened and who acts.",
    files: ["lib/gate-chain.mjs", "lib/phase-watch.mjs"],
  }),
  I("T-ER-06", "P1", "Completion is not said or recorded", {
    decision: "D-12", transitions: ["TR-CL-09", "TR-L0-05"], states: ["PH-5", "CL-05"],
    what: "After Closure is approved the thread shows \"Approved: Closure… Recording it as the new baseline.\" and nothing else. No message says the UI/UX workflow is complete, the channel line does not change, and nothing marks the project complete.",
    task: "Post a completion message with links (Figma, repository, closure report), update the channel line, and record completion (D-12).",
    files: ["lib/gate-chain.mjs", "lib/project-line.mjs"],
  }),

  // ===== Slack wording and guidance ===========================================
  I("T-UX-01", "P2", "UI/UX cards and notices say \"the agent\" where the designer is meant", {
    confidence: "code", transitions: ["TR-DS-27", "TR-DS-25"], states: ["DS-16", "DS-18"],
    what: "\"What should the agent change?\", \"A new card follows when the agent has revised it\", \"Revision requested: UI/UX design… The agent is revising it.\"",
    task: "Use \"the designer\" on UI/UX design cards.",
    files: ["lib/slack-gate.mjs reasonEntryBlocks, closedCard, decisionNotice"],
  }),
  I("T-UX-02", "P2", "Setup help says only the starter can answer the cards (contradicts #383)", {
    confidence: "code", transitions: ["TR-HP-02"], states: ["SU-03", "SU-07"],
    what: "/help in a setup thread says \"Only @X can answer its cards. Your messages here are not used until the project exists.\" Since #383 anyone whose role allows starting a project can continue; tests enforce the old text.",
    task: "Say who may continue (role-based) and update the tests.",
    files: ["lib/help.mjs setupHelp", "tests/help.test.mjs"],
  }),
  I("T-UX-03", "P3", "A request that comes with a file is proposed as ISO", {
    transitions: ["TR-SU-01", "TR-SU-08"], states: ["SU-03"],
    what: "The workflow suggestion treats an attached file as terms of reference, even when the words ask for UI/UX.",
    task: "Let the request's words win over the attachment when they name a workflow.",
    files: ["lib/onboarding.mjs proposeDefinition"],
  }),
  I("T-UX-05", "P2", "The Create card promises the design starts even when the designer is not configured", {
    transitions: ["TR-SU-17", "TR-SU-21"], states: ["SU-09"],
    what: "\"The first step, UI/UX design, starts at once\" is shown whether or not the Karant designer task is set up.",
    task: "Say what happens when the designer is not configured, or refuse Create until it is.",
    files: ["lib/project-setup-slack.mjs createCard", "lib/project-start.mjs"],
  }),
  I("T-UX-06", "P3", "The workflow card (step 2) has no Cancel setup", {
    confidence: "code", transitions: ["TR-SU-25"], states: ["SU-03"],
    what: "Every other open setup card offers Cancel setup; step 2 does not. Two setups have been left open at that step since 7 Dec (E-15).",
    task: "Add Cancel setup to the workflow card.",
    files: ["lib/onboarding-slack.mjs choiceCard"],
  }),
  I("T-UX-07", "P3", "\"Waiting for an organization admin\" tells no admin", {
    transitions: ["TR-SU-05"], states: ["SU-02"],
    what: "When a connection fails, the card waits for an admin, but no admin is named or mentioned.",
    task: "Name the organization's admins on the card.",
    files: ["lib/project-setup-slack.mjs connectionsStepCard"],
  }),
  I("T-UX-09", "P1", "Release and Closure may ask a UI/UX project for tests, How to run, or a production link", {
    effort: "M", depends: ["T-BR-06"], transitions: ["TR-RL-01", "TR-CL-01", "TR-X-15"], states: ["RL-01", "CL-01"],
    what: "The agents' general instructions and the skills they load are ISO-first (T-BR-06). Untested on a UI/UX project.",
    task: "Covered by T-BR-06; verify with T-VE-06 and T-VE-07.",
    files: ["agents/release", "agents/closure"],
  }),
  I("T-UX-10", "P2", "\"A design that still arrives is used\" is not true after a restart", {
    confidence: "code", transitions: ["TR-DS-17", "TR-DS-14"], states: ["DS-08", "DS-09"],
    what: "The stopped notice says a late design is used. Once someone presses Start the design again, the replaced run's report is refused (409).",
    task: "Say that a late design is used only until the design is started again.",
    files: ["lib/design-runs.mjs stoppedRunNotice"],
  }),
  I("T-UX-11", "P2", "A card rebuilt by the gate loses the Open in Figma link; a lost design card is not posted again", {
    confidence: "code", transitions: ["TR-GT-09"], states: ["GT-09"],
    what: "When the pull request's head moves, the gate rebuilds the card from the button alone (lib/slack-gate.mjs, around line 739): the Open in Figma link and the design facts are gone. Likely also: the missing-card repair (lib/card-delivery.mjs missingCard) does not cover design cards, so a design card that failed to post is not posted again.",
    task: "Keep the Figma link on rebuilt UI/UX cards; include the design step in the missing-card repair.",
    files: ["lib/slack-gate.mjs (stale card)", "lib/phase-watch.mjs missingCard"],
  }),

  // ===== Missing paths ==========================================================
  I("T-MF-01", "P2", "The organization's knowledge base is not used as the design's style source", {
    decision: "D-03", effort: "M", transitions: ["TR-DS-04"], states: ["DS-06"],
    what: "Plan #347 decision 4: the designer follows the organization's style from its knowledge base. The designer's inputs carry the brief only.",
    task: "Add the knowledge base's style pages to the design run's inputs once D-03 is confirmed.",
    files: ["lib/design-runs.mjs runInputs"],
  }),
  I("T-MF-02", "P1", "No way back to the design step when the design changed after approval", {
    decision: "D-05", effort: "M", transitions: ["TR-RL-02", "TR-RL-03"], states: ["RL-02"],
    what: "Release refuses when Figma pages or the design document changed since approval. Nothing then lets anyone re-open the design step: typed messages are dropped (T-BR-02) and no button exists.",
    task: "Offer \"Send the design back for approval\" on the Release refusal, which opens a new design card from the current Figma state (D-05).",
    files: ["lib/uiux-release.mjs", "lib/orchestrator.mjs"],
  }),
  I("T-MF-03", "P1", "No way on after Reject", {
    decision: "D-05", effort: "M", transitions: ["TR-DS-29", "TR-RL-11", "TR-L0-07", "TR-L0-08"], states: ["DS-21", "RL-06", "PH-R"],
    what: "A rejected step closes its pull request and the project waits forever: nothing starts the step again, and typed messages are dropped.",
    task: "Decide what Reject means for a UI/UX project (D-05): end the project, or let a person start the step again. Then build that one path.",
    files: ["lib/gate-chain.mjs", "lib/design-runs.mjs"],
  }),
  I("T-MF-04", "P2", "The Figma file is made in the owner's account, not in the organization's Figma", {
    decision: "D-04", effort: "M", transitions: ["TR-DS-02"], states: ["DS-06"],
    what: "Plan #347 decision 5: the file lives in the organization's Figma, connected in Organization settings. Today the Karant designer task uses the Figma connector of the account that owns the task.",
    task: "Per D-04.",
    files: ["lib/design-runs.mjs", "lib/org-settings-slack.mjs"],
  }),

  // ===== State integrity =======================================================
  I("T-ST-01", "P2", "\"Started by\" changes to whoever acted last", {
    transitions: ["TR-SU-12", "TR-SU-15", "TR-SU-21"], states: ["SU-07", "SU-13"],
    what: "Since #383 several people may act on a setup; some handlers write the acting person as the starter, so the channel line and the created record may name the wrong person.",
    task: "Keep started_by fixed at the first person; record the last actor separately if needed.",
    files: ["lib/project-team.mjs", "agents/specification/agent/channels/slack.ts setup handlers"],
  }),
  I("T-ST-02", "P2", "Claiming a setup is not tied to its thread", {
    depends: ["T-BR-01"], transitions: ["TR-SU-22"], states: ["SU-11"],
    what: "claimSetup picks the setup by who started it; with two setups by the same person in the creating state, the wrong one could be claimed.",
    task: "Fixed together with T-BR-01 (claim by thread).",
    files: ["lib/platform-store.mjs claimSetup"],
  }),
  I("T-ST-03", "P2", "An old card can move a setup back a step", {
    transitions: ["TR-SU-08", "TR-SU-12", "TR-SU-17"], states: ["SU-03", "SU-05", "SU-07"],
    what: "Handlers set the step without checking the step the setup is at, so a click on a stale or duplicate card (for example after a double post) moves the setup backwards.",
    task: "Move steps only from the expected step (as Create project already does).",
    files: ["agents/specification/agent/channels/slack.ts setup handlers", "lib/platform-store.mjs moveSetup"],
  }),
  I("T-ST-04", "P3", "Setups left open never expire", {
    confidence: "observed", decision: "D-08", transitions: ["TR-SU-01"], states: ["SU-03"],
    what: "Two setups have been open at step 2 since 7 Dec (E-15). A setup that could not be started can leave a row behind.",
    task: "Expire open setups after the period D-08 sets, saying so in their thread.",
    files: ["lib/phase-watch.mjs", "lib/platform-store.mjs"],
  }),
  I("T-ST-05", "P3", "The older UI/UX Start branch is still reachable", { transitions: [], states: ["SU-00"],
    what: "A pre-#369 path that starts the UI/UX step directly from a button is still wired.",
    task: "Remove it, or route it to the setup flow.",
    files: ["agents/specification/agent/channels/slack.ts"],
  }),
  I("T-ST-07", "P2", "The design's provenance record is not part of the recorded baseline", {
    transitions: ["TR-DS-32", "TR-RL-01"], states: ["DS-19"],
    what: "The baseline records the hash of docs/uiux-design.md only. Release compares Figma with docs/figma/provenance.json, which could be edited after approval without being noticed.",
    task: "Include provenance.json in the uiux baseline.",
    files: ["lib/gate-chain.mjs (baseline)", "lib/uiux-release.mjs"],
  }),

  // ===== Visibility ============================================================
  I("T-MO-01", "P3", "The project's channel line does not follow the design step", {
    transitions: ["TR-DS-01", "TR-DS-18"], states: ["DS-06", "DS-12"],
    what: "While the designer works and when the card is posted, the channel line still says the project was created.",
    task: "Update the channel line on design start, stop and card.",
    files: ["lib/project-line.mjs", "lib/design-runs.mjs"],
  }),
  I("T-MO-02", "P1", "A gate-chain step that failed is shown as done", {
    transitions: ["TR-DS-32"], states: ["DS-19"],
    what: "If starting the next agent fails after the recording, the status reads as finished; nobody is told Release did not start.",
    task: "Report a failed hop in the thread and retry it from the phase watch.",
    files: ["lib/gate-chain.mjs"],
  }),

  // ===== Waits on a decision ==================================================
  I("T-DC-03", "P2", "Automatic send-back after a failed check is not suited to design cards", {
    decision: "D-10", transitions: ["TR-DS-24"], states: ["DS-14"],
    what: "When a mandatory check fails, the card is sent back automatically (twice). For a design the only check is the repository layout, which the designer cannot fix.",
    task: "Per D-10: turn automatic send-back off for UI/UX design cards, or make it a platform alert.",
    files: ["lib/readiness-watch.mjs"],
  }),

  // ===== Verification still to run ============================================
  I("T-VE-01", "P0", "Run the setup end to end again on the current build", { category: "VE", effort: "S", transitions: ["TR-SU-01", "TR-SU-04", "TR-SU-08", "TR-SU-12", "TR-SU-15", "TR-SU-17", "TR-SU-21", "TR-SU-22"], what: "Setup was observed on 026d81c; #383 changed every setup handler since.", task: "Grokbot walkthrough: a new UI/UX project by the starter alone; check the database and GitHub after each step." }),
  I("T-VE-02", "P0", "Verify Create project by a second person (after T-BR-01)", { depends: ["T-BR-01"], transitions: ["TR-SU-27"], what: "The #383 path.", task: "Grokbot continues a setup Anak started and presses Create; check approvers in the database." }),
  I("T-VE-03", "P0", "Request revision on the design card (after T-BR-03)", { depends: ["T-BR-03", "T-BR-10"], transitions: ["TR-DS-25", "TR-DS-27", "TR-DS-28", "TR-DS-34"], what: "Grokbot's S9.", task: "Revise; check the decision comment, the revision run, the second commit on the same PR, the new card." }),
  I("T-VE-04", "P0", "Approve the design and follow the chain to Release", { depends: ["T-VE-03"], transitions: ["TR-DS-31", "TR-DS-32", "TR-L0-03"], what: "Never run.", task: "Approve; check merge, baseline hash, recording PR, Release session start." }),
  I("T-VE-05", "P0", "Release on a UI/UX project (after T-BR-06)", { depends: ["T-VE-04", "T-BR-06"], transitions: ["TR-RL-01", "TR-RL-04", "TR-RL-08", "TR-RL-09", "TR-X-15"], what: "Never run.", task: "Check release files, Figma comparison, no tests asked; approve." }),
  I("T-VE-06", "P0", "Closure on a UI/UX project, and completion (after T-ER-06)", { depends: ["T-VE-05", "T-ER-06"], transitions: ["TR-CL-01", "TR-CL-08", "TR-CL-09", "TR-L0-05"], what: "Never run.", task: "Check the closure report, PM-only approval, completion message and record." }),
  I("T-VE-07", "P1", "Reject at each gate", { depends: ["T-BR-03", "T-MF-03"], transitions: ["TR-DS-29", "TR-RL-11", "TR-CL-11"], what: "Never run.", task: "Reject on a throw-away project; check PR closed and the way on (D-05)." }),
  I("T-VE-08", "P1", "Designer liveness live: quiet, disconnected, over time, late report", { transitions: ["TR-DS-09", "TR-DS-10", "TR-DS-11", "TR-DS-12", "TR-DS-13", "TR-DS-17"], what: "Tests only.", task: "Stop the designer session mid-run; watch the status message at 5, 15 and 60 minutes." }),
  I("T-VE-09", "P1", "Refusals live: non-member, no project.create, non-approver, double click, Approve before checks", { transitions: ["TR-X-01", "TR-X-02", "TR-X-03", "TR-X-06", "TR-X-07", "TR-X-08", "TR-X-14"], what: "Some seen on older builds only.", task: "Grokbot as a member without the role and as a non-approver." }),
  I("T-VE-10", "P1", "Failure paths live: connections, creation, start refused, checks failed", { transitions: ["TR-SU-05", "TR-SU-23", "TR-DS-03", "TR-DS-23"], what: "Hard to force in production.", task: "Use a staging organization or a test GitHub App with a missing permission." }),
  I("T-VE-11", "P1", "Agent-run states on Release and Closure (after T-BR-02)", { depends: ["T-BR-02"], transitions: ["TR-AR-01", "TR-AR-02", "TR-AR-03", "TR-AR-04", "TR-AR-05", "TR-AR-06", "TR-AR-07", "TR-AR-08", "TR-AR-11"], what: "Never run on a UI/UX project.", task: "Observe the status message; answer a question by text; reply continue after a failure." }),
  I("T-VE-13", "P0", "Owner: press Request revision once on the clinic-booking-uiux card, then Cancel", { transitions: ["TR-DS-25", "TR-DS-26"], what: "Tells apart a tester problem from an app problem (T-BR-10).", task: "If a note box appears, press Cancel without typing (a typed note is dropped today: T-BR-03). Say whether the box appeared." }),
  I("T-VE-12", "P2", "Help in each state, live", { transitions: ["TR-HP-01", "TR-HP-02", "TR-HP-03", "TR-HP-04", "TR-HP-05"], what: "Seen only during the design, before #378.", task: "/help in a setup, during design, on the card, in Release, after completion." }),
].map((issue) => (issue.id.startsWith("T-VE") ? { ...issue, category: "VE", confidence: "verification" } : issue));

export const DECISIONS = [
  { id: "D-01", title: "What may a typed message do in a UI/UX project's thread?", options: [["A", "Reach the step that is running (Release, Closure) as instructions and answers; during the design, get the design's state", "Matches what the status messages already promise"], ["B", "Nothing, except /help; buttons only", "Simplest, but every \"reply continue\" message must change"]], recommend: "A", why: "The Release and Closure messages already tell people to reply; B means rewriting them and losing text answers.", blocks: ["T-BR-02"] },
  { id: "D-02", title: "May a Dev approve the UI/UX design?", options: [["A", "Yes (plan #347 table and the code)", "No change"], ["B", "No (the mock-ups artifact)", "Change the role table and the setup ticks"]], recommend: "A", why: "Two sources agree; only the mock-ups differ.", blocks: [] },
  { id: "D-03", title: "Is the organization's knowledge base the design's style source (plan decision 4)?", options: [["A", "Yes: the designer reads style pages from it", "Needs those pages and a change to the inputs"], ["B", "Not now: the brief only", "Designs may not follow house style"]], recommend: "A", why: "It was decided in #347; it is the only gap against that plan in the design step.", blocks: ["T-MF-01"] },
  { id: "D-04", title: "Where does the Figma file live (plan decision 5)?", options: [["A", "The organization's Figma, connected in Organization settings", "Needs a Figma connection per organization"], ["B", "The designer task's account (today)", "Files sit in one person's account"]], recommend: "A", why: "OrgBrain's data should stay in the organization's own accounts.", blocks: ["T-MF-04"] },
  { id: "D-05", title: "What happens after Reject, or when the design changed after approval?", options: [["A", "A person can send the design back for approval (a new card from the current Figma state)", "One new path, reuses the design card"], ["B", "Reject ends the project", "Simple; a new project for every rework"]], recommend: "A", why: "Rework is normal in design; B loses the history.", blocks: ["T-MF-02", "T-MF-03"] },
  { id: "D-06", title: "What does Request revision mean on the UI/UX Release card?", options: [["A", "The Release agent rewrites its notes (today)", "Cannot change the design"], ["B", "It sends the design back to the designer", "Overlaps D-05"]], recommend: "A", why: "Design changes belong to the design step (D-05).", blocks: [] },
  { id: "D-07", title: "Closure is PM-only: who approves when nobody on the project is a PM?", options: [["A", "Setup refuses Done until a PM may approve Closure", "Caught early"], ["B", "An organization admin may approve", "Needs a role exception"]], recommend: "A", why: "It is caught at setup, where it is easy to fix.", blocks: [] },
  { id: "D-08", title: "When does an abandoned setup expire?", options: [["A", "After 7 days, with a message in its thread", "Tidy; people can start again"], ["B", "Never (today)", "Open rows pile up"]], recommend: "A", why: "Two setups are already abandoned (E-15).", blocks: ["T-ST-04"] },
  { id: "D-09", title: "Is the brief frozen at Use this text?", options: [["A", "Yes: what the card showed is what is saved", "Matches the card"], ["B", "No: read again at Create (today)", "Later messages slip in"]], recommend: "A", why: "The saved brief should be the one the person confirmed.", blocks: ["T-BR-04"] },
  { id: "D-10", title: "Automatic send-back on a failed check, for design cards", options: [["A", "Off for UI/UX design; tell the platform team instead", "The designer cannot fix a layout failure"], ["B", "Keep it (today)", "Sends the designer work it cannot do"]], recommend: "A", why: "The only design check is the repository layout, which is karant.ai's own output.", blocks: ["T-DC-03"] },
  { id: "D-11", title: "Approval rule per step: one approver or all named approvers?", options: [["A", "Any one named approver (today's setup default)", "Fast"], ["B", "All named approvers", "Slower; needs the partial-approval card (DS-17)"]], recommend: "A", why: "Keeps today's behaviour; B can be a per-project option later.", blocks: [] },
  { id: "D-12", title: "How is a completed UI/UX project shown and recorded?", options: [["A", "A completion message with the Figma, repository and closure links; the channel line says complete; project status complete", "Clear end"], ["B", "The Closure approval notice only (today)", "Nobody is told it is over"]], recommend: "A", why: "People should know the project ended and where its results are.", blocks: ["T-ER-06"] },
];

// What the ideal design shows where it differs from what is built.
export const EXPECTED = {
  "PH-5": "\"✅ UI/UX workflow complete for clinic-booking-uiux: design approved (Figma link), release and closure approved.\" The channel line says every step is approved. (D-12)",
  "SU-03": "As built, plus Cancel setup.",
  "SU-12": "As built, plus Cancel setup.",
  "SU-02": "As built, naming the organization's admins.",
  "DS-02": "As built, naming who fixes the cause (an admin) and that the button works only after that.",
  "DS-11": "As built, plus a Try again button; karant.ai also retries by itself.",
  "DS-16": "As built, with \"What should the designer change?\"; pressing Enter records the decision.",
  "DS-18": "\"Revision requested by @X…\" and the designer's status message; wording names the designer, not the agent.",
  "DS-20": "A plain message saying the approval is recorded, the recording waits for its check, and karant.ai finishes it by itself.",
  "DS-21": "As built, plus how to go on (D-05).",
  "RL-02": "The refusal names the changed pages and offers Send the design back for approval (D-05).",
  "AR-03": "A typed answer reaches the agent.",
  "AR-04": "Check now works, and so does a typed \"continue\".",
  "AR-05": "A typed \"continue\" resumes the run.",
  "AR-06": "A typed instruction reaches the agent.",
  "GT-09": "As built, keeping the Open in Figma link.",
};

// The journeys the report walks. J-01 is the ideal journey.
export const JOURNEYS = [
  {
    id: "J-01", name: "Ideal journey: from a request to a completed UI/UX project", critical: true,
    steps: [
      ["TR-SU-01", "Anak (PM) writes in the channel: \"@karant.ai New UI/UX project. Brief: …\". karant.ai posts the project's message and opens the setup in its thread."],
      ["TR-SU-04", "The connections (Slack, GitHub, knowledge base) are checked and pass; step 1 is recorded."],
      ["TR-SU-08", "The workflow card suggests UI/UX; Anak presses Continue with UI/UX. The brief card shows the request's text."],
      ["TR-SU-12", "Anak presses Use this text. The team card follows."],
      ["TR-SU-13", "Anak chooses a person (Krit, Dev) and ticks UI/UX design."],
      ["TR-SU-15", "Save. The team card shows who approves each of the three steps; all are covered."],
      ["TR-SU-17", "Done. The Create card shows the name clinic-booking-uiux and what Create does."],
      ["TR-SU-21", "Create project. The setup moves to creating."],
      ["TR-SU-22", "The repository is made with the brief unchanged; the team and approvers are applied; Setup is complete."],
      ["TR-DS-01", "The design starts: a status message is posted and stored."],
      ["TR-DS-02", "Claude Code accepts the Karant designer task."],
      ["TR-DS-04", "The designer reads the brief and checks in; the status says it is working."],
      ["TR-DS-08", "Check-ins and Figma edits keep the status current."],
      ["TR-DS-15", "The designer reports; karant.ai reads the Figma file itself and stores the result."],
      ["TR-DS-18", "The design goes into the project's repository as a pull request; the approval card is posted with Open in Figma."],
      ["TR-DS-20", "The mandatory check passes; Approve appears."],
      ["TR-DS-31", "Anak approves; the pull request is merged."],
      ["TR-DS-32", "The design is recorded as the baseline; Release starts."],
      ["TR-RL-01", "The Release agent checks Figma has not changed, writes the release notes and posts its card."],
      ["TR-RL-04", "The release check passes."],
      ["TR-RL-08", "Anak approves the Release."],
      ["TR-RL-09", "The release is recorded; Closure starts."],
      ["TR-CL-01", "The Closure agent writes the closure report and posts its card."],
      ["TR-CL-08", "Anak (PM) approves Closure."],
      ["TR-CL-09", "Closure is recorded; the workflow is complete and the thread and channel say so."],
    ],
  },
  { id: "J-02", name: "Design revision loop", critical: true, steps: [["TR-DS-25", "The approver presses Request revision; the reason field appears."], ["TR-DS-27", "The approver types the note and presses Enter; the decision is recorded."], ["TR-DS-28", "A revision run starts on the same Figma file."], ["TR-DS-04", "The designer reads the inputs, with the note."], ["TR-DS-15", "The designer reports the revised design."], ["TR-DS-34", "A new commit on the same pull request; a new card."], ["TR-DS-20", "Checks pass."], ["TR-DS-31", "Approve."]] },
  { id: "J-03", name: "The designer does not start, and recovers", critical: false, steps: [["TR-DS-05", "Nothing read in 5 minutes: karant.ai asks the designer once more."], ["TR-DS-07", "Nothing read again: the status says it never started, twice."], ["TR-DS-14", "After an admin fixes the task, a person presses Start the design again."], ["TR-DS-04", "The new run reads its inputs."]] },
  { id: "J-04", name: "The designer stops responding, and recovers", critical: false, steps: [["TR-DS-09", "Quiet after 5 minutes."], ["TR-DS-11", "Disconnected after 15 minutes; Start the design again offered."], ["TR-DS-12", "A late check-in revives the run, or"], ["TR-DS-14", "a person starts it again."]] },
  { id: "J-05", name: "Reject", critical: false, steps: [["TR-DS-25", "Reject pressed; reason field."], ["TR-DS-29", "Reason entered; pull request closed; the project waits (no way on today)."]] },
  { id: "J-06", name: "Cancel during setup", critical: false, steps: [["TR-SU-25", "Cancel setup on any card that offers it; nothing is created."]] },
  { id: "J-07", name: "An agent run fails in Release, and is resumed", critical: false, steps: [["TR-AR-07", "The Release run fails; the status says to reply continue."], ["TR-AR-08", "A person replies continue; the run resumes (dropped today: T-BR-02)."]] },
];

// Progress since the report was written (owner, 9 Dec: keep the report on its
// branch and bring it up to date). state: "verified" (fixed and seen working
// live) | "fixed" (merged; not yet seen live) | open when absent. The
// transition matrix is not re-scored here: it stays as of 8 Dec.
export const PROGRESS_AS_OF = "9 Dec 2026, 15:00 UTC";
const P = (state, fix, evidence) => ({ state, fix, evidence });
export const PROGRESS = Object.freeze({
  "T-BR-01": P("verified", "#390", "#373 retest, 9 Dec 12:50 UTC: Create pressed by a second person; the setup's own approvers were applied (database checked)."),
  "T-ST-02": P("verified", "#390", "The setup is claimed by its thread; same retest as T-BR-01."),
  "T-BR-02": P("verified", "#391", "A typed message in a UI/UX project's thread reaches the running step, or gets the private help answer when no agent runs (9 Dec)."),
  "T-BR-03": P("verified", "#389", "#386 Part F step 4, 9 Dec 11:59 UTC: a typed revision note on a project with its own repository was recorded and sent to the designer."),
  "T-BR-10": P("verified", "#389, #394", "#386 Part F step 4 and its retest at 13:46 UTC: Request revision opened the note field; the note went to the designer; a new card followed in about 2–3 minutes."),
  "T-BR-11": P("fixed", "#396", "The whole thread is read (up to 200 messages per workflow, with a notice above that). Not yet seen live in a thread over 50 messages."),
  "T-BR-12": P("verified", "#394, #395", "#386 Part F step 2, 9 Dec 11:57 UTC: a message typed while the design card waited was held privately, and no agent replied."),
  "T-UX-06": P("verified", "#402", "#381 retest, 9 Dec 13:35 UTC: Cancel setup on the step-2 workflow card."),
  "T-MO-01": P("verified", "#401", "#386 retest, 9 Dec 13:45–13:50 UTC: the channel message said 'UI/UX design · waiting for approval' for the design card, 'sent back for revision' during a revision, and waiting again for the new card."),
  "T-VE-01": P("verified", "", "#381 W5, 9 Dec 11:05–11:08 UTC, and Create at 11:38 UTC."),
  "T-VE-02": P("verified", "#390", "#373, 9 Dec 12:50 UTC."),
  "T-VE-03": P("verified", "#389, #394", "#386 Part F step 4, 9 Dec 11:59 UTC."),
  "T-VE-04": P("verified", "", "clinic-booking-uiux, decided by the owner on 9 Dec: the design was approved and Release started."),
  "T-VE-05": P("verified", "", "clinic-booking-uiux, 9 Dec: Release card arrived and was approved by the owner. The ISO wording in the Release skill (T-BR-06) was not checked."),
  "T-VE-06": P("verified", "", "clinic-booking-uiux, 9 Dec 07:17 UTC: Closure approved by the owner; the project is complete. What the thread says at completion (T-ER-06) was not checked."),
  "T-VE-13": P("verified", "", "The owner's typed revision on a card was recorded (9 Dec)."),
});
// Found and fixed on 9 Dec, beyond the gaps above.
export const ALSO_FIXED = Object.freeze([
  "#401: help names the approver; a closed card no longer shows '.\".' after a note that ends its own sentence.",
  "#402: suggested project names end on a whole word; the closed Create line says 'created by'; help for a finished project says it is complete.",
  "#405: a project title keeps its end ('…by doctor', not '…by docto').",
  "#407 (owner's decision on #362): only a request for a project starts a setup; a question gets the help answer.",
  "#408 (open): Try again on a run that stopped with an error (#364).",
]);
