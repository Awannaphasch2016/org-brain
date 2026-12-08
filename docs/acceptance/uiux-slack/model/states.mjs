// Every user-facing state of the UI/UX workflow in Slack. Phases (PH-*) are
// the high-level lifecycle; the others are operational states inside a phase.
// Shared sub-machines: GT-* (an approval card, used by every gate) and AR-*
// (an agent run, used by Release and Closure). status: see tools/statuses.mjs.
const s = (id, phase, name, fields) => ({ id, phase, name, kind: "op", visual: `V-${id}`, evidence: [], ...fields });

export const PHASES = [
  { id: "PH-0", name: "No project", kind: "phase", status: "green", evidence: ["E-01"], sees: "The channel. Nothing is set up." },
  { id: "PH-1", name: "Setup", kind: "phase", status: "orange", evidence: ["E-01", "E-02"], sees: "The project's message in the channel and five setup steps in its thread." },
  { id: "PH-2", name: "UI/UX design", kind: "phase", status: "orange", evidence: ["E-04", "E-05", "E-06", "E-08"], sees: "A design status message, then the approval card with the Figma link." },
  { id: "PH-3", name: "Release", kind: "phase", status: "gray", evidence: [], sees: "A Release agent run, then its approval card (the design hand-over record)." },
  { id: "PH-4", name: "Closure", kind: "phase", status: "gray", evidence: [], sees: "A Closure agent run, then its approval card." },
  { id: "PH-5", name: "Complete", kind: "terminal", status: "gray", evidence: [], sees: "\"UI/UX workflow complete\"; the channel line says every step is approved." },
  { id: "PH-X", name: "Setup cancelled", kind: "terminal", status: "gray", evidence: [], sees: "\"Setup cancelled by @X. Nothing was created.\"" },
  { id: "PH-R", name: "Rejected at a gate", kind: "terminal", status: "gray", evidence: [], sees: "\"Rejected: <step> (pull request #N). Nothing was merged.\"" },
].map((phase) => ({ ...phase, phase: phase.id, visual: `V-${phase.id}` }));

