# Gap analysis

Generated (8 December 2026, 16:00 UTC, main at a8e759d). Confidence: **observed** (seen live) · **code** (confirmed by reading the code, not yet tested) · **inference** (likely; needs a test). Nothing here is fixed yet.

## Defect: behaviour is wrong

### T-BR-01

**Create project pressed by someone other than the starter: no team or approvers applied, setup stuck** · P0 · blocks release · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#390). #373 retest, 9 Dec 12:50 UTC: Create pressed by a second person; the setup's own approvers were applied (database checked).

Since #383 anyone whose role allows starting a project may press Create project. The creation then looks for the setup with started_by = the person who pressed it (platform-store claimSetup) and applies the team only when project.created_by is that person (project-registration record). For anyone else no setup is found: the project is created with no project members and no approvers for any step, and the setup stays at "creating".

**Impact:** Nobody can approve the UI/UX design (the card has no approver), and the setup row never closes. A regression from #383, in production now.

**Task:** Claim the setup by its thread (place + thread_ts, status creating) instead of by who started it; apply its team whoever pressed Create. Add a test where a second person creates the project.

**Transitions:** [TR-SU-27](checklists/setup.md#tr-su-27), [TR-SU-22](checklists/setup.md#tr-su-22)

**Code:** `lib/platform-store.mjs claimSetup`, `lib/project-registration.mjs record`, `lib/project-start.mjs`

### T-BR-02

**Typed messages in a UI/UX project's thread are dropped** · P0 · blocks release · confidence: observed · effort M

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#391). A typed message in a UI/UX project's thread reaches the running step, or gets the private help answer when no agent runs (9 Dec).

In the thread of any project started from a brief, every typed mention is answered "How the UI/UX workflow goes on from a brief is still to be decided, so nothing starts from a message here yet" (agents/specification/agent/channels/slack.ts, around line 1527). The Release and Closure messages tell people to "reply continue", answer a question, or "give the agent an instruction": all of those are dropped.

**Impact:** Release and Closure cannot be steered, resumed after an error, or answered by text. A stalled or failed agent run has no working recovery except the Check now button.

**Task:** Route a typed mention in a UI/UX project's thread to the step that is running (Release or Closure session), and during the design step answer with the design's state (as /help does). Decide first what typed messages may do (D-01).

**Waits on:** [D-01](decisions.md#d-01) What may a typed message do in a UI/UX project's thread?

**Transitions:** [TR-AR-04](checklists/agent-run.md#tr-ar-04), [TR-AR-08](checklists/agent-run.md#tr-ar-08), [TR-AR-11](checklists/agent-run.md#tr-ar-11), [TR-TM-01](checklists/help.md#tr-tm-01), [TR-CL-02](checklists/closure.md#tr-cl-02)

**Code:** `agents/specification/agent/channels/slack.ts (brief-project branch)`, `lib/orchestrator.mjs`

### T-BR-03

**A typed Reject or Request revision reason is ignored, silently, on projects with their own repository** · P0 · blocks release · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#389). #386 Part F step 4, 9 Dec 11:59 UTC: a typed revision note on a project with its own repository was recorded and sent to the designer.

After Request revision or Reject the card shows a text field. When Enter is pressed, Slack sends the typed text as the action's value; the card's target (project, repository) is only in the block id. lib/slack-gate.ts (line 281) reads the repository from action.value, finds none, and uses the platform repository; handleGateClick then refuses "button repo does not match", and that reason is in the list of reasons not shown to the person (line 307). The person sees nothing happen.

**Impact:** No revision and no rejection can be made on a UI/UX project (each has its own repository). Grokbot's scenario S9 will hit it.

**Task:** Read the card's target from the block id when the action is a typed reason (as handleGateClick does), and tell the person when a decision is not recorded. Add a test with a project repository.

**Transitions:** [TR-DS-27](checklists/design.md#tr-ds-27), [TR-DS-29](checklists/design.md#tr-ds-29), [TR-RL-05](checklists/release.md#tr-rl-05), [TR-CL-05](checklists/closure.md#tr-cl-05), [TR-GT-07](checklists/approval.md#tr-gt-07), [TR-GT-08](checklists/approval.md#tr-gt-08)

**Code:** `lib/slack-gate.ts buttonTarget / clientFor`, `lib/slack-gate.mjs handleGateClick`

### T-BR-04

**The brief is read again at Create project, not frozen when Use this text was pressed** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Messages sent in the thread after Use this text (by anyone allowed to continue the setup since #383) are part of the brief that Create project saves. The card said a different text was used.

**Task:** Store the brief's text (or its hash and the last message ts) at Use this text and save exactly that at Create.

**Waits on:** [D-09](decisions.md#d-09) Is the brief frozen at Use this text?

**Transitions:** [TR-SU-12](checklists/setup.md#tr-su-12), [TR-SU-22](checklists/setup.md#tr-su-22)

**Code:** `lib/project-start.mjs`, `lib/onboarding.mjs setupRequestFrom`

### T-BR-05

**Two people editing the team at once overwrite each other** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

The team is one JSON value written whole on each Save; since #383 several people may edit it. The later Save drops the earlier change without saying so.

**Task:** Write one member at a time (a row per member, or a JSON update of one key) and redraw the team card from what is stored.

**Transitions:** [TR-SU-15](checklists/setup.md#tr-su-15), [TR-SU-16](checklists/setup.md#tr-su-16)

**Code:** `lib/project-team.mjs setSetupMember`, `lib/platform-store.mjs updateSetup`

### T-BR-06

**The Release and Closure skills are written for ISO projects** · P1 · before wider use · confidence: inference · effort M

**Status, 9 Dec 2026, 15:00 UTC:** Open.

prepare-delivery and write-closure-report describe ISO documents (TOR, SRS, test results, deployment). The UI/UX tools were added in #370 but the agents' instructions still lead with ISO wording; a closure report may be refused for missing ISO sections or the agent may ask for things a UI/UX project does not have.

**Task:** Give each agent a UI/UX branch in its instructions and skills: what to read (the approved design, provenance), what to write, what never to ask (tests, How to run, production link).

**Transitions:** [TR-CL-02](checklists/closure.md#tr-cl-02), [TR-RL-01](checklists/release.md#tr-rl-01), [TR-CL-01](checklists/closure.md#tr-cl-01)

**Code:** `agents/release/agent/skills/prepare-delivery`, `agents/closure/agent/skills/write-closure-report`, `agents/*/agent/instructions.md`

### T-BR-08

**Two design runs can be live at the same time** · P1 · before wider use · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Start the design again replaces only the newest run, and a revision is started while an older run of the same project may still be drawing (for example one marked disconnected that is still working). Both edit the same Figma file.

**Task:** Allow one open run per project: refuse or queue a start while another run is open, and stop the replaced run's designer before starting.

**Transitions:** [TR-DS-14](checklists/design.md#tr-ds-14), [TR-DS-28](checklists/design.md#tr-ds-28)

**Code:** `lib/design-runs.mjs startDesignRun, restartDesignRun, reviseDesignRun`

### T-BR-09

**A revision asked for while the designer is drawing loses the reviewer's note** · P1 · before wider use · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

reviseDesignRun returns "running" when a run is open, without keeping the note or telling the person. The card is already closed as "Revision requested".

**Task:** Keep the note and start the revision when the open run ends, or refuse the revision on the card before it is closed.

**Transitions:** [TR-X-12](checklists/refusals.md#tr-x-12), [TR-DS-27](checklists/design.md#tr-ds-27)

**Code:** `lib/design-runs.mjs reviseDesignRun`, `agents/specification/agent/channels/design.ts`

### T-BR-10

**Request revision on the design card did nothing when tested live** · P0 · blocks release · confidence: observed · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#389, #394). #386 Part F step 4 and its retest at 13:46 UTC: Request revision opened the note field; the note went to the designer; a new card followed in about 2–3 minutes.

Pressed twice on the clinic-booking-uiux card (#385): no note box, no message, card unchanged, and the app's logs show no Slack request at that time. Either the press never reached Slack's interactivity (a test-harness problem) or Slack did not deliver it to the app. Not known which.

**Impact:** If it is the app, no design can be revised or rejected; together with T-BR-03 the revision path is blocked twice over.

**Task:** First have the owner press Request revision once (T-VE-13). If the note box appears, the button works and the tester's clicks are the problem. If not, check the Slack app's interactivity URL and the request logs for that minute.

**Transitions:** [TR-DS-25](checklists/design.md#tr-ds-25), [TR-GT-03](checklists/approval.md#tr-gt-03)

**Code:** `lib/slack-gate.ts`, `Slack app settings: Interactivity request URL`

### T-BR-11

**Thread history is read from the start: in a thread over 50 messages, the newest cards are not seen** · P1 · before wider use · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed, not yet seen live (#396). The whole thread is read (up to 200 messages per workflow, with a notice above that). Not yet seen live in a thread over 50 messages.

eve's thread refresh asks Slack for 50 replies with no cursor, which returns the oldest 50. The gate lock, the next-step line, help and the thread's project all read that list, so a card posted after the 50th message is invisible. Logged live 9 Dec 07:06 UTC: 51 messages read, no card found, while the Closure card waited.

**Task:** Read the newest messages of a long thread (page conversations.replies to the end) wherever a check looks for the open card.

**Transitions:** [TR-TM-01](checklists/help.md#tr-tm-01), [TR-AR-11](checklists/agent-run.md#tr-ar-11)

**Code:** `lib/gate-lock.mjs`, `lib/next-step.mjs`, `agents/specification/agent/channels/slack.ts`

### T-BR-12

**A decision card is not recognised in thread history, so a waiting card never holds messages** · P0 · blocks release · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#394, #395). #386 Part F step 2, 9 Dec 11:57 UTC: a message typed while the design card waited was held privately, and no agent replied.

A card is found by its text ending in 'ready for your decision (pull request #N)'. eve replaces a message's text with text built from its blocks when those are much longer, which is every card, so the ending is gone. Typed messages then reach the agent while a card waits, and the next-step line says nothing is waiting. Seen live on the Release card (8 Dec 18:59) and the Closure card (9 Dec 07:06).

**Task:** Recognise a card from the raw Slack message (raw.text, or the card's block ids) instead of eve's rewritten text.

**Transitions:** [TR-TM-01](checklists/help.md#tr-tm-01), [TR-AR-11](checklists/agent-run.md#tr-ar-11)

**Code:** `lib/gate-lock.mjs latestGateCard`, `lib/thread-target.mjs`

## Error handling and recovery

### T-ER-01

**A revision entered on the card says karant.ai "tries again in a few minutes", with no retry behind it** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

When the revision cannot be delivered, the message promises another try; nothing schedules one for design revisions.

**Task:** Either retry from the phase watch or say plainly that it was not delivered and what to do.

**Transitions:** [TR-DS-27](checklists/design.md#tr-ds-27)

**Code:** `lib/gate-chain.mjs / revision delivery`

### T-ER-02

**A designer start that Claude Code refuses offers a button that fails the same way** · P1 · before wider use · confidence: observed · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

After a 401/403 the notice offers Start the design again. Until an admin fixes the Karant designer token, every press fails again, and the notice does not say who must fix what.

**Task:** Name the cause and the person who fixes it (an admin: the designer token in Vercel), and keep the button but say it works only after that.

**Transitions:** [TR-DS-03](checklists/design.md#tr-ds-03), [TR-DS-14](checklists/design.md#tr-ds-14)

**Code:** `lib/design-runs.mjs stoppedRunNotice, startDesignRun`

### T-ER-03

**A creation that failed cannot be cancelled; an over-size brief is refused only at Create** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

The failed card has only Try again. A brief over 1 MB is accepted at Use this text and refused when the repository is written.

**Task:** Add Cancel setup to the failed card; check the brief's size at Use this text.

**Transitions:** [TR-SU-23](checklists/setup.md#tr-su-23), [TR-SU-24](checklists/setup.md#tr-su-24)

**Code:** `lib/project-setup-slack.mjs createFailedCard`, `lib/project-start.mjs`

### T-ER-04

**A design the designer finished but karant.ai could not hand over has no recovery** · P1 · before wider use · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

The thread is told to "tell the platform team". There is no button, no retry, and the report stays stored with no pull request.

**Task:** Retry the hand-over from the phase watch (the report is stored), and offer Try again on the message.

**Transitions:** [TR-DS-19](checklists/design.md#tr-ds-19)

**Code:** `agents/specification/agent/channels/design.ts`, `lib/design-runs.mjs handOverDesign`

### T-ER-05

**When the recording pull request's check does not pass, the chain stops with no way on** · P1 · before wider use · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

After Approve, the baseline is recorded through a second pull request. If its check does not pass within 5 minutes the thread says "recording PR #N not merged" and Release never starts; nothing retries.

**Task:** Let the phase watch finish the recording when the check passes later, and say in plain words what happened and who acts.

**Transitions:** [TR-DS-32](checklists/design.md#tr-ds-32), [TR-DS-33](checklists/design.md#tr-ds-33)

**Code:** `lib/gate-chain.mjs`, `lib/phase-watch.mjs`

### T-ER-06

**Completion is not said or recorded** · P1 · before wider use · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

After Closure is approved the thread shows "Approved: Closure… Recording it as the new baseline." and nothing else. No message says the UI/UX workflow is complete, the channel line does not change, and nothing marks the project complete.

**Task:** Post a completion message with links (Figma, repository, closure report), update the channel line, and record completion (D-12).

**Waits on:** [D-12](decisions.md#d-12) How is a completed UI/UX project shown and recorded?

**Transitions:** [TR-CL-09](checklists/closure.md#tr-cl-09), [TR-L0-05](checklists/lifecycle.md#tr-l0-05)

**Code:** `lib/gate-chain.mjs`, `lib/project-line.mjs`

## Slack wording and guidance

### T-UX-01

**UI/UX cards and notices say "the agent" where the designer is meant** · P2 · should fix · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

"What should the agent change?", "A new card follows when the agent has revised it", "Revision requested: UI/UX design… The agent is revising it."

**Task:** Use "the designer" on UI/UX design cards.

**Transitions:** [TR-DS-27](checklists/design.md#tr-ds-27), [TR-DS-25](checklists/design.md#tr-ds-25)

**Code:** `lib/slack-gate.mjs reasonEntryBlocks, closedCard, decisionNotice`

### T-UX-02

**Setup help says only the starter can answer the cards (contradicts #383)** · P2 · should fix · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

/help in a setup thread says "Only @X can answer its cards. Your messages here are not used until the project exists." Since #383 anyone whose role allows starting a project can continue; tests enforce the old text.

**Task:** Say who may continue (role-based) and update the tests.

**Transitions:** [TR-HP-02](checklists/help.md#tr-hp-02)

**Code:** `lib/help.mjs setupHelp`, `tests/help.test.mjs`

### T-UX-03

**A request that comes with a file is proposed as ISO** · P3 · polish · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

The workflow suggestion treats an attached file as terms of reference, even when the words ask for UI/UX.

**Task:** Let the request's words win over the attachment when they name a workflow.

**Transitions:** [TR-SU-01](checklists/setup.md#tr-su-01), [TR-SU-08](checklists/setup.md#tr-su-08)

**Code:** `lib/onboarding.mjs proposeDefinition`

### T-UX-05

**The Create card promises the design starts even when the designer is not configured** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

"The first step, UI/UX design, starts at once" is shown whether or not the Karant designer task is set up.

**Task:** Say what happens when the designer is not configured, or refuse Create until it is.

**Transitions:** [TR-SU-17](checklists/setup.md#tr-su-17), [TR-SU-21](checklists/setup.md#tr-su-21)

**Code:** `lib/project-setup-slack.mjs createCard`, `lib/project-start.mjs`

### T-UX-06

**The workflow card (step 2) has no Cancel setup** · P3 · polish · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#402). #381 retest, 9 Dec 13:35 UTC: Cancel setup on the step-2 workflow card.

Every other open setup card offers Cancel setup; step 2 does not. Two setups have been left open at that step since 7 Dec (E-15).

**Task:** Add Cancel setup to the workflow card.

**Transitions:** [TR-SU-25](checklists/setup.md#tr-su-25)

**Code:** `lib/onboarding-slack.mjs choiceCard`

### T-UX-07

**"Waiting for an organization admin" tells no admin** · P3 · polish · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

When a connection fails, the card waits for an admin, but no admin is named or mentioned.

**Task:** Name the organization's admins on the card.

**Transitions:** [TR-SU-05](checklists/setup.md#tr-su-05)

**Code:** `lib/project-setup-slack.mjs connectionsStepCard`

### T-UX-09

**Release and Closure may ask a UI/UX project for tests, How to run, or a production link** · P1 · before wider use · confidence: inference · effort M

**Status, 9 Dec 2026, 15:00 UTC:** Open.

The agents' general instructions and the skills they load are ISO-first (T-BR-06). Untested on a UI/UX project.

**Task:** Covered by T-BR-06; verify with T-VE-06 and T-VE-07.

**Transitions:** [TR-RL-01](checklists/release.md#tr-rl-01), [TR-CL-01](checklists/closure.md#tr-cl-01), [TR-X-15](checklists/refusals.md#tr-x-15)

**Code:** `agents/release`, `agents/closure`

### T-UX-10

**"A design that still arrives is used" is not true after a restart** · P2 · should fix · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

The stopped notice says a late design is used. Once someone presses Start the design again, the replaced run's report is refused (409).

**Task:** Say that a late design is used only until the design is started again.

**Transitions:** [TR-DS-17](checklists/design.md#tr-ds-17), [TR-DS-14](checklists/design.md#tr-ds-14)

**Code:** `lib/design-runs.mjs stoppedRunNotice`

### T-UX-11

**A card rebuilt by the gate loses the Open in Figma link; a lost design card is not posted again** · P2 · should fix · confidence: code · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

When the pull request's head moves, the gate rebuilds the card from the button alone (lib/slack-gate.mjs, around line 739): the Open in Figma link and the design facts are gone. Likely also: the missing-card repair (lib/card-delivery.mjs missingCard) does not cover design cards, so a design card that failed to post is not posted again.

**Task:** Keep the Figma link on rebuilt UI/UX cards; include the design step in the missing-card repair.

**Transitions:** [TR-GT-09](checklists/approval.md#tr-gt-09)

**Code:** `lib/slack-gate.mjs (stale card)`, `lib/phase-watch.mjs missingCard`

## Missing path or feature

### T-MF-01

**The organization's knowledge base is not used as the design's style source** · P2 · should fix · confidence: inference · effort M

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Plan #347 decision 4: the designer follows the organization's style from its knowledge base. The designer's inputs carry the brief only.

**Task:** Add the knowledge base's style pages to the design run's inputs once D-03 is confirmed.

**Waits on:** [D-03](decisions.md#d-03) Is the organization's knowledge base the design's style source (plan decision 4)?

**Transitions:** [TR-DS-04](checklists/design.md#tr-ds-04)

**Code:** `lib/design-runs.mjs runInputs`

### T-MF-02

**No way back to the design step when the design changed after approval** · P1 · before wider use · confidence: inference · effort M

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Release refuses when Figma pages or the design document changed since approval. Nothing then lets anyone re-open the design step: typed messages are dropped (T-BR-02) and no button exists.

**Task:** Offer "Send the design back for approval" on the Release refusal, which opens a new design card from the current Figma state (D-05).

**Waits on:** [D-05](decisions.md#d-05) What happens after Reject, or when the design changed after approval?

**Transitions:** [TR-RL-02](checklists/release.md#tr-rl-02), [TR-RL-03](checklists/release.md#tr-rl-03)

**Code:** `lib/uiux-release.mjs`, `lib/orchestrator.mjs`

### T-MF-03

**No way on after Reject** · P1 · before wider use · confidence: inference · effort M

**Status, 9 Dec 2026, 15:00 UTC:** Open.

A rejected step closes its pull request and the project waits forever: nothing starts the step again, and typed messages are dropped.

**Task:** Decide what Reject means for a UI/UX project (D-05): end the project, or let a person start the step again. Then build that one path.

**Waits on:** [D-05](decisions.md#d-05) What happens after Reject, or when the design changed after approval?

**Transitions:** [TR-DS-29](checklists/design.md#tr-ds-29), [TR-RL-11](checklists/release.md#tr-rl-11), [TR-L0-07](checklists/lifecycle.md#tr-l0-07), [TR-L0-08](checklists/lifecycle.md#tr-l0-08)

**Code:** `lib/gate-chain.mjs`, `lib/design-runs.mjs`

### T-MF-04

**The Figma file is made in the owner's account, not in the organization's Figma** · P2 · should fix · confidence: inference · effort M

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Plan #347 decision 5: the file lives in the organization's Figma, connected in Organization settings. Today the Karant designer task uses the Figma connector of the account that owns the task.

**Task:** Per D-04.

**Waits on:** [D-04](decisions.md#d-04) Where does the Figma file live (plan decision 5)?

**Transitions:** [TR-DS-02](checklists/design.md#tr-ds-02)

**Code:** `lib/design-runs.mjs`, `lib/org-settings-slack.mjs`

## State integrity

### T-ST-01

**"Started by" changes to whoever acted last** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Since #383 several people may act on a setup; some handlers write the acting person as the starter, so the channel line and the created record may name the wrong person.

**Task:** Keep started_by fixed at the first person; record the last actor separately if needed.

**Transitions:** [TR-SU-12](checklists/setup.md#tr-su-12), [TR-SU-15](checklists/setup.md#tr-su-15), [TR-SU-21](checklists/setup.md#tr-su-21)

**Code:** `lib/project-team.mjs`, `agents/specification/agent/channels/slack.ts setup handlers`

### T-ST-02

**Claiming a setup is not tied to its thread** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#390). The setup is claimed by its thread; same retest as T-BR-01.

claimSetup picks the setup by who started it; with two setups by the same person in the creating state, the wrong one could be claimed.

**Task:** Fixed together with T-BR-01 (claim by thread).

**Transitions:** [TR-SU-22](checklists/setup.md#tr-su-22)

**Code:** `lib/platform-store.mjs claimSetup`

### T-ST-03

**An old card can move a setup back a step** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Handlers set the step without checking the step the setup is at, so a click on a stale or duplicate card (for example after a double post) moves the setup backwards.

**Task:** Move steps only from the expected step (as Create project already does).

**Transitions:** [TR-SU-08](checklists/setup.md#tr-su-08), [TR-SU-12](checklists/setup.md#tr-su-12), [TR-SU-17](checklists/setup.md#tr-su-17)

**Code:** `agents/specification/agent/channels/slack.ts setup handlers`, `lib/platform-store.mjs moveSetup`

### T-ST-04

**Setups left open never expire** · P3 · polish · confidence: observed · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

Two setups have been open at step 2 since 7 Dec (E-15). A setup that could not be started can leave a row behind.

**Task:** Expire open setups after the period D-08 sets, saying so in their thread.

**Waits on:** [D-08](decisions.md#d-08) When does an abandoned setup expire?

**Transitions:** [TR-SU-01](checklists/setup.md#tr-su-01)

**Code:** `lib/phase-watch.mjs`, `lib/platform-store.mjs`

### T-ST-05

**The older UI/UX Start branch is still reachable** · P3 · polish · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

A pre-#369 path that starts the UI/UX step directly from a button is still wired.

**Task:** Remove it, or route it to the setup flow.

**Code:** `agents/specification/agent/channels/slack.ts`

### T-ST-07

**The design's provenance record is not part of the recorded baseline** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

The baseline records the hash of docs/uiux-design.md only. Release compares Figma with docs/figma/provenance.json, which could be edited after approval without being noticed.

**Task:** Include provenance.json in the uiux baseline.

**Transitions:** [TR-DS-32](checklists/design.md#tr-ds-32), [TR-RL-01](checklists/release.md#tr-rl-01)

**Code:** `lib/gate-chain.mjs (baseline)`, `lib/uiux-release.mjs`

## Visibility and monitoring

### T-MO-01

**The project's channel line does not follow the design step** · P3 · polish · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Fixed and verified live (#401). #386 retest, 9 Dec 13:45–13:50 UTC: the channel message said 'UI/UX design · waiting for approval' for the design card, 'sent back for revision' during a revision, and waiting again for the new card.

While the designer works and when the card is posted, the channel line still says the project was created.

**Task:** Update the channel line on design start, stop and card.

**Transitions:** [TR-DS-01](checklists/design.md#tr-ds-01), [TR-DS-18](checklists/design.md#tr-ds-18)

**Code:** `lib/project-line.mjs`, `lib/design-runs.mjs`

### T-MO-02

**A gate-chain step that failed is shown as done** · P1 · before wider use · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

If starting the next agent fails after the recording, the status reads as finished; nobody is told Release did not start.

**Task:** Report a failed hop in the thread and retry it from the phase watch.

**Transitions:** [TR-DS-32](checklists/design.md#tr-ds-32)

**Code:** `lib/gate-chain.mjs`

## Waits on an owner decision

### T-DC-03

**Automatic send-back after a failed check is not suited to design cards** · P2 · should fix · confidence: inference · effort S

**Status, 9 Dec 2026, 15:00 UTC:** Open.

When a mandatory check fails, the card is sent back automatically (twice). For a design the only check is the repository layout, which the designer cannot fix.

**Task:** Per D-10: turn automatic send-back off for UI/UX design cards, or make it a platform alert.

**Waits on:** [D-10](decisions.md#d-10) Automatic send-back on a failed check, for design cards

**Transitions:** [TR-DS-24](checklists/design.md#tr-ds-24)

**Code:** `lib/readiness-watch.mjs`
