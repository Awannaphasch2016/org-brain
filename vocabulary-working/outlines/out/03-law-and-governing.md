# 3. Law and governing

- Poles: the rule | the ruler
- Question: Who may decide what, and what binds everyone once it is decided?
- Opening quote: "a rule fixed in advance cannot be tuned afterwards to produce a wanted answer" | karant/.claude/skills/palad/SKILL.md:187-188
- After reading: A reader can say, for any act or rule in Org Brain, who was allowed to decide it, what made it binding, which of two rules that disagree wins, and how it would be changed, set aside or ended.
- Uses words from: 0, 1, 2
- Parts: One, Who may decide (3.1 to 3.6); Two, Deciding (3.7 to 3.17); Three, What binds (3.18 to 3.23); Four, Changing and ending (3.24 to 3.30)

## Sections

### 3.1 Every act is done for a person who answers for it
- Asks: When a program acts, who is asked to answer for it?
- Situation: An AI agent named Hugo approves a change that turns out badly. Asked to answer for it, Hugo can explain, but it has no job, no name and nothing else that could be taken from it.
- Structure: An AI agent can fill every place a person fills except one: it cannot answer for an outcome. So every act names the person for whom it was done, and every question and appeal about the act ends with that person.
- Arrives at: person of record (existing; from Org Brain; Karant calls it the principal, borrowed from the law of agency)
- Ideas: b03-038, b03-053, b03-033
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:402-411; karant/docs/record/gaps.jsonl:113; karant/docs/record/coordination-patterns-2026-0901.md:30-38; org-brain/books/1-identity-and-record.md:67-71
- Analogy: "trust is a property of the *cage*, not the member" | karant/docs/record/coordination-patterns-2026-0901.md:38
- State: part: an acted-for record already names "the person of record", and an account key says whom its user acts for; the word principal is new, and today the Identity entry lists it under Avoid
- Links: 1.12 (person); 1.13 (identity); 1.16 (statement: Book 1 ends by handing this question to Book 3); 3.6; 3.22; 3.29; feeds 9.26 and 16.2
- Leans on: person (1.12); done (4.20)

### 3.2 Being recognised is not being allowed
- Asks: Once it is known who someone is, what says they may do this?
- Situation: A member taps Approve in a chat app; the system knows for certain who tapped, yet nobody ever named this member to decide this step. Elsewhere a second way in is added, and someone assumes it lets them do what the first refused.
- Structure: Who acted and whether they may are two questions, and the second is answered only by a record that gave the right, which every allowed act names. The way a request came in, or a choice the reader made on a screen, adds nothing; the place a request was made settles only which organization's records are read.
- Arrives at: authority record (existing; from Org Brain)
- Ideas: b03-233, b03-024, b03-071, b03-190
- Gaps: E1
- Sources: karant/docs/record/telegram-recon-2026-0906.md:142; karant/docs/adr/0006-one-door.md:50; org-brain/GLOSSARY.md:93-96; org-brain/knowledge/decisions/CD-041.md:15
- Analogy: none
- State: built: `mayDecide` in `lib/authority.mjs` is the one place that answers whether someone may, and each allowed answer names in `via` the record that gave the right, kept in table `authority_records` (`lib/platform-schema.mjs`); tests "role ladder: each role × each action is allowed or refused as the rules say, and names its record" and "no other module decides authority on its own" (`tests/authority.test.mjs`), "no setting makes organisation admins decide gates: one authorisation model (owner, 19 Dec 2026)" and "nothing crosses from one organisation to the other" (`tests/authorization.test.mjs`). The entry is the authority record; "authority" itself is a plain word for what such a record gives.
- Links: 1.13 (identity); 1.14 (the ways one is recognised); 3.3; 3.4; feeds 12.22
- Leans on: record (1.1); request (4.1); organization (7.1); step (7.7)