export const STATES = [
  // --- Setup ------------------------------------------------------------------
  s("SU-00", "PH-1", "Menu shown", { status: "gray", sees: "\"What would you like to do?\" with Start a project, Organization settings (admins), Cancel.", actions: "Start a project (menu_start), Cancel" }),
  s("SU-01", "PH-1", "Checking connections", { status: "orange", evidence: ["E-01"], sees: "Project message in the channel (\"New project · started by @X · being set up\"); in the thread a checking card.", actions: "None: nobody needs to act" }),
  s("SU-02", "PH-1", "Connections blocked", { status: "gray", sees: "Step 1 card listing ✅/❌ per connection, \"Needs attention\", waiting for an organization admin.", actions: "Check again, Cancel setup" }),
  s("SU-03", "PH-1", "Choosing the workflow", { status: "orange", evidence: ["E-01", "E-11"], sees: "\"Setup · step 2 of 5 · Workflow\" with a suggestion (UI/UX) and the workflow list.", actions: "Choose a workflow (select), Continue. No Cancel." }),
  s("SU-04", "PH-1", "Waiting for the brief", { status: "gray", sees: "\"Setup · step 3 of 5 · Brief\": reply with the brief as text or a .md/.txt file.", actions: "Reply in the thread, Cancel setup" }),
  s("SU-05", "PH-1", "Brief received", { status: "orange", evidence: ["E-01"], sees: "Step 3 card: \"Received from @X: the message that started this project (…)\" or N messages / 1 file.", actions: "Use this text / Use this file, Clear what I received, Cancel setup" }),
  s("SU-06", "PH-1", "Brief refused", { status: "gray", sees: "Step 3 card with a warning (no .md/.txt, more than one file, over 1 MB).", actions: "Clear what I received, Cancel setup" }),
  s("SU-07", "PH-1", "Team and approvals", { status: "orange", evidence: ["E-01"], sees: "\"Setup · step 4 of 5 · Team and approvals\": each person, role and what they approve; coverage warning or ✅.", actions: "Choose a person (select), Done, Cancel setup" }),
  s("SU-08", "PH-1", "One member's approvals", { status: "orange", evidence: ["E-01"], sees: "Member card: role and the three steps (UI/UX design, Release, Closure) with Allow approval ticks or 🔒 labels.", actions: "Tick steps, Save / Add to project, Remove from project, Back" }),
  s("SU-09", "PH-1", "Ready to create", { status: "orange", evidence: ["E-01"], sees: "\"Setup · step 5 of 5 · Create the project\": name, what Create does, which step starts.", actions: "Create project, Change name, Back to the team, Cancel setup" }),
  s("SU-10", "PH-1", "Changing the name", { status: "gray", sees: "A name field (letters, digits, hyphens).", actions: "Type a name and press Enter, Back" }),
  s("SU-11", "PH-1", "Creating the project", { status: "orange", evidence: ["E-01", "E-02"], sees: "\"Step 5 · Create the project: `x`, started by @X.\"; channel line: being created.", actions: "None" }),
  s("SU-12", "PH-1", "Creation failed", { status: "gray", sees: "\":warning: The project `x` was not created. <reason> … Try again\".", actions: "Try again (no Cancel)" }),
  s("SU-13", "PH-1", "Project created", { status: "orange", evidence: ["E-01", "E-02", "E-03"], sees: "\"✅ <title> · `id` · UI/UX workflow · created by @X. Repository: … The brief is saved there, unchanged… Setup is complete. The first step, UI/UX design, starts now.\"", actions: "None (the design starts)" }),
  // --- UI/UX design -----------------------------------------------------------
  s("DS-01", "PH-2", "Design start requested", { status: "orange", evidence: ["E-04"], sees: "\"UI/UX design: starting the designer…\" (first run) or \"The revision went to the designer…\" (revision). This message is the run's status.", actions: "None" }),
  s("DS-02", "PH-2", "Designer start refused", { status: "orange", evidence: ["E-09", "E-04"], sees: "\"UI/UX design for `id` did not start: <reason>. The project exists. Once the cause is fixed, press Start the design again.\"", actions: "Start the design again" }),
  s("DS-03", "PH-2", "Waiting for the designer", { status: "orange", evidence: ["E-08", "E-16"], sees: "\"⏳ UI/UX design: waiting for the designer to start (asked at HH:MM).\"", actions: "None" }),
  s("DS-04", "PH-2", "Retried automatically", { status: "orange", evidence: ["E-04", "E-08"], sees: "\"⏳ … the designer did not start the first time, so karant.ai asked it once more at HH:MM. Waiting for it to start.\"", actions: "None" }),
  s("DS-05", "PH-2", "Never started, twice", { status: "orange", evidence: ["E-08", "E-04"], sees: "\"🟠 … stopped: the designer never started, twice. An admin has to check the Karant designer task first…\"", actions: "Start the design again" }),
  s("DS-06", "PH-2", "Designer working", { status: "green", evidence: ["E-08", "E-04"], sees: "\"🎨 UI/UX design: the designer is working. Latest: <note>. Last sign of life HH:MM (check-in).\"", actions: "None" }),
  s("DS-07", "PH-2", "Quiet", { status: "gray", sees: "\"⌛ … no news from the designer since HH:MM … with no sign of life by HH:MM, karant.ai calls it stopped.\"", actions: "None" }),
  s("DS-08", "PH-2", "Designer disconnected", { status: "gray", sees: "\"🟠 … stopped: the designer stopped responding: no sign of life for 15 minutes…\"", actions: "Start the design again" }),
  s("DS-09", "PH-2", "Designer over time", { status: "gray", sees: "\"🟠 … stopped: the designer has worked for 60 minutes without finishing…\"", actions: "Start the design again" }),
  s("DS-10", "PH-2", "Design reported", { status: "green", evidence: ["E-16", "E-04", "E-05"], sees: "\"✅ UI/UX design: the designer finished. karant.ai is putting the design in the project's repository; the approval card follows.\"", actions: "None" }),
  s("DS-11", "PH-2", "Hand-over failed", { status: "gray", sees: "\"The designer finished, but karant.ai could not put the design in the project's repository: <reason>…\"", actions: "None (no retry offered)" }),
  s("DS-12", "PH-2", "Design card: checks running", { status: "green", evidence: ["E-07", "E-12"], sees: "\"UI/UX design: ready for your decision\", facts, links incl. Open in Figma, Approver, \"Mandatory checks (0 of 1)\", disabled Approve.", actions: "Checks running (explains), Reject, Request revision" }),
  s("DS-13", "PH-2", "Design card: checks late", { status: "green", evidence: ["E-07"], sees: "As DS-12 plus \":warning: The checks have not started after 10 minutes…\"", actions: "As DS-12" }),
  s("DS-14", "PH-2", "Design card: checks failed", { status: "gray", sees: "\"✗ Checks failed\" instead of Approve; maybe \"Sent back to the agent automatically\".", actions: "Reject, Request revision" }),
  s("DS-15", "PH-2", "Design card: ready to decide", { status: "green", evidence: ["E-06"], sees: "\"Mandatory checks (1 of 1 passed): ✓ Repository layout\" and Approve.", actions: "Approve, Reject, Request revision" }),
  s("DS-16", "PH-2", "Design card: writing a reason", { status: "gray", sees: "The buttons become one text field for the reason (sent with Enter) and Cancel.", actions: "Type the reason and press Enter, Cancel" }),
  s("DS-17", "PH-2", "Design card: approvals partial", { status: "gray", sees: "\"Approvals: n of m\" when every named approver must approve.", actions: "Approve (remaining approvers), Reject, Request revision" }),
  s("DS-18", "PH-2", "Revision requested", { status: "gray", sees: "Closed card \"Revision requested by @X: “note”. A new card follows…\" and \"The revision went to the designer, who edits the same Figma file.\"", actions: "None" }),
  s("DS-19", "PH-2", "Design approved, recording", { status: "gray", sees: "Closed card \"✅ Approved by @X\"; \"Approved: UI/UX design (pull request #N). Recording it as the new baseline. Release starts next.\"", actions: "None" }),
  s("DS-20", "PH-2", "Recording blocked", { status: "gray", sees: "\"recording PR #N not merged: CI <state>\"; no Release run.", actions: "None (no retry offered)" }),
  s("DS-21", "PH-2", "Design rejected", { status: "gray", sees: "Closed card \"Closed. Rejected by @X: “reason”. Nothing was merged.\"", actions: "None (no way back)" }),
  // --- Release ----------------------------------------------------------------
  s("RL-01", "PH-3", "Release agent running", { status: "gray", sees: "One pinned status: \"Release running · stage k of 4…\", bar, time; shared agent-run states AR-*.", actions: "Check now when stalled" }),
  s("RL-02", "PH-3", "Release refused: design changed", { status: "gray", sees: "The agent's reply names the Figma pages edited, added or removed (or the design document changed) since approval; no card.", actions: "None that works (no way back to the design step)" }),
  s("RL-03", "PH-3", "Release card", { status: "gray", sees: "\"Release: ready for your decision\": Delivery: the approved UI/UX design, Figma pages unchanged n/n; shared card states GT-*.", actions: "Approve (after checks), Reject, Request revision" }),
  s("RL-04", "PH-3", "Release revision requested", { status: "gray", sees: "Closed card; \"Revision requested: Release… The agent is revising it.\"", actions: "None" }),
  s("RL-05", "PH-3", "Release approved, recording", { status: "gray", sees: "\"Approved: Release (pull request #N). Recording it as the new baseline. Closure starts next.\" No hosting or Vercel line.", actions: "None" }),
  s("RL-06", "PH-3", "Release rejected", { status: "gray", sees: "\"Rejected: Release (pull request #N). Nothing was merged.\"", actions: "None (no way back)" }),
  // --- Closure ----------------------------------------------------------------
  s("CL-01", "PH-4", "Closure agent running", { status: "gray", sees: "\"Closure running · stage k of 4…\"; shared agent-run states AR-*.", actions: "Check now when stalled" }),
  s("CL-02", "PH-4", "Closure refused", { status: "gray", sees: "The agent's reply says why the closure report was refused (missing sections, findings)." , actions: "None that works on a UI/UX project (typed replies are dropped)" }),
  s("CL-03", "PH-4", "Closure card", { status: "gray", sees: "\"Closure: ready for your decision\": baselines verified 2/2, \"Approve closes the project.\"", actions: "Approve (PM only), Reject, Request revision" }),
  s("CL-04", "PH-4", "Closure revision requested", { status: "gray", sees: "Closed card; \"Revision requested: Closure… The agent is revising it.\"", actions: "None" }),
  s("CL-05", "PH-4", "Closure approved, recording", { status: "gray", sees: "\"Approved: Closure (pull request #N). Recording it as the new baseline.\"", actions: "None" }),
  s("CL-06", "PH-4", "Closure rejected", { status: "gray", sees: "\"Rejected: Closure (pull request #N). Nothing was merged.\"", actions: "None" }),
  // --- Shared: an approval card (GT) ------------------------------------------
  s("GT-01", "shared", "Card: checks running", { status: "green", evidence: ["E-07"], sees: "Disabled Approve \"Checks running (x of y)\".", actions: "Reject, Request revision" }),
  s("GT-02", "shared", "Card: ready", { status: "green", evidence: ["E-06"], sees: "Approve enabled.", actions: "Approve, Reject, Request revision" }),
  s("GT-03", "shared", "Card: checks failed", { status: "gray", sees: "\"✗ Checks failed\".", actions: "Reject, Request revision" }),
  s("GT-04", "shared", "Card: writing a reason", { status: "gray", sees: "Text field and Cancel.", actions: "Enter, Cancel" }),
  s("GT-05", "shared", "Card: approvals partial", { status: "gray", sees: "\"Approvals: n of m\".", actions: "Approve, Reject, Request revision" }),
  s("GT-06", "shared", "Card: approved", { status: "gray", sees: "\"✅ Approved by @X.\" No buttons.", actions: "None" }),
  s("GT-07", "shared", "Card: revision requested", { status: "gray", sees: "\"Closed. Revision requested by @X: “…”.\"", actions: "None" }),
  s("GT-08", "shared", "Card: rejected", { status: "gray", sees: "\"Closed. Rejected by @X: “…”. Nothing was merged.\"", actions: "None" }),
  s("GT-09", "shared", "Card: replaced (stale)", { status: "gray", sees: "A new card: \"This card replaces an earlier one: people added commits after it…\"", actions: "As GT-01/GT-02 on the new card" }),
  // --- Shared: an agent run (AR) ----------------------------------------------
  s("AR-01", "shared", "Agent starting", { status: "gray", sees: "\"⏳ 🔵 <Step> started for `id`.\"", actions: "None" }),
  s("AR-02", "shared", "Agent running", { status: "gray", sees: "\"<Step> running · stage k of 4: …\", bar, minutes, \"Reply continue…\".", actions: "None (Reply continue is advertised)" }),
  s("AR-03", "shared", "Agent asked a question", { status: "gray", sees: "Question card with option buttons; status \"💬 waiting for your answer below\".", actions: "Press an option button; a typed answer is dropped on UI/UX projects" }),
  s("AR-04", "shared", "Agent may have stopped", { status: "gray", sees: "\"🟠 <Step> may have stopped. … Press Check now, or reply continue\" with Check now.", actions: "Check now (reply continue does nothing on UI/UX)" }),
  s("AR-05", "shared", "Agent failed", { status: "gray", sees: "\"🔴 <Step> stopped with an error: <msg>. Reply continue in this thread to try again…\"", actions: "None that works on UI/UX (typed replies are dropped)" }),
  s("AR-06", "shared", "Agent replied, no card", { status: "gray", sees: "\"✅ <Step>: done. The reply is below.\" and the reply.", actions: "None that works on UI/UX" }),
  s("AR-07", "shared", "Agent posted its card", { status: "gray", sees: "\"✅ <Step>: done. Your decision is needed on the card below. Waiting for @…\"", actions: "The card's buttons" }),
];

export const ALL_STATES = [...PHASES, ...STATES];