### 3.3 Nothing named means nobody may
- Asks: How does anyone come to have authority, and what if nobody was given it?
- Situation: A step of a project has no approver named, and an admin assumes they may approve it anyway. Elsewhere a person gave a helper "everything" months ago and has since lost half of their own rights.
- Structure: A person gives part of their own authority to another by a written act that names each thing given: one gives only what one has at that moment, never "everything", and the receiver cannot pass it on. Where nothing is named, where the check cannot be made, or where the giving was only spoken or was changed afterwards, the answer is no; widening is never a setting but a new grant with its own decision.
- Arrives at: grant (new; from Org Brain, in its own sense: what a person gives to another out of their own authority; its rules borrowed from delegated authority in public finance, HM Treasury's "Managing Public Money", by way of Karant)
- Ideas: b03-158, b03-209, b03-191, b03-193, b03-210, b03-211, b03-034, b03-229, b03-078
- Gaps: E1
- Sources: org-brain/docs/agent-delegation.md:13; org-brain/knowledge/decisions/CD-045.md:23; org-brain/knowledge/decisions/CD-039.md:35; karant/docs/record/rnd-budget-recon-2026-0920.md:302-310
- Analogy: none
- State: built, for the one grant Org Brain has, a person's to their own delegate agent: table `agent_grants` and `grantDecisions` in `lib/agent-delegation.mjs`; tests "a person can delegate only decisions they may take themselves", "there is no everything grant: '*' and everything are refused, all eligible actions are granted, an ineligible one is refused", "each use is still checked against the person: a person who loses their role stops their delegate agent" and "a run can be narrowed when it starts, never widened" (`tests/agent-delegation.test.mjs`), "fail-closed: a step nobody is named for is decided by nobody, the owner included" (`tests/member-gate-approvals.test.mjs`), "when the check cannot be made, the answer is no" (`tests/authorization.test.mjs`). The one exception: without the database the owner alone decides (`decideWithoutDatabase`, `lib/authority.mjs`).
- Links: 3.2; 3.4; 3.29; feeds 12.10 (when a check cannot decide, it refuses) and 14.7
- Leans on: given (0.16); person (1.12); check (2.8); decision (3.7); setting (5.11); project (7.3); step (7.7)

### 3.4 Each further layer can only take away
- Asks: When several things bear on what one may do, how do they combine?
- Situation: A delegate agent sends a note with its request claiming a wider scope than it was given. Elsewhere a person is named to approve a step that their role is not eligible for, and two limits of different size cover one purchase.
- Structure: Authority narrows in layers (the role, membership of the project, being named for the step) that combine with "and", never "or", so the role is the ceiling and the lowest limit applies. A setting, a switch or anything an actor writes about itself can take authority away and never add any, and what one may do is given separately from what one may see.
- Arrives at: role (new; from Org Brain)
- Ideas: b03-054, b03-192, b03-070, b03-027, b03-228, b03-159, b03-066, b03-064
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-046.md:22; karant/docs/record/gaps.jsonl:303; org-brain/docs/agent-delegation.md:24; karant/docs/spec/RUNNER.md:183
- Analogy: "a forged GUC costs its forger access and cannot buy any" | karant/docs/spec/RUNNER.md:183
- State: part: the three layers, the stop switch and the narrowing of one run are built; the lowest-limit rule is not, because Org Brain has no limits by amount
- Links: 3.3; 3.29; feeds 12.10 and 12.22 (how a ceiling is made to stand is Book 12's)
- Leans on: given (0.16); person (1.12); scope (2.2); note (2.26); delegate agent (3.6); request (4.1); setting (5.11); project (7.3); step (7.7)

### 3.5 What may be done is written down once, and not by the one who does it
- Asks: Where is it written what a kind of act needs, and who answers for it?
- Situation: An AI agent is given a job and takes whatever tools and however many turns it thinks it needs. Afterwards nobody can say what it was allowed, or who answers for clearing up.
- Structure: Each kind of controlled act is described once, in four parts read together: authority, responsibility (the person who answers), access and execution. The description is written by whoever sets up the work, never by the doer; it limits what the doer can reach, not how it reasons; and each time the act is taken a record with the same four parts is written.
- Arrives at: control record (existing; from Org Brain)
- Ideas: b03-162, b03-169, b03-252, b03-194, b03-147
- Gaps: none
- Sources: org-brain/GLOSSARY.md:73-76; org-brain/docs/agent-ownership.md:3; org-brain/knowledge/decisions/CD-059.md:21; ss-automation/docs/guides/speculative-pruning.md:230 (the confirmed place of b03-147)
- Analogy: none
- State: part: built as a pilot for the acts a delegate agent can be given; other controlled acts have no control record yet
- Links: 3.2; 3.6; feeds 5.15 (keys) and 5.16 (walls first, doors one at a time)
- Leans on: given (0.16); record (1.1); person (1.12); reach (2.10); doer (4.6); done (4.20)

### 3.6 The one who rules and the hand that acts are both written down
- Asks: When one acts for another, whose act is it, and how can a reader tell?
- Situation: An email goes out in the owner's name, written and sent by an AI agent. The reader cannot tell whose words they are, and when it proves wrong nobody can say whether the owner ruled on it or only lent a name.
- Structure: One act can have two parties, the principal who ruled and the hand that carried it out on credentials that are not its own authority; the act counts as the principal's and the hand is always named in it. Authority enters once, where the principal gives it; what is handed over is the judging, not an order to say yes; a hand that is an AI agent gives its reason with every decision and the reason is kept, while a reason a person typed is not; and the hand may be a person, an AI agent or a plain program, which rules written for persons do not reach unless they say so.
- Arrives at: acted-for record (existing; from Org Brain; the two-party rule borrowed from the scribal and legal tradition of signature by amanuensis, by way of Karant, whose word amanuensis is recorded and not taken)
- Ideas: b03-005, b03-156, b03-026, b03-057, b03-149, b03-215, b02-288
- Gaps: E2
- Sources: karant/CONTEXT.md:485-508; org-brain/GLOSSARY.md:78-81; org-brain/docs/agent-delegation.md:66-72; ss-automation/docs/guides/two-layer-drive-api.md:158 (the confirmed place of b03-149)
- Analogy: "a signature made by another's hand at the signer's direction is the signer's own signature" | karant/CONTEXT.md:496-497
- State: part: the acted-for record names who acted and for whom, and a delegate agent's decision is signed as its person's with the delegate agent named; a rule that every outward act names its hand is not stated for all acts
- Links: 1.13 (identity); 1.14 (who it was is known in three ways); 3.1; 3.3; 3.5; feeds 6.28 (where a text came from decides whether it instructs)
- Leans on: person (1.12); reach (2.10); decision (3.7); rule (3.18)

### 3.7 A choice counts only from the one who may make it
- Asks: What makes a choice a decision and not an opinion?
- Situation: Two people type the same final figure into one thread. One was named to decide it and the other was not, and the work goes ahead on the figure of the one who was not.
- Structure: A decision is a recorded choice that changes what happens next, made by one with the authority for it, on the open item it belongs to; the same words from anyone else are input. Decisions come in kinds, each tied to the place that asks for it, "no decision is owed here" is a value on that list and not a way round it, and only what lies beyond a worker's own authority goes up.
- Arrives at: decision (existing; from Org Brain)
- Ideas: b03-171, b03-170, b03-164, b03-022, b03-023, b03-175
- Gaps: none
- Sources: org-brain/docs/state-transitions/iso-slack-state-transitions.md:371; org-brain/GLOSSARY.md:263-266; karant/CLAUDE.md:148; karant/docs/agents/routing-tables.md:43
- Analogy: none
- State: part: decisions are recorded with who made them, in five kinds, and listed from `audit_events` (`DECISION_ACTIONS` in `lib/web-decisions.mjs`), and only one whom `mayDecide` allows can make one (`lib/authority.mjs`); nothing carries "no decision is owed here" as a value, ties each kind to the place that asks for it, or sends up only what lies beyond a worker's own authority; Karant's six kinds are not taken.
- Links: 1.1 (record: a decision is the thing done, not a word about it); 1.16; 3.2; feeds 4.17 (acceptance)
- Leans on: ask (4.12); value (10.1)

### 3.8 Anyone may propose, and a proposal changes nothing
- Asks: What is the standing of a suggestion, a score or a vote?
- Situation: Three AI agents review a draft, agree it is good and score it nine out of ten, and it is released on that. Elsewhere a model suggests a delivery date, and a week later the schedule is built on it as if someone had agreed.
- Structure: A proposal counts, quotes, lays out the options and recommends, and it changes nothing until one who may decide accepts it; a score, a machine's review, agreement among AI agents and a model's suggestion are all of this kind, and the model's suggestion ranks lowest. A proposal fit to decide on says what is being decided, sets each option against what already binds, states what each option gives up, its own cost and the cost of waiting, and lists its questions in the order in which each unblocks the next.
- Arrives at: proposal (new; from Org Brain; Karant's name for the document is a raise)
- Ideas: b03-041, b03-042, b03-044, b03-136, b03-045, b03-130, b03-176, b03-129, b03-186, b03-206, b03-037, b03-167, b03-101, b03-018
- Gaps: none
- Sources: karant/docs/record/deltas/workflow-vocabulary/RAISE.md:11-26; org-brain/knowledge/guidelines/precedence-and-conflicts.md:11; org-brain/knowledge/standards/STD-QUA-001.md:12; org-brain/docs/agent-bus/README.md:296 (the confirmed place of b03-167)
- Analogy: none
- State: part: built are the rules that a model's suggestion is the lowest source and that a score never replaces a person's decision; the form of a proposal is Karant's practice and is asked for here only in the reporting standard
- Links: 2.7 (evidence); 3.7; 3.14; 3.20; feeds 6.24 (a question to a person), 8.11 (score), 10.2 (what a choice gives up) and 15.9
- Leans on: delivery (7.12); score (8.11); cost (10.3)

### 3.9 No one decides on their own work
- Asks: Why can the one who made a thing not be the one who passes it?
- Situation: One AI agent starts a piece of work, writes the report on it and marks it approved, and the report is glowing. Elsewhere the engine that stops a run to wait for a person is also able to mark the wait as answered.
- Structure: Making, checking, telling and deciding are four powers, and one party with two of them is a fault that has been seen; the cure for a party judging itself is that no party is strong enough to dominate. So the adviser does not carry out, the one who reasons does not keep the keys, the engine that waits does not own what it waits for, and the place of the one whose choice counts has a name of its own.
- Arrives at: decider (new; from Org Brain, where it is already a position word; the idea borrowed from separation of duties in accounting and audit)
- Ideas: b03-036, b03-051, b03-052, b03-058, b03-069, b03-141, b03-219
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:111-117; karant/docs/record/gaps.jsonl:83; karant/docs/record/gaps.jsonl:100; karant/docs/record/infra-toolbox-recon-2026-0912.md:64
- Analogy: "today the orchestrator wore launcher+narrator" | karant/docs/record/coordination-patterns-2026-0901.md:117
- State: part: built are a writer with a different verifier, and the rule that a platform agent never approves its own change to the guidelines; the four powers as one stated list are not. The second pass takes no entry here: "decider" stays a position word of the entry form, and the arrangement is named in 14.8
- Links: 2.14 (independence: the one who made it cannot say it is right); 3.7; 3.8; feeds 8.10, 14.7 and 14.8 (separation of duties, which Book 14 defines)
- Leans on: person (1.12); run (4.7); report (6.26)

### 3.10 Some decisions are never handed over
- Asks: Which decisions stay with a person whatever was granted?
- Situation: A delegate agent with a wide grant reaches a step that removes something many others share. On another day it meets a third party's test for humans and could pass it, or plays both sides of an exchange meant to draw out what a person thinks.
- Structure: Some kinds of act stay with a person whatever was granted and whatever the amount: the new, the contested, the far-reaching, the removal of a shared thing, the ruling that something is dead and not merely unreached. A stand-in may use permissions but may not originate a binding judgment or play the person's side; a barrier a third party put up for humans is that party's stated no; and a change to an AI agent's own setup is offered by the AI agent and carried out by the person.
- Arrives at: decided by a person only (existing; from Org Brain)
- Ideas: b03-227, b03-014, b03-224, b03-217, b03-047, b03-046, b03-086, b03-112
- Gaps: none
- Sources: org-brain/GLOSSARY.md:68-71; karant/docs/record/rnd-budget-recon-2026-0920.md:305; karant/docs/record/phantom-roster-2026-0901.md:6; karant/docs/record/browser-control-recon-2026-0905.md:21
- Analogy: "a phantom may exercise permissions but never originate binding judgment" | karant/docs/record/phantom-roster-2026-0901.md:6-7
- State: part: the mark on one step of a project is built; a class of acts that no grant can cover, and the rule for a third party's barrier, are not stated in Org Brain
- Links: 3.3; 3.6; 3.16; feeds 14.7 and 16.2
- Leans on: person (1.12); reach (2.10); grant (3.3); delegate agent (3.6); decision (3.7); binding (6.16); step (7.7)

### 3.11 An approval is of one exact version
- Asks: What exactly has been approved when someone presses Approve?
- Situation: An approver reads one version and presses Approve, but a newer version arrived in between and is merged under an approval nobody gave it. Elsewhere Approve is pressed, a status changes, and nothing is ever sent.
- Structure: An approval is a decision that one exact version may go forward: it is given only by oneself, it is refused or returned if the thing moved, and a material edit removes every approval already given. Approving a report is not accepting the work it reports on, approving and carrying out are two events, and the approved version is frozen from then on.
- Arrives at: approval (new; from Org Brain)
- Ideas: b03-203, b03-017, b03-031, b03-204, b03-250, b03-208
- Gaps: none
- Sources: org-brain/knowledge/standards/STD-GOV-002.md:12; org-brain/.claude/skills/gate-reviewer/SKILL.md:56; karant/docs/agents/issue-labels.md:55-59; org-brain/knowledge/standards/STD-GOV-003.md:12
- Analogy: none
- State: built: approvals are counted for one commit only, so a new commit leaves none standing (`approvalsOn` in `lib/slack-gate.mjs`); the merge is of that commit or is refused (tests "merge is refused when the head SHA moved after approval" and "merge sends sha=headSha and merge_method=merge for a verified decision", `tests/merge-guard.test.mjs`); approving and carrying out are two rows (`acted_for_records.kind`: decision, effect, `lib/platform-schema.mjs`); the approved version is frozen (`recordBaseline` in `lib/baseline.mjs`, `tests/change-control.test.mjs`). A delegate agent may approve under a grant, recorded as the person's own; "approving a report is not accepting the work" is a distinction no check holds.
- Links: 1.8 (what cannot change is named by what it contains); 3.7; 3.12; 3.26 (what follows from "frozen"); feeds 4.17 (acceptance), 7.4 (the frozen terms of a project) and 8.9 (which takes another word for its sense)
- Leans on: given (0.16); event (1.2); status (1.9); decision (3.7); report (6.26)

### 3.12 A yes covers what was shown, in the words that were shown
- Asks: How far does a yes reach?
- Situation: A person clicks to let a tool write to a repository, and the click is later read as approval of the document the tool wrote. Another person picks option B from a list, where B was an AI agent's rewording of their idea and not what they meant.
- Structure: Consent is to specific words or one specific act at one moment: changed words need new consent, it is recorded in the same act as what it allows with the version of the text shown, and it is never withdrawn (what it allowed is revoked instead). A yes to a route is not a yes to each step, a yes to an act is not approval of content, outward acts are consented to one at a time, an option put to a person keeps their own words, and reading a person's sessions needs their consent.
- Arrives at: consent (new; from Karant; a word of law, used in its plain legal sense)
- Ideas: b03-072, b03-187, b03-007, b03-010, b03-008, b03-225
- Gaps: none
- Sources: karant/docs/spec/RUNNER.md:498-508; org-brain/knowledge/guidelines/precedence-and-conflicts.md:32; karant/.claude/skills/before-after/SKILL.md:29-32; karant/.claude/skills/before-after/SKILL.md:135
- Analogy: "an option carrying the agent's interpretation launders misalignment into consent" | karant/.claude/skills/before-after/SKILL.md:31-32
- State: part: built is the rule that consent to a tool's write is not approval of the document; keeping the version of the text a person agreed to is planned
- Links: 3.11; 3.14; feeds 6.24, 6.25 (an answer is recorded with its question) and 15.9
- Leans on: person (1.12); reach (2.10); approval (3.11); session (5.8); step (7.7); reading (8.1); route (15.1)

### 3.13 A no is a decision, and it is kept with its reason
- Asks: What is owed when the answer is no?
- Situation: The same request is filed for the third time, because each earlier no was said in a comment that is now lost. Elsewhere a reviewer answers "partly yes", and the work is neither accepted nor sent anywhere.
- Structure: A refusal is a decision, kept with a reason that will still be true later and filed under what was asked for, so the next asker finds it; "not now" is a deferral and is not one. A no that is partly a yes shows the thing asked for was cut wrongly and is split, and while one who is entitled gets the reason, an outsider gets one identical answer for every kind of no.
- Arrives at: refusal (new; from Karant)
- Ideas: b03-004, b03-011, b03-083
- Gaps: E9
- Sources: karant/.claude/skills/triage/OUT-OF-SCOPE.md:60-68; karant/.claude/skills/palad/SKILL.md:134; karant/docs/spec/SPRINTS.md:3666; org-brain/GLOSSARY.md:79
- Analogy: "Not a fourth route — evidence the unit was **carved wrong**." | karant/.claude/skills/palad/SKILL.md:134-135
- State: part: every refused controlled act writes an acted-for record, and a rejection carries its reason; keeping refusals under what was asked for is not built, and sending work on by the kind of reason is planned for Book 4
- Links: 3.7; 3.11; feeds 4.18 (which links to refusal here and adds where the work goes next)
- Leans on: decision (3.7); request (4.1)

### 3.14 Not yet answered is not a yes
- Asks: What happens to a question nobody has answered?
- Situation: A person is sent seven questions, each with a suggested answer and a note that any left unanswered take the suggestion. They want to answer three, cannot do so without silently accepting the other four, and so answer none.
- Structure: A default is the usual answer offered as a proposal; it becomes a decision only when a named person confirms it, one default at a time, and "not yet answered" and "took the default" are two different states of which the second is an act. Work may build on a default that is marked as proposed, a spoken "your call" lets the recommendation stand, and the record always shows whether an answer was chosen or fell out by default.
- Arrives at: default (new; from Org Brain)
- Ideas: b03-184, b03-205, b03-177, b03-155, b03-236
- Gaps: C8
- Sources: karant/preferences/decision-briefs.md:26-45; org-brain/knowledge/standards/STD-GOV-005.md:12; org-brain/knowledge/decisions/CD-009.md:13; org-brain/harness/instructions/karant-team.md:19
- Analogy: none
- State: part: a default as a proposal, confirmed one by one, is built; the two states (not yet answered, took the default) are planned, since a card today is open, decided or replaced
- Links: 1.10 (unknown); 2.10 (nothing there, zero and "could not look" are three answers); 3.8; 3.12; 3.19; feeds 6.25
- Leans on: record (1.1); person (1.12); note (2.26); decision (3.7); proposal (3.8)

### 3.15 How many must say yes is settled before anyone does
- Asks: When several may decide, or a number decides, what counts as a yes?
- Situation: Three approvers are named; two approve, one is away, and someone says two is surely enough. Elsewhere work is released automatically above a score of 0.8, and nobody can say who chose 0.8.
- Structure: A threshold is the count or level at which a decision counts (all approvers or any one, a score, an amount, a degree of confidence), fixed together with the criteria before anyone knows how the work will turn out. It is set for each kind of act by the cost of being wrong, kept apart from the judgments it is applied to so it can change without asking again, never left buried in code where nobody signed it, and an answer of unknown or below the level goes to a person.
- Arrives at: threshold (new; coined; the idea borrowed from delegated signing limits, which Karant names among its authority patterns; one entry for three uses, to which 8.12 and 11.9 link)
- Ideas: b03-032, b03-001, b03-013, b03-231, b03-256, b03-235, b03-254
- Gaps: E4
- Sources: org-brain/knowledge/decisions/CD-045.md:25; karant/.claude/skills/palad/SKILL.md:183-190; karant/docs/record/speed-to-lead-mapping-2026-0907.md:79; karant/docs/record/typesafe-smart-software-recon-2026-0920.md:340
- Analogy: "Three constants nobody signed" | karant/docs/record/speed-to-lead-mapping-2026-0907.md:79
- State: part: "all of them must approve, or any one is enough" is built; a threshold set per kind of act for a score or a degree of confidence is planned
- Links: 2.11 (what would count is written before the run); 3.7; 3.11; 3.17; feeds 4.17, 8.12 (the line at which a score becomes a verdict), 11.9 (how sure before acting) and 14.7
- Leans on: level (0.19); unknown (1.10); person (1.12); confidence (2.19); decision (3.7); score (8.11); cost (10.3)

### 3.16 Work waits in one place for the decision it needs
- Asks: Where is a decision asked for, and what makes the asking real?
- Situation: A phase agent posts "please review when you can" in a busy channel and carries on; nothing records that an answer was owed, and three weeks later the work is live. In another team every small step has a sign-off, and the approver clicks through forty without reading.
- Structure: A gate is the point where work stops until a decision is recorded; a message that records no answer and never asks again is not one, and a gate that costs too much to examine turns into a formality without ever saying so, which is why one gate where the organization commits itself outward is worth more than many in between. Open questions name the gate they are due by and it refuses approval while they are open, the reason a gate asks is worked out from what can be observed and not reported by the one who would sooner go on, and doubt has three outcomes (stop now, write it down for the next gate, go on) so that stopping keeps its meaning.
- Arrives at: gate (new; from Karant and Org Brain; coined in Karant, which warns that it is not the "gateway" of process modelling)
- Ideas: b03-039, b03-172, b03-207, b03-234, b03-216, b03-050, b03-124, b03-251, b03-003, b03-223
- Gaps: W9
- Sources: karant/docs/record/speed-to-lead-mapping-2026-0907.md:82; karant/docs/record/coordination-patterns-2026-0901.md:458-462; karant/docs/record/agent-ui-recon-2026-0920.md:153-157; org-brain/docs/state-transitions/iso-slack-state-transitions.md:308
- Analogy: "A gate whose examination cost is high degrades into a rubber stamp without ever reporting that it did." | karant/docs/record/agent-ui-recon-2026-0920.md:155-157
- State: part: cards at a gate (table `gate_cards`), and open questions that name the gate they are due by and stop its Approve, are built (`lib/open-items.mjs`; tests "an Approve is refused, and nothing recorded, while an item due by the gate is open", `tests/open-items.test.mjs`, and "a gate does not open while an open blocking obligation is due by it; nothing is commented, merged or recorded", `tests/obligations.test.mjs`); working out why a gate asks from what can be observed, and the three outcomes of doubt, are not built. Org Brain has a gate for each step; "one gate, where the organization commits outward" is Karant's finding and is not how Org Brain works.
- Links: 3.7; 3.10; 3.11; 3.17; feeds 4.5 (obligation), 4.14 (stop reason), 7.7 (a step has one gate), 12.22 (what keeps a gate shut; links to gate here) and 12.23 (a stop owed to a person)
- Leans on: record (1.1); decision (3.7); approval (3.11); ask (4.12); message (6.1); channel (6.6); organization (7.1); step (7.7); phase agent (7.7); reading (8.1); cost (10.3)

### 3.17 How much is asked depends on what is at stake
- Asks: Must every decision get the same weight of checking?
- Situation: Every change, from a spelling fix to a change of the database, must pass the same full review. Within a month reviews are skimmed, and the one change that could not be undone gets the same glance as the spelling fix.
- Structure: Before work starts a decision is put in one of a few classes, read from a table of impact, whether it can be undone, reach, duration and who is affected, so that the sorting is mechanical. The class fixes how much is asked: check and block, check and record a debt that the person then decides on, or no check; in the same way findings carry a severity of which only the top one stops the work, and the strength of a person's gate follows the risk.
- Arrives at: none (links to threshold, 3.15)
- Ideas: b03-125, b03-126, b03-115, b03-099, b03-142, b03-255
- Gaps: none
- Sources: ss-automation/.claude/diagrams/thinking-process-architecture.md:414; ss-automation/.claude/evolution/2026-01-04-principle-first-architecture-complete.md:160-185; ss-automation/.claude/commands/check-principles.md:156-171; ss-automation/docs/linkedin/IMPLEMENTATION_STATUS.md:239
- Analogy: none
- State: planned (Org Brain has no classes of decision, so no rule, record or check would treat "tier" differently and the word gets no entry; the nearest built things are an obligation that does or does not block its gate, and a grader's three verdicts)
- Links: 3.15; 3.16; 3.28; feeds 10.4 (a step that cannot be taken back is dear), 10.25, 12.6 and 12.19 (when a check fires)
- Leans on: record (1.1); person (1.12); check (2.8); reach (2.10); decision (3.7); gate (3.16)

### 3.18 A rule decides every case of a kind before it arises
- Asks: What is a rule, and when should one be written?
- Situation: A release fails in the night, and the person on duty must decide under pressure whether to undo it; last month someone else decided the other way in the same case. Elsewhere an AI agent comes back from a reset, reads a loosely worded instruction another way, and the night's work stalls by chance.
- Structure: A rule is a decision made in advance for every case of a kind; it says what is done and not what is hoped, and it is written only when a real case needs it. Its reason is found by imagining it gone and listing what fails, it is tested from both sides (what it wrongly allows, what it wrongly forbids), it must reach everyone it governs, and a set of rules is a different kind of thing from the one who follows it: it is loaded into each and restated by none.
- Arrives at: rule (new; from Org Brain)
- Ideas: b03-029, b03-196, b03-113, b03-116, b03-200, b03-230, b03-059, b03-244, b03-179, b03-259
- Gaps: none
- Sources: karant/docs/agents/changework.md:17; org-brain/knowledge/decisions/CD-066.md:21; ss-automation/.claude/commands/runbook.md:329-341; ss-automation/docs/tmp/COMPLIANCE_RULES_ANALYSIS.md:5 and :152 (the confirmed places of b03-259)
- Analogy: "a rule with no check is a record wearing a rule's clothes" | karant/docs/agents/storage.md:23-24
- State: part: a rule is a knowledge record whose mechanism and grade are checked (`scripts/check-knowledge.mjs`), and approved standards are packaged into every phase agent's sandbox instead of being restated (`pnpm prepare:knowledge`, `knowledge/README.md`); nothing checks that a rule was written for a real case, that its reason was found by imagining it gone, or that it was tested from both sides (the one two-sided suite, `tests/ob-scenarios.mjs`, is for commands).
- Links: 3.7; 3.19; 3.20; feeds 12.1 (knowing a rule is not applying it), 12.2 and 12.3 (an instruction binds only where it is loaded): what makes a rule stand when it is broken is left to Book 12
- Leans on: person (1.12); reach (2.10); decision (3.7); done (4.20)

### 3.19 Rules differ in who may set them aside
- Asks: Are all rules equally binding?
- Situation: A customer's brief says approvals may be skipped to save time, and a phase agent, meaning to follow the brief, skips them. Elsewhere every new project is asked a question that all earlier projects answered the same way.
- Structure: Every rule belongs to one class, and the class says who may set it aside: a standard binds every project and only the owner sets it aside, a default is the usual answer and a project may override it on the record, and advice from past work binds nobody. Beside its class a rule says whether it is about how work is done or what a product must contain, where it applies now, later or not at all and why, and who answers for it; what changes often is kept in a checklist so the rule itself can stay still.
- Arrives at: standard (new; from Org Brain)
- Ideas: b03-180, b03-181, b03-132, b03-133, b03-247, b03-094
- Gaps: A10 (only the remark that a rule here has no kind and no scope)
- Sources: org-brain/knowledge/README.md:5-14; org-brain/harness/README.md:186-214; ss-automation/.claude/principles/README.md:43; ss-automation/.claude/analyses/2026-01-03-entity-identification-principle-analysis.md:352 (the confirmed place of b03-094)
- Analogy: none
- State: part: the classes, the two kinds of requirement and the failing build for a requirement nobody answers for are built; a mark on each rule saying where it applies is planned
- Links: 2.28 (knowledge is kept apart from what happened); 3.14; 3.18; 3.21; 3.28; feeds 7.5 (requirement) and 7.10
- Leans on: record (1.1); approval (3.11); default (3.14); rule (3.18); done (4.20); binding (6.16); brief (6.19); project (7.3); phase agent (7.7)

### 3.20 A proposal binds only after a decision promotes it
- Asks: How does something learned or agreed in talk become binding?
- Situation: In a long session the owner and an AI agent agree that a certain check must always run first. The session ends, the next AI agent has never heard of it, and the mistake returns.
- Structure: What was agreed in talk depends on someone's memory until one who may decide turns it into rule text, and that act is to promote. The road has stages (practice, a pattern drawn out with its cases counted, a test that it is new and at the right level, then the text, entering with the failure that forced it); a pattern drawn out and never promoted is itself a finding, and until promotion the wording is a draft that is loaded into no one.
- Arrives at: promote (new; from Org Brain, where "the owner promotes" a proposed lesson; Karant's word for the act, armor, a house metaphor set against security's "hardening", is recorded as the word it was borrowed past)
- Ideas: b03-119, b03-120, b03-103, b03-238, b03-093, b03-182
- Gaps: E6
- Sources: org-brain/knowledge/decisions/CD-014.md:13; org-brain/knowledge/README.md:14; karant/CONTEXT.md:682-710; ss-automation/.claude/analyses/2026-01-03-entity-configuration-intention-analysis.md:276 (the confirmed place of b03-093)
- Analogy: ""Armored" is the difference between a lesson and a law." | karant/CONTEXT.md:702
- State: part: built are promotion by the owner's merge and the rule that draft wording reaches no phase agent; the staged road with counted cases is SS Automation's practice and is planned
- Links: 2.26 (note); 2.27 (graduation: the path of a note into knowledge, of which promoting is the last, binding act); 3.7; 3.8; 3.18; feeds 9.26, 12.26, 13.14 and 15.8
- Leans on: level (0.19); check (2.8); decision (3.7); proposal (3.8); rule (3.18); run (4.7); session (5.8); binding (6.16); memory (11.5); pattern (14.1)

### 3.21 When two rules apply, the winner was named beforehand
- Asks: Which rule wins when two disagree?
- Situation: One approved standard says only the pinned approver's click counts at a gate; another says the people named for the phase decide. Both are in force, neither replaces the other, and an AI agent has to act today.
- Structure: The order among sources is declared before any conflict (the project's baseline, then its approved decisions, then approved company knowledge, then a model's suggestion), a later source never overrides an earlier one, a minimum may be strengthened and never relaxed, and company standards stand outside the order with nothing in it above them. Equals that disagree are a contradiction, reported and never merged: the one who meets the conflict records it, passes it up and keeps to the standard meanwhile, and the settlement is written in the losing text beside the argument it overrules.
- Arrives at: none (links to contradiction, 2.21)
- Ideas: b03-185, b03-201, b03-212, b03-221, b03-134, b03-189, b03-055
- Gaps: F6
- Sources: org-brain/knowledge/guidelines/precedence-and-conflicts.md:6-19; org-brain/knowledge/standards/STD-GOV-009.md:12; karant/docs/record/issue-18-diagnosis.md:402-408; org-brain/knowledge/standards/STD-GOV-001.md:12 with org-brain/knowledge/standards/STD-SEC-003.md:12
- Analogy: "enforcement bodies don't author intent" | karant/docs/record/gaps.jsonl:306
- State: part: the order is declared in text for the sources of a project and nothing applies it; the general statement for any two rules is planned (the gap list says to state the order already there and add no mechanism). The order is said in plain words, and the disagreement itself is the contradiction of 2.21
- Links: 2.21 (contradiction); 3.11 (baseline); 3.19; 3.22; 3.28; feeds 12.13 (two copies of a rule are two rules) and 15.15
- Leans on: record (1.1); contradiction (2.21); knowledge (2.28); decision (3.7); baseline (3.11); gate (3.16); rule (3.18); standard (3.19); project (7.3)

### 3.22 On what is so the record wins; on what is wanted the principal does
- Asks: When the person in charge says one thing and the record shows another, which stands?
- Situation: The owner says the test passed; the log of the run says it failed; an AI agent, deferring to rank, reports a pass. On another day a model works out a brand's colours from its style and overrides the colours the customer gave.
- Structure: There are two orders and they must not be mixed: on what is so, the more direct observation wins, so a record of the thing itself outranks any statement about it, the principal's included; on what is wanted, the principal's word wins and no record outranks it, because a record cannot want anything. So a claim from outside about what someone authorized is checked against our own records and never kept as authority, and where a person's stated wish and a worked-out one disagree, the person's wins and the mismatch is said.
- Arrives at: none (connecting section)
- Ideas: b03-118, b03-218, b03-237
- Gaps: C3
- Sources: karant/docs/record/bending-semantic-space.md:241-279; org-brain/books/1-identity-and-record.md:85-99; ss-automation/.claude/domain_packs/brand_style_matching/deduction_rules.yaml:421-426; karant/docs/record/a2a-ecosystem-recon-2026-0917.md:50
- Analogy: "data cannot hold a preference" | karant/docs/record/bending-semantic-space.md:268
- State: planned (stated nowhere in Org Brain as a rule; one case of it is built: a message sent through a chat connector is never an approval at a gate)
- Links: 1.1 (record); 1.16 (statement); 2.3 (a fact is on record); 2.7 (evidence is weighed by how directly it touches the thing, never by who offers it); 3.1; 3.21; 3.23; feeds 6.28 and 6.29
- Leans on: record (1.1); person (1.12); statement (1.16); claim (2.1); observation (2.4); run (4.7); report (6.26); brand (7.14)

### 3.23 A taste is not a rule, and a rule outranks it
- Asks: What is the standing of how a person likes things done?
- Situation: The owner says once that diagrams should have a button to enlarge them. Six weeks later a new AI agent ships diagrams without one: nothing is wrong, it is only worse to use, and the owner has to say it again.
- Structure: A preference is a person's lasting, stated choice about how things look or are done, where breaking it gives something that works but is worse to use, while breaking a rule gives a wrong answer. Rules outrank it and the disagreement is said aloud, it may override a default guard only on the record, a reversal is said in the change, and it must be the person's own statement: an answer becomes a standing one only when the person says so ("always", "never"), and a guessed preference is the guesser's priorities under the person's name.
- Arrives at: preference (new; from Karant)
- Ideas: b03-012, b03-021, b03-019, b07-025
- Gaps: E7
- Sources: karant/preferences/README.md:8-27 and :46-50; ss-automation/.claude/what-if/2025-12-30-consolidate-always-abstracts-sidebyside.md:246; karant/.claude/skills/unslop/references/calibrate.md:115; karant/.claude/skills/work-graph/triage.md:17-20
- Analogy: "launders the agent's priorities into the sponsor's" | karant/.claude/skills/work-graph/triage.md:19-20
- State: planned
- Links: 3.14; 3.21; 3.22; feeds 11.2 (an AI agent's own leaning, called a tendency) and 11.3 (which links to preference here)
- Leans on: record (1.1); person (1.12); statement (1.16); default (3.14); rule (3.18); done (4.20)

### 3.24 A decision is written as it is made, with what it cost and what it turned down
- Asks: What must the record of a decision that makes a rule contain?
- Situation: A year on, someone finds a design choice that looks plainly wrong and reverses it. Two weeks later the trouble that choice had prevented is back, because nobody had written why it was made or what was knowingly given up.
- Structure: A decision that makes or changes a rule gets a record of fixed form, written at the moment of deciding, with the reason written first while it is fresh. It gives the context, the choice, the options turned down and why, the cost accepted, what it leaves undecided and the dated event behind it; and only a choice that is hard to reverse, surprising without its context and a real trade-off earns one.
- Arrives at: decision record (existing; from Org Brain; the form borrowed from the architecture decision record of software practice)
- Ideas: b03-137, b03-138, b03-140, b03-241, b03-074, b03-075, b03-198
- Gaps: none
- Sources: ss-automation/docs/adr/README.md:15-137; org-brain/knowledge/decisions/CD-061.md:23; karant/docs/spec/PHASE-1.md:158; org-brain/.claude/skills/domain-modeling/ADR-FORMAT.md:36
- Analogy: none
- State: part: a decision record is written only through `ob decisions add`, `revise` or `supersede` (`lib/commands/decisions.mjs`), direct edits are refused by the hook `scripts/decisions-guard.mjs`, and its front matter must carry the date and who decided (`knowledge/README.md`); the command does not require the options turned down, the cost accepted or what is left undecided (records carry them by habit), writing the reason in a note first is SS Automation's practice, and the three tests for earning a record are only in the skill file `.claude/skills/domain-modeling/ADR-FORMAT.md`.
- Links: 2.26 (note); 3.7; 3.18; 3.25; 3.26; feeds 10.2 and 15.7 (journal)
- Leans on: given (0.16); record (1.1); event (1.2); decision (3.7); rule (3.18); cost (10.3); context (11.4)

### 3.25 A decision is found again by an address that never moves
- Asks: How is an earlier decision found and cited?
- Situation: An AI agent meets a question that was settled eight months ago in a thread it cannot find, decides afresh and decides differently. Another finds an old approval made in a way no longer allowed, and copies the way.
- Structure: Every rule and every decision has a fixed address that is cited wherever it is relied on, as a law is cited by article and a scripture by chapter and verse; the address stays when the text is replaced. Decisions are kept under a closed key for the question they answer, so "was this decided before?" has an answer, and an earlier decision of the same kind is read together with what came of it; an authorisation is written in the thing it authorises, where its next reader will be; and an old decision can stay as history marked as no pattern for a new one.
- Arrives at: none (links to decision record, 3.24)
- Ideas: b03-076, b03-197, b03-048, b02-201
- Gaps: H3 (only the part about rules and decisions)
- Sources: karant/docs/spec/FACTORY.md:222-225; org-brain/knowledge/decisions/CD-001.md:15; karant/docs/record/deltas/workflow-vocabulary/RAISE.md:342; ss-automation/.claude/evolution/2026-01-04-problem-statement-command.md:398-406
- Analogy: none
- State: part: fixed ids, cited by the files that carry each rule, are built; finding an earlier decision by the question it answered, and reading it with what came of it, is planned
- Links: 0.9 (address: every passage has a fixed address that can be said aloud); 0.10 (citation); 3.24; 3.26; feeds 15.5
- Leans on: address (0.9); decision (3.7); approval (3.11); rule (3.18); law (9.12); pattern (14.1)

### 3.26 What was decided is never edited: a new decision replaces it and names it
- Asks: How is a decision or a rule changed?
- Situation: A customer's reply contradicts the approved brief, and a phase agent quietly edits the brief to match. Elsewhere practice has moved away from a written rule and nobody says which of the two is right.
- Structure: Correcting a record and changing its rule are two acts: a correction puts the record right and leaves the rule (the command is called revise), and to supersede is a new decision that names the old one, which is kept and marked as replaced. So a baseline is never edited (an answer that contradicts it is rejected or passed up, never absorbed), nobody departs from a standard locally, a change to the way of changing goes through that same way and only for a real injury, and when practice and rule have parted, either practice returns or the rule is superseded, on the record.
- Arrives at: supersede (new; from Org Brain)
- Ideas: b03-199, b03-139, b03-246, b03-043, b03-117, b03-006, b03-183, b03-077, b03-188, b03-178, b03-106, b03-107, b03-108, b03-109
- Gaps: W3
- Sources: org-brain/knowledge/README.md:103-104 (the confirmed place of b03-199); org-brain/knowledge/guidelines/change-control.md:10-12; karant/.claude/skills/palad-evolve/SKILL.md:14; ss-automation/.claude/commands/evolve.md:686-690 and :871-873
- Analogy: "A gap must cite its wound." | karant/.claude/skills/palad-evolve/SKILL.md:14
- State: part: revise and supersede are built, and so is the rejection of an answer that contradicts a baseline; comparing practice with the written rules on a schedule is planned
- Links: 1.1 (a record is never changed); 1.11 (nothing is removed); 2.23 (correction); 2.29 (written knowledge drifts from practice); 3.11 (baseline); 3.24; 3.27; feeds 4.13 and 14.25
- Leans on: record (1.1); decision (3.7); baseline (3.11); rule (3.18); standard (3.19); brief (6.19); phase agent (7.7)

### 3.27 A rule names what would end it
- Asks: When does a rule stop applying?
- Situation: A rule was written for the limit of a tool that was replaced a year ago. Nobody remembers why the rule exists, and half the team still follows it.
- Structure: A rule or a decision carries, from the day it is made, the condition that would make it unnecessary or overturn it, and a question put off is closed with a decision and the number that would reopen it. When the condition comes true the rule is retired by a new decision record; it is neither left to linger nor deleted.
- Arrives at: retirement trigger (existing; from Org Brain)
- Ideas: b03-163, b03-073, b03-248
- Gaps: none
- Sources: org-brain/GLOSSARY.md:300-303; karant/docs/spec/PHASE-1.md:116; ss-automation/.claude/specifications/workflow/2026-01-03-add-pdf-generation-to-sqs-workers.md:577; ss-automation/docs/linkedin/STORAGE_DECISION.md:319
- Analogy: none
- State: part: the `retireWhen` field holds the condition, `scripts/check-knowledge.mjs` fails a record that has some but not all of `grade`, `mechanism`, `origin` and `retireWhen`, and a rule is retired by a new record with `ob decisions supersede` (`lib/commands/decisions.mjs`); the field is not required on every rule (decision records first, standards not yet, `knowledge/README.md`), nothing watches for the condition coming true, and closing a deferred question with the number that would reopen it is not built.
- Links: 1.11; 3.24; 3.26; feeds 13.12 (which links to retirement trigger here)
- Leans on: record (1.1); decision (3.7); rule (3.18); decision record (3.24)

### 3.28 Setting a rule aside once is itself a decision, and it leaves a debt
- Asks: May a rule or a gate ever be passed around?
- Situation: A release is blocked by a failing check that has nothing to do with the change, and the check cannot be mended without the release. Someone forces it through, and nobody ever learns that it happened.
- Structure: A shut gate says nothing by itself about what stands behind it, so the block is first classed: caused by this change (mend it), unrelated (it may be passed), or about safety and permission (never passed). Passing is itself a decision by one who may make it (for a company standard, only the owner): it moves the very thing that was checked, is written down with its reason, and owes a follow-up for what was passed; and when a person overrules advice, the advice stays on the record beside the choice.
- Arrives at: waiver (new; from Org Brain, where the owner "waives" a standard by a company decision; borrowed from law)
- Ideas: b03-121, b03-122, b03-088, b03-146, b03-020, b03-092
- Gaps: F3
- Sources: ss-automation/docs/guides/deployment-blocker-resolution.md:62-82; ss-automation/.claude/evolution/2026-01-03-deployment.md:135; org-brain/knowledge/standards/STD-GOV-009.md:12; karant/.claude/skills/work-graph/sequence.md:130
- Analogy: none
- State: part: that only the owner waives a standard is stated in text; setting a rule aside has no record form of its own here (the record is the override of 12.25), and the conditions for passing a gate are SS Automation's and are planned
- Links: 3.16; 3.17; 3.19; 3.21; feeds 12.25 (override: the record of setting a rule aside, and the count of how often) and 12.7
- Leans on: record (1.1); person (1.12); check (2.8); decision (3.7); gate (3.16); rule (3.18); standard (3.19); setting (5.11)

### 3.29 What is permitted to act is set up by a written act, for a term, and can be stopped
- Asks: How does something come to be allowed to act at all, and how is that ended?
- Situation: A script someone started months ago still sends messages for the company on a key nobody remembers issuing. No one can say what it is for, who answers for it, or how to stop it without stopping everything else.
- Structure: Law already has the life of a made thing that is allowed to act: a charter (its purpose, what it may do, what it owes), registration (it is on a list and can be found), a licence (a grant with a named scope and an end date that can be taken back), liability (the reach of the harm it could do, and who answers) and dissolution. Stopping has several words told apart by reach and by whether it can be undone (pause, stop switch, suspend, retire), every stop records who and why and is read before each act, and one that loses touch with its supervisor stops.
- Arrives at: charter (new; from Karant; borrowed from legal personhood and incorporation)
- Ideas: b03-195, b03-009, b03-213, b03-253, b03-028, b03-060
- Gaps: E3
- Sources: karant/CONTEXT.md:465-483; karant/docs/record/bending-semantic-space.md:131-150; org-brain/GLOSSARY.md:38-66; org-brain/knowledge/decisions/CD-076.md:21
- Analogy: "the seat registry was the census, MCP connection expiry was a licence, revoke-on-exit was dissolution" | karant/docs/record/bending-semantic-space.md:143-144
- State: part: built are the account key (minted by a person, ending on a date, taken back by revoking), pause, the stop switch, suspend and retire; charter, registration, licence and liability as words and as records are planned
- Links: 1.11; 3.1; 3.3; 3.6; feeds 5.14 (secret), 5.15 (credential, which links to account key here), 12.10, 13.9 (stopped is a call made by a watcher), 13.11 (expiry) and 14.14 (a new group ends unless it earns its place)
- Leans on: term (0.3); record (1.1); scope (2.2); reach (2.10); grant (3.3); message (6.1); law (9.12)

### 3.30 More freedom is earned by the role, on the record
- Asks: When may an actor do without a person's yes what it had to ask for before?
- Situation: An AI agent has handled fifty replies well, so its owner stops checking, for that one and, by habit, for the next one started in its place. The next runs on another model and gets the forty-first reply wrong.
- Structure: A person's decision is the default and acting alone is the exception that has to be granted, with doubt counting as no; each actor's record says whether it may act alone and lists by name the acts that still need a yes. Freedom grows only on recorded evidence that, over a counted sample, the person changed nothing; it is earned by the role and never by the member filling it, and how far a unit is trusted is a different measure from how well its work is written down.
- Arrives at: none (said in plain words; the word for it is authority pattern, defined later at 14.7)
- Ideas: b03-035, b03-049, b03-091, b03-110, b03-220, b03-243, b03-061, b03-030
- Gaps: E4
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:294-299; karant/docs/record/oz-research-2026-0902.md:146-148; karant/CONTEXT.md:4153-4162; ss-automation/.claude/research/2026-01-17-linkedin-llm-automated-response.md:675
- Analogy: "which is journeyman certification re-cut: the ROLE earns autonomy (a recorded property of the unit), never the member" | karant/docs/record/coordination-patterns-2026-0901.md:298-299
- State: planned (Org Brain keeps no evidence for moving a step off a person's gate; the nearest built thing is a grader that must be calibrated before a step may use it)
- Links: 3.9; 3.15; 3.16; 3.29; feeds 8.5 (a count says of how many), 8.23, 12.27 (a rule switched on in stages), 14.7 (authority pattern) and 14.13 (maturity ladder), where Book 14 defines the words
- Leans on: record (1.1); person (1.12); evidence (2.7); role (3.4); decision (3.7); default (3.14); run (4.7); ask (4.12)

## Fates

b03-001 placed 3.15
b03-002 moved 4: it is a state of the work loop, and accepting work is Book 4
b03-003 placed 3.16
b03-004 placed 3.13
b03-005 placed 3.6
b03-006 placed 3.26
b03-007 placed 3.12
b03-008 placed 3.12
b03-009 placed 3.29
b03-010 placed 3.12
b03-011 placed 3.13
b03-012 placed 3.23
b03-013 placed 3.15
b03-014 placed 3.10
b03-015 moved 13: it is about learning from a fault, not about who may decide
b03-016 merged b03-008
b03-017 placed 3.11
b03-018 placed 3.8
b03-019 placed 3.23
b03-020 placed 3.28
b03-021 placed 3.23
b03-022 placed 3.7
b03-023 placed 3.7
b03-024 placed 3.2
b03-025 moved 12: it says where a limit is made to stand, not what the limit is
b03-026 placed 3.6
b03-027 placed 3.4
b03-028 placed 3.29
b03-029 placed 3.18
b03-030 placed 3.30
b03-031 placed 3.11
b03-032 placed 3.15
b03-033 placed 3.1
b03-034 placed 3.3
b03-035 placed 3.30
b03-036 placed 3.9
b03-037 placed 3.8
b03-038 placed 3.1
b03-039 placed 3.16
b03-040 merged b03-064
b03-041 placed 3.8
b03-042 placed 3.8
b03-043 placed 3.26
b03-044 placed 3.8
b03-045 placed 3.8
b03-046 placed 3.10
b03-047 placed 3.10
b03-048 placed 3.25
b03-049 placed 3.30
b03-050 placed 3.16
b03-051 placed 3.9
b03-052 placed 3.9
b03-053 placed 3.1
b03-054 placed 3.4
b03-055 placed 3.21
b03-056 moved 12: it says where a guard takes effect, which is mechanism
b03-057 placed 3.6
b03-058 placed 3.9
b03-059 placed 3.18
b03-060 placed 3.29
b03-061 placed 3.30
b03-062 merged b03-035
b03-063 merged b03-037
b03-064 placed 3.4
b03-065 merged b03-050
b03-066 placed 3.4
b03-067 moved 12: a ceiling built into the identity is a mechanism
b03-068 moved 12: narrowing before untrusted text is read is a mechanism
b03-069 placed 3.9
b03-070 placed 3.4
b03-071 placed 3.2
b03-072 placed 3.12
b03-073 placed 3.27
b03-074 placed 3.24
b03-075 placed 3.24
b03-076 placed 3.25
b03-077 placed 3.26
b03-078 placed 3.3
b03-079 merged b03-066
b03-080 merged b03-067
b03-081 merged b03-064
b03-082 merged b03-072
b03-083 placed 3.13
b03-084 merged b03-074
b03-085 merged b03-198
b03-086 placed 3.10
b03-087 moved 12: it is how a boundary is tested
b03-088 placed 3.28
b03-089 merged b03-122
b03-090 out too-thin: one list item naming a reviewer; it does not support the claim
b03-091 placed 3.30
b03-092 placed 3.28
b03-093 placed 3.20
b03-094 placed 3.19
b03-095 merged b03-125
b03-096 merged b03-126
b03-097 moved 12: an audit finds whether rules were kept; it gives no authority
b03-098 moved 12: when an audit runs is part of what keeps a rule kept
b03-099 placed 3.17
b03-100 merged b03-097
b03-101 placed 3.8
b03-102 merged b03-138
b03-103 placed 3.20
b03-104 merged b03-241
b03-105 merged b03-138
b03-106 placed 3.26
b03-107 placed 3.26
b03-108 placed 3.26
b03-109 placed 3.26
b03-110 placed 3.30
b03-111 merged b03-142
b03-112 placed 3.10
b03-113 placed 3.18
b03-114 merged b03-125
b03-115 placed 3.17
b03-116 placed 3.18
b03-117 placed 3.26
b03-118 placed 3.22
b03-119 placed 3.20
b03-120 placed 3.20
b03-121 placed 3.28
b03-122 placed 3.28
b03-123 merged b03-098
b03-124 placed 3.16
b03-125 placed 3.17
b03-126 placed 3.17
b03-127 merged b03-126
b03-128 moved 11: it is an order of thinking, not of authority
b03-129 placed 3.8
b03-130 placed 3.8
b03-131 merged b03-136
b03-132 placed 3.19
b03-133 placed 3.19
b03-134 placed 3.21
b03-135 merged b03-133
b03-136 placed 3.8
b03-137 placed 3.24
b03-138 placed 3.24
b03-139 placed 3.26
b03-140 placed 3.24
b03-141 placed 3.9
b03-142 placed 3.17
b03-143 merged b03-121
b03-144 merged b03-121
b03-145 merged b03-121
b03-146 placed 3.28
b03-147 placed 3.5
b03-148 out too-thin: one step in one clean-up guide
b03-149 placed 3.6
b03-150 merged b03-241
b03-151 merged b03-106
b03-152 merged b03-107
b03-153 merged b03-109
b03-154 merged b03-108
b03-155 placed 3.14
b03-156 placed 3.6
b03-157 merged b03-203
b03-158 placed 3.3
b03-159 placed 3.4
b03-160 merged b03-159
b03-161 merged b03-209
b03-162 placed 3.5
b03-163 placed 3.27
b03-164 placed 3.7
b03-165 merged b03-138
b03-166 merged b03-206
b03-167 placed 3.8
b03-168 merged b03-188
b03-169 placed 3.5
b03-170 placed 3.7
b03-171 placed 3.7
b03-172 placed 3.16
b03-173 merged b03-192
b03-174 merged b03-206
b03-175 placed 3.7
b03-176 placed 3.8
b03-177 placed 3.14
b03-178 placed 3.26
b03-179 placed 3.18
b03-180 placed 3.19
b03-181 placed 3.19
b03-182 placed 3.20
b03-183 placed 3.26
b03-184 placed 3.14
b03-185 placed 3.21
b03-186 placed 3.8
b03-187 placed 3.12
b03-188 placed 3.26
b03-189 placed 3.21
b03-190 placed 3.2
b03-191 placed 3.3
b03-192 placed 3.4
b03-193 placed 3.3
b03-194 placed 3.5
b03-195 placed 3.29
b03-196 placed 3.18
b03-197 placed 3.25
b03-198 placed 3.24
b03-199 placed 3.26
b03-200 placed 3.18
b03-201 placed 3.21
b03-202 merged b03-185
b03-203 placed 3.11
b03-204 placed 3.11
b03-205 placed 3.14
b03-206 placed 3.8
b03-207 placed 3.16
b03-208 placed 3.11
b03-209 placed 3.3
b03-210 placed 3.3
b03-211 placed 3.3
b03-212 placed 3.21
b03-213 placed 3.29
b03-214 merged b03-162
b03-215 placed 3.6
b03-216 placed 3.16
b03-217 placed 3.10
b03-218 placed 3.22
b03-219 placed 3.9
b03-220 placed 3.30
b03-221 placed 3.21
b03-222 merged b03-232
b03-223 placed 3.16
b03-224 placed 3.10
b03-225 placed 3.12
b03-226 merged b03-217
b03-227 placed 3.10
b03-228 placed 3.4
b03-229 placed 3.3
b03-230 placed 3.18
b03-231 placed 3.15
b03-232 moved 12: the separate channel is the mechanism; the rule itself is in 3.10
b03-233 placed 3.2
b03-234 placed 3.16
b03-235 placed 3.15
b03-236 placed 3.14
b03-237 placed 3.22
b03-238 placed 3.20
b03-239 merged b03-097
b03-240 moved 12: counting deliberate steps says how strongly an act is guarded
b03-241 placed 3.24
b03-242 merged b03-129
b03-243 placed 3.30
b03-244 placed 3.18
b03-245 out local: licence boilerplate shipped with a third-party skill
b03-246 placed 3.26
b03-247 placed 3.19
b03-248 placed 3.27
b03-249 merged b03-075
b03-250 placed 3.11
b03-251 placed 3.16
b03-252 placed 3.5
b03-253 placed 3.29
b03-254 placed 3.15
b03-255 placed 3.17
b03-256 placed 3.15
b03-257 out too-thin: the words justify one choice of tool only
b03-258 merged b03-248
b03-259 placed 3.18

## Received

b01-016 merged b03-224
b01-043 merged b03-241
b02-201 placed 3.25
b02-288 placed 3.6
b07-025 placed 3.23

## Entries

person of record | existing | 3.1 | The person for whom an act is done and who answers for it. (Karant's word for it is principal; the owner ruled for the existing word on 22 Dec 2026)
authority record | existing | 3.2 | A record that gives someone authority, kept with when it began and ended; every allowed act names one.
grant | new | 3.3 | A written act by which a person gives another a named part of their own authority, never more than they have at that moment.
role | new | 3.4 | A place in an organization, from one fixed list, that sets the most a person can be allowed.
control record | existing | 3.5 | The four-part description of one kind of controlled act: authority, responsibility, access, execution.
acted-for record | existing | 3.6 | The record of one controlled act, naming both the principal and the hand that carried it out.
delegate agent | existing | 3.6 | An AI agent a person registered and gave some of their own decisions to; its decisions count as that person's.
decision | existing | 3.7 | A recorded choice, by one with the authority for it, that changes what happens next.
proposal | new | 3.8 | Something put forward for a decision; it changes nothing until one who may decide accepts it.
decided by a person only | existing | 3.10 | A mark on a step, or a class of acts, that no grant can give to anyone but a person.
approval | new | 3.11 | A decision that one exact version of a thing may go forward.
baseline | new | 3.11 | An approved version, frozen from the moment of approval.
consent | new | 3.12 | A person's yes to specific words or one specific act, recorded with what was shown.
refusal | new | 3.13 | A decision that says no, kept with its reason.
default | new | 3.14 | The usual answer to a question, a proposal until a named person confirms it.
threshold | new | 3.15 | A level fixed beforehand at which a count, a score or a degree of sureness becomes a decision.
gate | new | 3.16 | The point where work stops until a decision is recorded.
rule | new | 3.18 | A decision made in advance for every case of a kind.
standard | new | 3.19 | A rule every project follows, which only the owner can set aside.
promote | new | 3.20 | To turn a proposal into binding rule text, by a decision of one who may make it.
preference | new | 3.23 | A person's lasting, stated choice about how things look or are done, which is not a rule.
decision record | existing | 3.24 | The dated record of a decision that makes or changes a rule, with its reason and what it turned down.
supersede | new | 3.26 | To change a rule by a new decision that names the old one, which is kept.
retirement trigger | existing | 3.27 | The condition, written on a rule, that would make the rule unnecessary.
charter | new | 3.29 | The written act that sets up something permitted to act: its purpose, what it may do and what it owes.
account key | existing | 3.29 | A secret a person mints for a tool that acts for them, with that person's permissions and no more.
pause / resume | existing | 3.29 | To stop named delegate agents from acting until someone lets them act again, keeping their grants.
stop switch | existing | 3.29 | An organization's switch that pauses all of its delegate agents at once.
suspend / reactivate / retire | existing | 3.29 | To stop an identity acting at once, to let it act again, or to end it for good.
decider | new | 3.9 | The place, in one act, of the one whose choice counts; never the maker or the checker of the thing decided.
revise | new | 3.26 | To correct the record of a decision without changing its rule.
waiver | new | 3.28 | A recorded decision to set a rule or a gate aside once, with its reason and what it owes afterwards.

## Disagreements and doubts

- **Demoted in the second pass (nine words, 38 entries down to 29).** Each failed the test that a rule, a record or a check must treat it differently from its nearest neighbour.
  - authority: its neighbour is authority record, which is the thing kept and checked. "Authority" stays a plain word, the noun of the given "may". Section 3.2 now arrives at authority record.
  - decider: a position word of the entry form, beside requester and doer, and not a kind of thing. The arrangement it belongs to is defined in 14.8 (separation of duties) and rests on 2.14 (independence).
  - tier: Org Brain has no classes of decision, so nothing treats the word differently. Section 3.17 says it in plain words.
  - precedence: it is the content of one rule (the declared order), not a kind of thing. Two sources that disagree are the contradiction of 2.21, which Org Brain already records (`class: conflict`). If the owner wants a word for the order, "precedence" is Org Brain's own (`knowledge/guidelines/precedence-and-conflicts.md`).
  - precedent: an earlier decision record used again. No record or check tells it apart from any other decision record.
  - revise: the correction of 2.23 applied to a decision record. It stays as the name of a command (`ob decisions revise`), which is not a dictionary entry.
  - waiver: the record of setting a rule aside is the override of 12.25, and Org Brain has no separate record for it. Section 3.28 keeps its claim, which is who may set a rule aside.
  - licence: a grant with an end date. No rule treats it differently from a grant.
  - autonomy: the named arrangements are the authority pattern of 14.7 and the rungs are the maturity ladder of 14.13. Section 3.30 says in plain words what must be on record before an actor does more alone.
- **Entries I weighed and kept.** Consent: a rule tells it apart from approval ("That card only consents to a GitHub write", `precedence-and-conflicts.md:32`). Role: a rule tells it apart from being named for a step ("The role is the limit of what can be allowed", CD-046). Approval: it is counted per approver and bound to one version, which no other kind of decision is. Charter: nothing built in Org Brain treats it differently yet; it is kept only because the inventory ruled it in, and it is the first I would cut next.
- **What the book needs "principal" for, and what is lost without it.** The Identity entry lists "principal" under Avoid (`GLOSSARY.md:335`). The book needs one word for the person for whom an act is done and who answers for it, in four places: 3.1 (every appeal ends with one person), 3.6 (an act has two parties, and the other one is the hand), 3.22 (on what is wanted, this person's word wins) and 3.29 (who answers for a thing that is permitted to act). "Person" is too wide, since many persons stand around one act and only one stands in this place. "Identity" is the wrong side, since the hand has an identity too. Org Brain's built phrase is "the person of record" (`GLOSSARY.md:79`): it would serve in 3.6, reads badly in 3.22, and cannot name a pole. Without the word nothing is lost that plain words cannot say; what is lost is one short name for the pair "principal and hand", which gap E2 asks for. If the owner keeps the Avoid line, the book says "the person of record" and has one entry fewer. If the owner takes the word, the Avoid line narrows to the sense it was written against: any identity that signs in, which is how Karant also uses the word in places (`CONTEXT.md:449-452`). The sense taken here is Karant's other one: the one in whose name a hand acts (`CONTEXT.md:485-487`). Karant's sponsor and sovereign are not taken.
- **Poles.** Kept as proposed, "the rule | the ruler". The material shows the tension the same way from end to end: a rule decides every case beforehand and cannot be asked; a ruler can be asked but is not always there and may be tempted. Each word of the book is either a way the ruler is bound (rule, baseline, threshold) or a way a rule gets its force from someone who may decide (principal, grant, decision, promote). I weighed the owner's own phrase, "who decides | what binds", and found it says the same with less force. "Ruler" is a pole and not an entry.
- **Opening quote.** The second candidate was "whichever claim rests on the more direct substrate wins on facts; the sovereign wins on values" (`karant/docs/record/bending-semantic-space.md:276-277`). It carries the owner's point about record and statement, but it needs two Karant words explained first, so I took the plainer one.
- **Received ideas.** Five came from other books. Two say what ideas of mine already say and are merged (b01-016 into b03-224, b01-043 into b03-241). b02-288 is placed in 3.6 and is built. b07-025 is placed in 3.23; it fits the rule that a preference is the person's own statement, because the person says "always" or "never". b02-201 is placed in 3.25 but is thin: in its source it is a possible later addition, so the section marks it planned.
- **Promote and graduation.** 2.27 defines graduation as the path of a note into knowledge. Promote is the last act on that path where the result binds: "it binds only once a decision promotes it". A rule treats the two differently, so both stay; the writer of 3.20 should link to 2.27 and not retell it.
- **Refusal, gate and threshold are settled by the second pass.** Refusal is defined in 3.13 and 4.18 links to it. Gate is defined in 3.16; 12.22 links to it and 12.23 defines stop. Threshold is one entry in 3.15 for three uses; 8.12 and 11.9 link to it. Org Brain's own text calls the choice between all approvers and any one "the rule" (`GLOSSARY.md:95`).
- **A score that releases work, against "a score never replaces the person's gate".** b03-256 (SS Automation: publish only if all scores meet their thresholds) reads as a score deciding. b03-206 (Org Brain, STD-QUA-001) forbids it. Section 3.15 joins them by saying the threshold is a person's decision made beforehand; Org Brain does not allow even that at a gate today.
- **Two Org Brain rules disagree on a fallback.** CD-045 says "There is no fallback" and nobody decides a phase nobody is named for (b03-193). STD-SEC-003 says that without the database the owner alone decides (b03-211). Both are placed in 3.3 and the State line names the exception.
- **Two approved standards disagree on who approves a gate** (b03-212): STD-GOV-001 says only the pinned approver's click counts; STD-SEC-003 says the people named for the phase decide. Neither supersedes the other. I used it as the situation of 3.21 because it is a live case of the section's subject; it is also a fault in Org Brain to be settled by a decision.
- **Defaults: one by one, or accepted with the document.** STD-GOV-005 says each default keeps its own confirm or change choice (b03-205). The Karant team's instruction says a marked default is built on and "approving the document accepts it" (b03-177). Karant's own rule (gap C8) is that silence accepts nothing. SS Automation lets a spoken "your call" stand as acceptance (b03-155). Section 3.14 carries all four; the owner should say whether approving a document may accept several defaults at once.
- **Stored grants or permission worked out at the moment of use** (gap E1). Karant's Authorizer entry says what one may do is "never stored on the principal"; Org Brain stores grants and authority records and also checks them at every use. The outline describes what is built. Idea b03-054 comes from the Karant side and is placed in 3.4 for its "layers only narrow" half only.
- **Grant is kept in Org Brain's sense.** The first pass widened it to any giving of authority. It is now what a person gives another out of their own authority; naming a person to approve a step is an authority record and not a grant.
- **Separation of powers.** Karant's Agenthood entry says "one sovereign — no separation of powers" (`CONTEXT.md:476-478`), while its coordination record separates four powers (b03-036). I read them as consistent: the four are separated among those who work under the principal, and none stands against the principal. The writer should say so in 3.9.
- **One gate or a gate per phase.** b03-039 finds that one gate, where the organization commits outward, is all that is needed with AI agents as members. Org Brain has a gate for each phase. Placed in 3.16 as Karant's finding, with the State line saying Org Brain differs.
- **b03-090 is dropped as too thin**, but note what it would have said: approval owed to another AI agent's role. That would disagree with Org Brain's "a person approves every gate".
- **What went to Book 12.** Twelve ideas are moved, ten of them to Book 12, and five more ride on those by merge (b03-080, b03-100, b03-123, b03-222, b03-239). The line I drew: what the limit is stays here; where and how it is made to stand goes to Book 12. Two ideas sit on the line and were kept: b03-064 and b03-066 (what an actor writes about itself can only narrow) are stated here as a rule of authority, and their mechanism half belongs in Book 12. The audit ideas (b03-097, b03-098) could also be argued into Book 8.
- **Section 3.17 is the section I trust least.** All its ideas come from SS Automation and Org Brain has nothing like it. It now has no word. It could equally be part of 12.6 or 12.19; I kept it because 3.15, 3.16 and 3.28 lean on the idea that not everything is weighed alike.
- **Fixed addresses** (gap H3, and the owner's model of law and scripture). 0.9 defines address. No idea in my input states the model in the owner's words, so 3.25 has no quotation for it and only applies 0.9 to rules and decisions.
- **Drift.** Both 0.14 and 2.29 arrive at a word "drift", in two senses (gap W3). Section 3.26 links to 2.29 and carries ideas b03-106 to b03-109 without the word.
- **Charter has two uses in Karant**: the rules text that binds every run of a skill (`CONTEXT.md:682-696`) and the act that grants something the standing to act (`CONTEXT.md:465-470`). Section 3.29 takes the second and treats the first as the same document seen from the side of the one bound. If the owner wants only the first, charter belongs in 3.20 beside promote.
- **"Decided by a person only" is widened.** Today it is a mark on one step. Section 3.10 uses it for a class of acts that no grant can cover. That is a change of meaning to an existing entry and needs the owner's yes.
- **When a decision earns a record.** SS Automation lists several conditions, any of which is enough (b03-138); Org Brain's skill says all three of its conditions must be true (b03-165). Section 3.24 states Org Brain's.
- **A refusal that tells an outsider nothing** (b03-083) pulls against "a refusal always carries its reason" (gap E9). Section 3.13 keeps both by saying who is entitled to the reason.
- **Existing entries placed here that another book might want.** "Suspend / reactivate / retire" is about an identity's accounts and could sit with 1.11 or 1.13; no other book listed it, so it stays in 3.29. "Put to rest" and "disable" are named in 3.29 as neighbours of pause and are not defined here.
- **The entry form still calls this book "3. Authority"**, with the question "Whose word counts?" and the given "may" (`org-brain/docs/vocabulary-stage/ENTRY-FORM.md:28`). The question here is wider because the book now also covers what binds.
- **Size.** Thirty sections is the brief's upper limit, and seven of them now have no word of their own (3.9, 3.17, 3.21, 3.22, 3.25, 3.28, 3.30). Addresses are fixed, so none is joined to another; a later pass could.
- **No place in the set.** I found nothing in this input that no book could take. b03-245 is a licence text shipped with a third-party skill and is not the owner's idea.
