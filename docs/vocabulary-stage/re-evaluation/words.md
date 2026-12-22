# Every word of the vocabulary, with its evidence

240 words: every entry of Org Brain's GLOSSARY.md as it stands, and every word the book outlines propose. Files read for the counts: Karant 486, SS Automation 627, Org Brain's product and documents 2075 (the vocabulary work itself, the books and the glossary are left out of the counts).

Each block: the word; where it is defined today; its definition; Avoid; In code; what the outlines propose; uses as `uses/files` in Karant, SS Automation, Org Brain; and how many sections of the outlines use it besides its own.

## acceptance
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.17, new: The recorded decision, by those named to decide and never by the doer, that a unit of work met its contract.
- Uses: Karant 148/44; SS Automation 119/40; Org Brain 703/290; other outline sections 8

## Account key
- Defined today: GLOSSARY.md line 53 (old form)
- Definition: A secret a person mints on their own account page for a tool that acts for them, such as a **platform agent** running the ob command line, and keeps themselves (in Doppler). It is named for the platform agent that uses it, acts with its person's own permissions and no more, is shown once when it is made, and is taken back by revoking it. karant.ai keeps only its hash, to match it. Named by the owner ("account level key"), 21 Dec 2026 (CD-073).
- Is a: -
- Avoid: token (alone), API token, access token (a Slack or GitHub word), password
- In code: the `account_keys` table; `/web/me/keys`; `lib/account-keys.mjs`; `OB_KEY` for the ob command line.
- Outlines propose: Book 3, section 3.29, existing: A secret a person mints for a tool that acts for them, with that person's permissions and no more.
- Uses: Karant 0/0; SS Automation 4/4; Org Brain 76/19; other outline sections 0

## acknowledgement
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.11, new: The receiver's own act that shows a message was taken in, given by restating it in the receiver's own words.
- Uses: Karant 16/8; SS Automation 0/0; Org Brain 27/24; other outline sections 1

## Acted-for record
- Defined today: GLOSSARY.md line 78 (old form)
- Definition: The record of one time a controlled action was taken: under which **control record** or **command**, who acted (a person, a **delegate agent** and its key, or a **platform agent** by name through a command), for whom (the person of record), on what authority (their own right or a grant), why, what it was about, and what karant.ai did. A class of record: every controlled action writes one, by a person or a delegate agent, refused or allowed. Written once, never changed. Named by the owner, 19 Dec 2026.
- Is a: -
- Avoid: ledger entry, action ledger entry, control act, audit row, event
- In code: the `acted_for_records` table (migration 039; `platform_agent` and the `cli` channel, migration 051); `lib/acted-for.mjs`; `GET /eve/v1/web/orgs/:orgId/acted-for-records`.
- Outlines propose: Book 3, section 3.6, existing: The record of one controlled act, naming both the principal and the hand that carried it out.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 103/44; other outline sections 2

## address
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.9, new: A fixed name for one passage, unique everywhere, that can be said aloud and does not change when the text around it does.
- Uses: Karant 123/56; SS Automation 58/42; Org Brain 163/79; other outline sections 13

## age test
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 1, section 1.17, new: The one question that sorts any passage of writing: what would make this untrue? The answer fixes how the passage is kept.
- Uses: Karant 32/18; SS Automation 0/0; Org Brain 0/0; other outline sections 1

## Agent identity
- Defined today: GLOSSARY.md line 33 (old form)
- Definition: A **platform agent**'s own accounts outside Org Brain: its email inbox and its genuine member account in the company Slack workspace, through which it signs in and acts as itself. It belongs to the platform agent, not to a session, so a new session uses the same identity. It is a member of the workspace, not an app or a bot.
- Is a: -
- Avoid: bot account, service account, agent user, Slack bot
- In code: the `agent_identities` table of the `agent_bus` database; `scripts/agent-identity.mjs`; `docs/agent-identity/README.md`.
- Outlines propose: no outline defines it
- Uses: Karant 10/6; SS Automation 1/1; Org Brain 28/8; other outline sections 0

## Agent Playground
- Defined today: GLOSSARY.md line 158 (old form)
- Definition: Where a platform owner looks at each **phase agent** and **subagent** on its own (its model, instructions, skills, tools, and what it takes and returns) and tries it outside a workflow run, to judge and improve it. Named in the brief the owner approved for Ivy, 18 Dec 2026.
- Is a: -
- Avoid: sandbox (a different thing), agent lab, test bench, evals
- In code: `lib/agent-catalog.mjs`, `lib/agent-playground.mjs`, the `/web/playground` routes.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 53/16; other outline sections 0

## Agent profile
- Defined today: GLOSSARY.md line 23 (old form)
- Definition: A **platform agent**'s own lasting record of how it works with the owner, the approaches that worked, its lessons and its track record. It lets a new session carry on as the same agent, and lets the owner compare agents before calling one back.
- Is a: -
- Avoid: resume, CV, agent memory, persona
- In code: `docs/agent-bus/profiles/<name>.md`.
- Outlines propose: no outline defines it
- Uses: Karant 2/1; SS Automation 2/1; Org Brain 14/7; other outline sections 0

## alias
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 1, section 1.7, new: A record that a given name, in one system or from one speaker, means a given entity.
- Uses: Karant 26/13; SS Automation 229/44; Org Brain 30/13; other outline sections 0

## allowance
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.11, new: A budget with a window: an amount for a stated stretch of time, a count of what is left, and a known moment when it comes back.
- Uses: Karant 5/5; SS Automation 0/0; Org Brain 5/3; other outline sections 5

## answer key
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.11, new: The expected results and the judge, written down before a run by someone other than the one tested.
- Uses: Karant 3/3; SS Automation 0/0; Org Brain 5/2; other outline sections 0

## anti-pattern
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 14, section 14.2, new: A named wrong answer that keeps coming back, written with how to detect it and how to put it right.
- Uses: Karant 17/11; SS Automation 396/144; Org Brain 0/0; other outline sections 0

## approval
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.11, new: A decision that one exact version of a thing may go forward.
- Uses: Karant 165/56; SS Automation 154/46; Org Brain 1289/372; other outline sections 20

## arm
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.19, new: One setting compared in an experiment; arms differ in exactly one thing.
- Uses: Karant 79/22; SS Automation 1/1; Org Brain 371/28; other outline sections 1

## arrival
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.10, new: That a message reached the place it was sent to, shown by the channel's own answer; it says nothing about attention or about the work asked for.
- Uses: Karant 15/9; SS Automation 1/1; Org Brain 3/3; other outline sections 2

## ask
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.12, new: A question raised by the doer that only a person can settle, brought late and ready to answer in one reply.
- Uses: Karant 705/174; SS Automation 178/80; Org Brain 629/281; other outline sections 59

## assignment
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.6, new: The record that this identity plays this role on this unit of work, under this contract, for this span.
- Uses: Karant 44/25; SS Automation 25/17; Org Brain 4/4; other outline sections 1

## authority pattern
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 14, section 14.7, new: One of five named arrangements of who decides, written as a value on the work.
- Uses: Karant 9/6; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## Authority record
- Defined today: GLOSSARY.md line 93 (old form)
- Definition: A record that gives someone authority: a person's membership of an organisation, their role or job role, what a job role is eligible for, being named to approve a step of a project, or a **delegate agent** and the grant it acts under. Every allowed action names the authority record that allowed it, and each one is kept with when it started and ended, so who could decide can be read as of any time after the history began; before that it is **unknown**. Named in the owner-approved foundations plan (W2-2, 19 Dec 2026).
- Is a: -
- Avoid: permission (the catalogue's word for an action), policy, rule (a step's all-or-any rule), ACL
- In code: the `authority_records` table and the `authority_periods` view (migration 045); `mayDecide` and `via` in `lib/authority.mjs`.
- Outlines propose: Book 3, section 3.2, existing: A record that gives someone authority, kept with when it began and ended; every allowed act names one.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 49/7; other outline sections 0

## axiom
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 9, section 9.8, new: A sentence argued from nothing, stated with its grounds and the case that seems to break it.
- Uses: Karant 1/1; SS Automation 178/17; Org Brain 0/0; other outline sections 6

## backing
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 14, section 14.4, new: What entitles a pattern to its place, as one of three grades: a quotable source with evidence that it works, a source without such evidence, or ours alone.
- Uses: Karant 9/5; SS Automation 3/2; Org Brain 0/0; other outline sections 0

## baseline
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.11, new: An approved version, frozen from the moment of approval.
- Uses: Karant 142/47; SS Automation 95/47; Org Brain 971/305; other outline sections 3

## behaviour
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.1, new: What an observer can record of what one who acts did; read from records and from running, never from its own account.
- Uses: Karant 116/65; SS Automation 0/0; Org Brain 137/80; other outline sections 11

## binding
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.16, new: The one place that maps each step of a protocol to what carries it out, with what that needs on entry and what evidence it gives back.
- Uses: Karant 176/45; SS Automation 21/13; Org Brain 316/88; other outline sections 6

## body
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.7, new: The machine and process an identity runs in at one time, with what that machine was given.
- Uses: Karant 424/95; SS Automation 278/100; Org Brain 2770/275; other outline sections 16

## book
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.8, new: Prose that leads a reader through part of the dictionary in learning order, for one subject; it uses terms and never defines them.
- Uses: Karant 46/20; SS Automation 23/14; Org Brain 177/9; other outline sections 45

## borrowed word
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.11, new: A term taken from a field together with the meaning it has there.
- Uses: Karant 6/4; SS Automation 0/0; Org Brain 0/0; other outline sections 2

## boundary
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.5, new: A line between two parts across which what each may assume changes.
- Uses: Karant 183/86; SS Automation 1246/121; Org Brain 4/4; other outline sections 7

## Brand
- Defined today: GLOSSARY.md line 248 (old form)
- Definition: An organization's visual identity in Org Brain UI: the values for colour, typefaces, corner radius and rules that every page reads. Each organization has exactly one. A brand changes how pages look, never what they do or what a colour means.
- Is a: -
- Avoid: theme, skin, design system (for one organization's values)
- In code: `Brand` and `Organization.brand` in Org Brain UI (`src/domain/types.ts`, `src/brand/`); Karant.ai is the first brand, and the default brand serves pages outside any organization.
- Outlines propose: Book 7, section 7.14, existing: One organization's values for colour, typeface and shape, which change how pages look and never what they do or what a mark means.
- Uses: Karant 21/13; SS Automation 63/14; Org Brain 6/5; other outline sections 2

## brief
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.19, new: The whole of what a helper is given: the goal and why, where it may work, how done is checked, and what to leave alone.
- Uses: Karant 200/59; SS Automation 85/51; Org Brain 564/76; other outline sections 8

## budget
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.10, new: The most that may be spent on one thing in one kind of cost, set beforehand by someone with the authority to commit it.
- Uses: Karant 120/47; SS Automation 68/29; Org Brain 106/47; other outline sections 2

## buffer
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.17, new: The part of the slack kept back for surprises and never spent on wants.
- Uses: Karant 33/11; SS Automation 33/18; Org Brain 161/67; other outline sections 1

## Calibrate
- Defined today: GLOSSARY.md line 113 (old form)
- Definition: To check a **grader** against work whose right verdict is already known (good work, the same work with one planted defect, and trick cases), measure how often it gets the verdict right against a rule written before the check, and correct it until it agrees. Used for graders only, because only a grader judges work. The owner's definition, 20 Dec 2026.
- Is a: -
- Avoid: calibrate an agent, calibrate a model, tune (for this), benchmark
- In code: `evals/grader-calibration/` (`run.mjs`); `evaluateGrader` in `lib/grader-calibration.mjs`; results in the `grader_calibrations` table (CD-058).
- Outlines propose: Book 8, section 8.17, existing: To check a grader against work whose verdict is already known, by a rule written before the check.
- Uses: Karant 17/11; SS Automation 1/1; Org Brain 1/1; other outline sections 0

## Calibrated grader
- Defined today: GLOSSARY.md line 118 (old form)
- Definition: A **grader** whose newest calibration, for its current version, passed. Its version is its fingerprint: a hash of its instructions, the skills and company knowledge it loads, its model and its reasoning effort, so changing any of these makes it uncalibrated again. A step may only use a calibrated grader. For now this runs in record mode: a grader never calibrated is logged and its step starts; a grader calibrated before whose current version is not calibrated is refused (CD-058).
- Is a: -
- Avoid: approved grader, trusted grader, verified grader
- In code: `lib/grader-fingerprint.mjs` (the version), `requireCalibratedGraders` in `lib/grader-gate.mjs` (the block), the `grader_calibrations` table.
- Outlines propose: Book 8, section 8.17, existing: A grader whose newest calibration passed for its present fingerprint.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 13/10; other outline sections 2

## capability
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.2, new: Something an organization must be able to do, stated as what and never as how; a tool or an interface is one replaceable way of doing or reaching it.
- Uses: Karant 314/85; SS Automation 72/44; Org Brain 31/13; other outline sections 7

## capability rent
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.8, new: Getting a capability by depending on another who already has it; the price is the dependence.
- Uses: Karant 12/5; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## carrier
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 12, section 12.2, new: Where a rule lives outside its own sentence: code or database, instructions, or nowhere.
- Uses: Karant 32/13; SS Automation 0/0; Org Brain 0/0; other outline sections 9

## channel
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.6, new: A way by which word reaches us or leaves us, made of a watch, a check of who speaks and who may send, and an adapter to the tool that carries it.
- Uses: Karant 517/84; SS Automation 51/18; Org Brain 804/205; other outline sections 18

## charter
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.29, new: The written act that sets up something permitted to act: its purpose, what it may do and what it owes.
- Uses: Karant 89/28; SS Automation 0/0; Org Brain 1/1; other outline sections 3

## check
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.8, new: An act that touches the thing a claim is about and could have come out against the claim.
- Uses: Karant 1071/209; SS Automation 2942/450; Org Brain 2870/582; other outline sections 110

## citable
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.17, new: Marked as fit to be quoted as evidence; other text may inform or help to find, or may not be used at all.
- Uses: Karant 54/21; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## citation
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.10, new: A link from a sentence to the address of the passage that supports it.
- Uses: Karant 203/55; SS Automation 43/10; Org Brain 12/2; other outline sections 3

## claim
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.1, new: What a statement says is so, taken with its scope and its grounds as the thing to be checked; several statements may make one claim.
- Uses: Karant 812/192; SS Automation 494/136; Org Brain 251/110; other outline sections 48

## clock
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 13, section 13.1, new: The one source of the present moment, read by code in one named time zone; the one who acts never supplies the time.
- Uses: Karant 42/18; SS Automation 4/3; Org Brain 56/18; other outline sections 14

## Command
- Defined today: GLOSSARY.md line 83 (old form)
- Definition: One named change to Org Brain's data that a **platform agent** (and later Slack and the web) may ask for, such as adding a **model price**. It goes intent, authorise (`mayDecide`, for the person the platform agent acts for), rules, effect, record (an **acted-for record**), and answers with one envelope. There is no command that takes SQL or that deletes. Named in plan W2-5 (20 Dec 2026).
- Is a: -
- Avoid: tool (an AI tool is a different thing), action (alone; the permission catalogue's word), operation, script
- In code: `COMMANDS` and `runCommand` in `lib/commands/index.mjs`; the `ob` command line, `scripts/ob.mjs` (`ob` is short for Org Brain).
- Outlines propose: no outline defines it
- Uses: Karant 377/117; SS Automation 3248/317; Org Brain 1201/228; other outline sections 0

## concept
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.2, new: A set of properties that belong together and have been given one name.
- Uses: Karant 242/66; SS Automation 234/75; Org Brain 15/8; other outline sections 6

## confabulation
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.9, new: A confident account produced from habit when the real value was never fetched, about what is so or about how something works.
- Uses: Karant 13/5; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## confidence
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.19, new: How concentrated a judgment was; not the chance of being right and not permission to act.
- Uses: Karant 149/46; SS Automation 691/178; Org Brain 13/3; other outline sections 9

## configuration
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.12, new: The full set of settings a body was given for one unit of work, read once at the start and recorded with the run.
- Uses: Karant 77/28; SS Automation 1120/282; Org Brain 86/30; other outline sections 5

## consent
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.12, new: A person's yes to specific words or one specific act, recorded with what was shown.
- Uses: Karant 42/22; SS Automation 8/4; Org Brain 28/28; other outline sections 0

## consistency
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.15, new: How far an instrument or rater agrees with itself when repeated; it says nothing about being right.
- Uses: Karant 24/14; SS Automation 216/93; Org Brain 19/10; other outline sections 0

## context
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.4, new: What is in view for one who acts at the moment of the act.
- Uses: Karant 613/173; SS Automation 1395/298; Org Brain 275/100; other outline sections 11

## contract
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.4, new: What requester and doer fix before work starts: what must be true, the checks that can fail, the limits, and what would make them take it back; never how to build it.
- Uses: Karant 353/112; SS Automation 681/136; Org Brain 111/26; other outline sections 7

## contradiction
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.21, new: Two readings, each with grounds, that cannot both be so as stated; kept and flagged, never silently resolved.
- Uses: Karant 16/14; SS Automation 44/20; Org Brain 58/38; other outline sections 2

## control
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.12, new: A case whose answer is known beforehand, on which a check is tried before its yes or no is believed.
- Uses: Karant 328/104; SS Automation 219/99; Org Brain 200/102; other outline sections 10

## Control record
- Defined today: GLOSSARY.md line 73 (old form)
- Definition: The four-part description of one controlled action that the code reads: authority (which permission, whether a person may give it to a **delegate agent**, and the limits), responsibility (the person who answers for it, and who produced the work it is about), access (what the actor needs and the karant.ai route it sends the action through) and execution (what karant.ai does, which code does it, and the guard that code checks). The four parts are read together, not as layers. A control record describes a kind of action; each time the action is taken, karant.ai writes an **acted-for record** with the same four parts filled in, and the control record says what every acted-for record of it must carry. Named by the owner, 19 Dec 2026 (pilot: the actions a delegate agent can be given).
- Is a: -
- Avoid: policy, permission tuple, control layer(s)
- In code: `CONTROL_RECORDS` in `lib/control-records.mjs` (`occurrence`: what each acted-for record carries); `tests/control-records.test.mjs`.
- Outlines propose: Book 3, section 3.5, existing: The four-part description of one kind of controlled act: authority, responsibility, access, execution.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 65/18; other outline sections 2

## cost
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.3, new: What doing something takes, in one of its kinds: money, tokens, time, a person's attention, risk, or what it would take to undo.
- Uses: Karant 654/141; SS Automation 907/173; Org Brain 384/83; other outline sections 50

## decided by a person only
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.10, existing: A mark on a step, or a class of acts, that no grant can give to anyone but a person.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 29/11; other outline sections 0

## Decided by a person only (a step)
- Defined today: GLOSSARY.md line 68 (old form)
- Definition: A mark on one step of a project: a **delegate agent** may not approve, revise or reject that step's card, though it may still answer the step's questions and press Check now or Try again. Named by the owner, 19 Dec 2026.
- Is a: -
- Avoid: human-only, manual step, locked step
- In code: `person_only` on `phase_settings`; `/web/orgs/:orgId/projects/:project/steps/:step/person-only`; `lib/delegation-controls.mjs`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## decider
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.9, new: The place, in one act, of the one whose choice counts; never the maker or the checker of the thing decided.
- Uses: Karant 29/12; SS Automation 13/13; Org Brain 209/62; other outline sections 0

## Decision
- Defined today: GLOSSARY.md line 263 (old form)
- Definition: A recorded choice that changes what happens next in an organization: who may decide (authority), whether a step's work is accepted (acceptance), getting a stopped run going again (recovery), who is on a project or approves its steps (people), or an answer to a phase agent's question (product). Each says who made it (you, another person, a delegate agent or Claude Code), what it covers, and whether it still holds. The Decisions page lists them so the owner sees which were made without them.
- Is a: -
- Avoid: action (for a decision), event, log entry, approval (for every kind of decision)
- In code: `GET /eve/v1/web/orgs/:orgId/decisions` (`lib/web-decisions.mjs`), read from `audit_events`. Decisions that phase agents write in their documents are not listed yet.
- Outlines propose: Book 3, section 3.7, existing: A recorded choice, by one with the authority for it, that changes what happens next.
- Uses: Karant 864/182; SS Automation 1367/235; Org Brain 4576/953; other outline sections 83

## Decision record
- Defined today: GLOSSARY.md line 280 (old form)
- Definition: A **knowledge record** of a dated owner decision that creates or changes a rule, with an id `CD-nnn`. It is not a **decision** on the Decisions page, which is a choice taken in a running organization.
- Is a: -
- Avoid: decision (alone, for a record), ADR
- In code: `knowledge/decisions/CD-nnn.md`.
- Outlines propose: Book 3, section 3.24, existing: The dated record of a decision that makes or changes a rule, with its reason and what it turned down.
- Uses: Karant 4/4; SS Automation 23/16; Org Brain 62/49; other outline sections 8

## default
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.14, new: The usual answer to a question, a proposal until a named person confirms it.
- Uses: Karant 353/114; SS Automation 578/200; Org Brain 1864/842; other outline sections 14

## definition
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.6, new: The one or two sentences of an entry that say what the thing is, so that only a change in the thing could make them untrue.
- Uses: Karant 143/58; SS Automation 416/151; Org Brain 786/135; other outline sections 16

## Delegate agent
- Defined today: GLOSSARY.md line 48 (old form)
- Definition: An AI agent that a person registered in the product and gave some of their own gate decisions to, through a key and grants. Its decisions count as that person's.
- Is a: -
- Avoid: agent (alone), AI agent, approval agent, agent principal
- In code: the `agents`, `agent_keys` and `agent_grants` tables of the platform database; the `/web/agents` routes; `docs/agent-delegation.md`.
- Outlines propose: Book 3, section 3.6, existing: An AI agent a person registered and gave some of their own decisions to; its decisions count as that person's.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 402/67; other outline sections 4

## deliverable
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.8, new: The one document a step leaves for a person to judge at its gate; once approved, that version is the baseline the next step reads.
- Uses: Karant 106/51; SS Automation 54/19; Org Brain 124/40; other outline sections 4

## delivery
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.12, new: The accepted build handed over to the customer with its record: what is delivered, how to run it, what is limited or open, and what was not delivered.
- Uses: Karant 104/49; SS Automation 24/17; Org Brain 900/768; other outline sections 4

## dependency
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.8, new: Something that must be there or be closed first for another thing to start or to work.
- Uses: Karant 88/57; SS Automation 217/89; Org Brain 53/41; other outline sections 1

## derivation
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 9, section 9.10, new: The stored reasoning that ties a sentence to each axiom, entry or earlier lemma it rests on and says what each contributes.
- Uses: Karant 44/15; SS Automation 126/16; Org Brain 0/0; other outline sections 3

## dictionary
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.4, new: The set of all entries: the one language in which Org Brain's books, rules and names in code are written and read.
- Uses: Karant 38/18; SS Automation 11/4; Org Brain 48/2; other outline sections 17

## doer
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.6, new: The position of the one who does the work under an assignment, whether a person or a program.
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 31/4; other outline sections 17

## done
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.20, narrowed: The status of a unit of work that has an acceptance naming the check that passed.
- Uses: Karant 388/128; SS Automation 326/122; Org Brain 624/169; other outline sections 68

## drift
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.14, new: The difference that grows between what is written and what is said or done, without any failure; a use of an avoided word is the case this book meets.
- Uses: Karant 176/61; SS Automation 386/79; Org Brain 24/15; other outline sections 4

## economies of scope
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.9, new: The saving when two pieces of work need the same part, so that building it first makes the second a matter of settings.
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## Entity
- Defined today: GLOSSARY.md line 316 (new form)
- Definition: Something set up once and kept as the same one, which [records][record] are about. It carries a mark that means nothing and is never reused; nothing else about it is fixed.
- Is a: nothing
- Avoid: object, item
- In code: none yet
- Outlines propose: Book 1, section 1.3, narrowed: Something set up once and kept as the same one, which records are about; it carries a mark that means nothing, and its kind says which change would make it another one.
- Uses: Karant 28/12; SS Automation 444/56; Org Brain 47/32; other outline sections 11

## entry
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.5, new: The one place where a term's meaning is written.
- Uses: Karant 276/87; SS Automation 198/102; Org Brain 2428/335; other outline sections 27

## envelope
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.17, new: The fixed outer fields every message carries whatever its content, read by code to route it and place it.
- Uses: Karant 20/4; SS Automation 138/12; Org Brain 18/6; other outline sections 0

## environment
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.9, new: One complete surrounding for running code, with its own stores, values and network, kept apart from the others.
- Uses: Karant 177/61; SS Automation 1615/269; Org Brain 334/159; other outline sections 5

## Environment update
- Defined today: GLOSSARY.md line 18 (old form)
- Definition: A change to the machines **platform agents** run on, such as a new tool, dependency or setting. New machines get it when they are built; running ones apply it when their current step is done.
- Is a: -
- Avoid: environment change, env update, Vercel environment (a different thing), setup change
- In code: `cloud-env/updates/`; `agentctl env-*`; the `env_update_status` table of the `agent_bus` database.
- Outlines propose: Book 5, section 5.10, existing: A kept, numbered change to the machines platform agents run on, applied to new machines when built and to running ones at their next pause.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 22/6; other outline sections 0

## estimate
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.6, new: A figure worked out from assumptions and not read from an instrument, given as a range with a confidence.
- Uses: Karant 64/27; SS Automation 77/39; Org Brain 98/48; other outline sections 3

## Evaluate
- Defined today: GLOSSARY.md line 143 (old form)
- Definition: To measure how well a setting (a model, a prompt, a tool, a harness or a limit) does on tasks with known answers, judged by a calibrated **grader** or by a check a script runs, so that the better setting can be chosen. A **phase agent** or **platform agent** is evaluated, never calibrated. The owner's definition, 20 Dec 2026.
- Is a: -
- Avoid: calibrate (for a phase agent or a setting), test (alone, for this), benchmark (alone)
- In code: `evals/knowledge/`, `evals/stop-policy/`, the UI/UX model test (`lib/model-test.mjs`); recorded in the experiments database (`experiments/README.md`).
- Outlines propose: Book 8, section 8.22, existing: To measure a setting on tasks with known answers, so that the better setting can be chosen.
- Uses: Karant 41/22; SS Automation 192/88; Org Brain 54/19; other outline sections 0

## Eve trace id
- Defined today: GLOSSARY.md line 187 (old form)
- Definition: The trace id Eve passes when a phase agent's session starts, which karant.ai stores with that session's run events. It traces one Eve session, not a request: a **request trace id** can lead to many Eve trace ids. Named by the owner, 20 Dec 2026 (CD-056).
- Is a: -
- Avoid: trace id (alone), correlation id, session id (a different thing)
- In code: `run_events.eve_trace_id` and `run_events.eve_span_id` (migration 048, renamed from `trace_id` and `span_id`); `eveTraceId` in `lib/obs.mjs` and `lib/eve-observability.ts`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 16/5; other outline sections 0

## event
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 1, section 1.2, new: A record that a happening took place, of a type from a closed list; it says the thing happened and nothing about whether it worked.
- Uses: Karant 347/83; SS Automation 857/190; Org Brain 630/109; other outline sections 21

## Evidence
- Defined today: GLOSSARY.md line 268 (old form)
- Definition: One fact that shows progress toward a goal. Each piece has a type (run result, artifact or human judgment), who produces it, who checks it, and a state: nothing yet, produced (not yet checked), verified or rejected. Finished work is not evidence until someone checks that it shows what the goal needs.
- Is a: -
- Avoid: proof (alone), deliverable (for a piece of evidence), task, done
- In code: `goal_evidence` and `evidence_judgments`; a platform agent produces evidence with `agentctl publish --tag evidence --title "goal-<n>.<m> …"`.
- Outlines propose: Book 2, section 2.7, existing: A fact, or the word of one who looked, offered for or against a claim and weighed by how directly it touches the thing (today's entry ties it to a goal).
- Uses: Karant 692/176; SS Automation 1529/247; Org Brain 644/233; other outline sections 54

## experience
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 13, section 13.14, new: What one who acts went through in a session; none of it outlasts the session except what was written down.
- Uses: Karant 32/19; SS Automation 119/60; Org Brain 2/2; other outline sections 4

## experiment
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.19, new: One test of one hypothesis under fixed conditions, kept as a record.
- Uses: Karant 123/43; SS Automation 40/21; Org Brain 645/47; other outline sections 6

## expiry
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 13, section 13.11, new: The passing of the time up to which a time-bound thing counts; what the thing then does (end, or turn into something named) is said in advance.
- Uses: Karant 27/11; SS Automation 5/4; Org Brain 22/11; other outline sections 0

## fact
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.3, new: The event itself, such as the approval being given. A reading taken by an instrument is not a fact: it is the instrument's statement, kept with its calibration (the owner's ruling of 22 Dec 2026).
- Uses: Karant 382/122; SS Automation 105/36; Org Brain 324/75; other outline sections 33

## fallback
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.21, new: A stand-in chosen in advance for when a part fails, used in a declared order and named in the result.
- Uses: Karant 77/42; SS Automation 304/109; Org Brain 126/93; other outline sections 5

## feedback loop
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.16, new: Trying again after a check; its kinds are told apart by what is changed.
- Uses: Karant 11/7; SS Automation 158/58; Org Brain 0/0; other outline sections 0

## fingerprint
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 1, section 1.8, new: The mark of a content that must not change, worked out from the content itself, so the same content is the same thing and any change is another.
- Uses: Karant 6/5; SS Automation 0/0; Org Brain 159/47; other outline sections 3

## firing
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 12, section 12.19, new: When a rule's check runs: at a change, on a clock from outside the thing checked, or neither.
- Uses: Karant 29/15; SS Automation 4/4; Org Brain 0/0; other outline sections 0

## gate
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.16, new: The point where work stops until a decision is recorded.
- Uses: Karant 1009/155; SS Automation 208/55; Org Brain 2525/821; other outline sections 19

## generalize
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 9, section 9.16, new: To move a statement one level up by dropping what belongs to single cases and keeping what holds across them.
- Uses: Karant 20/8; SS Automation 25/15; Org Brain 0/0; other outline sections 0

## given
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.16, new: A word used without a definition, because every chain of definitions must end somewhere.
- Uses: Karant 93/59; SS Automation 43/25; Org Brain 553/217; other outline sections 64

## Goal
- Defined today: GLOSSARY.md line 258 (old form)
- Definition: Something the owner wants to be true, of one kind (capability, deliverable or outcome), defined by the evidence that would show it is done. A goal may span several projects, or none.
- Is a: -
- Avoid: objective, OKR, milestone, project (for a goal)
- In code: the `goals` table and `GET /eve/v1/web/goals` (`lib/web-goals.mjs`). The Report page's goal readings (`report_goal_readings`) are an older count of GitHub issues per topic, not goals in this sense.
- Outlines propose: Book 4, section 4.2, existing: Something wanted, stated as the evidence that would show it is so.
- Uses: Karant 251/64; SS Automation 447/117; Org Brain 139/24; other outline sections 8

## Grade
- Defined today: GLOSSARY.md line 290 (old form)
- Definition: How strongly the repository holds a **knowledge record**'s rule, one word of a closed set: tested (a test fails when it is broken), coded (code carries it, no test pins it), prompted (only instructions carry it), or debt (**knowledge debt**).
- Is a: -
- Avoid: strength, level
- In code: `GRADES` in `scripts/check-knowledge.mjs`; the `grade` front matter field.
- Outlines propose: Book 12, section 12.6, narrowed: What happens to a breach of a rule, one of five: nothing; findable afterwards; made costly; refused when checked; cannot be written.
- Uses: Karant 99/30; SS Automation 7/2; Org Brain 208/74; other outline sections 7

## Grader
- Defined today: GLOSSARY.md line 108 (old form)
- Definition: A **subagent**, or the scoring step it runs, whose job is to judge a **phase agent**'s work against a scoring sheet and say whether it passes, as in the grade-refine loop of a step. Not every subagent is a grader: a writer or a coder produces work, a grader judges it.
- Is a: -
- Avoid: subagent (for every grader), reviewer (alone), judge, verifier (except as part of a grader's name, such as srs-verifier)
- In code: `harness/subagents/*-grader.md`, the `*-verifier` subagents under `agents/`; `lib/grader-calibration.mjs` lists them.
- Outlines propose: Book 8, section 8.10, existing: A subagent, or the scoring step it runs, that gives a verdict on work it did not make, against a scoring sheet.
- Uses: Karant 87/16; SS Automation 0/0; Org Brain 929/90; other outline sections 10

## Grader prompt
- Defined today: GLOSSARY.md line 123 (old form)
- Definition: The exact text a **grader** is given to judge with, kept once and named by its own hash, so that a score traces back to the words that produced it. A different text, even by one character, is a different grader prompt. It is only the text: a grader's version (its fingerprint) also covers the model and reasoning effort it grades with. The owner's request, 21 Dec 2026: "store each review (grader) prompt version".
- Is a: -
- Avoid: review prompt, judge prompt, rubric (for the whole text)
- In code: the `grader_prompts` table in the experiments database, `experiment_runs.grader_prompt`, `lib/commands/prompts.mjs` (`ob prompts record`, `ob prompts show`).
- Outlines propose: Book 8, section 8.17, existing: The exact text a grader is given, kept once and named by its own hash.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 90/9; other outline sections 0

## grant
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.3, new: A written act by which a person gives another a named part of their own authority, never more than they have at that moment.
- Uses: Karant 162/40; SS Automation 30/18; Org Brain 782/74; other outline sections 3

## Grounded case
- Defined today: GLOSSARY.md line 128 (old form)
- Definition: A case in an experiment whose label rests on a record anyone can open that shows what really happened: an incident's pull request, a lesson, a decision record, a deployment record or a database row. The case names its record. A case written for the test, or known only from one session's log, is not grounded and is not counted (CD-070, owner 21 Dec 2026). Grounding says the label is backed by what happened; a **known verdict** says a person allowed to confirm it did.
- Is a: -
- Avoid: real case, verified case
- In code: not yet; `experiments/PROTOCOL.md` ("Curate the cases").
- Outlines propose: Book 8, section 8.20, existing: A case whose label rests on a record anyone can open of what really happened.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 2/1; other outline sections 0

## Guarded write
- Defined today: GLOSSARY.md line 88 (old form)
- Definition: A write to Org Brain's data that can only happen through a **command**, over the limited database login (a member of the role `calibration_price_writer`, named by `CALIBRATION_WRITER_DATABASE_URL`), which may insert into a few tables and change or remove nothing. Missing the login, the command fails at once; it never uses the owner's login. Named in plan W2-5 (20 Dec 2026).
- Is a: -
- Avoid: safe write, restricted write, protected write
- In code: `lib/commands/db.mjs` (`WRITER_DATABASE_URL_ENV`, `writerDatabase`); migration 051; `tests/ob-scenarios.mjs`, `scripts/ob-refusal-check.mjs`.
- Outlines propose: Book 5, section 5.15, existing: A write that can happen only through a command over a limited login, and fails when that login is missing.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 5/4; other outline sections 0

## handback
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.16, new: What a doer returns to whoever gave it the work: the result, the evidence, and what was not done.
- Uses: Karant 11/4; SS Automation 0/0; Org Brain 1/1; other outline sections 4

## handoff
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.15, new: Passing work on to another doer, with its reason, its contract and where it stands.
- Uses: Karant 67/30; SS Automation 17/12; Org Brain 253/10; other outline sections 3

## heartbeat
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.19, new: A report, sent on an interval by whatever is running, that it is still running.
- Uses: Karant 64/21; SS Automation 0/0; Org Brain 94/10; other outline sections 0

## hook
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 12, section 12.4, new: Code the runtime calls at a named moment of a session, before or after an act, without being asked by the one who acts.
- Uses: Karant 312/49; SS Automation 173/69; Org Brain 118/34; other outline sections 1

## Hypothesis
- Defined today: GLOSSARY.md line 153 (old form)
- Definition: A claim about karant.ai that an experiment can refute: its subject, the scope it is claimed under (model, prompt or harness version), a prediction on one named metric, the result that would refute it, who judges each case, and its acceptance rule (how many experiments test it and when they count as a pass), all written before any run. Its status (untested, supported, contested, inconclusive, refuted, stale) is computed from valid findings within its scope; it is supported only when its acceptance rule is met. The owner's definition, 21 Dec 2026 (`experiments/PROTOCOL.md`).
- Is a: -
- Avoid: thesis (for one testable claim), conjecture, assumption
- In code: the `hypotheses`, `hypothesis_evidence` and `hypothesis_scope_events` tables and the `hypothesis_status` view in `experiments/schema.sql`; `ob hypotheses`.
- Outlines propose: Book 2, section 2.11, existing: A claim not yet tested, written with the result that would refute it before any run.
- Uses: Karant 32/16; SS Automation 510/96; Org Brain 110/9; other outline sections 4

## Identity
- Defined today: GLOSSARY.md line 328 (new form)
- Definition: The [entity] kept for one who acts, a [person] or a program; everything done is written against it. A [record] is added each time a way of recognising it is given or withdrawn, and a record of who did something says which way was used.
- Is a: [entity]
- Avoid: account (one way in, not the identity), principal
- In code: none yet
- Outlines propose: Book 1, section 1.13, existing: The entity kept for one who acts, a person or a program; everything done is written against it, never against an account or a machine.
- Uses: Karant 272/84; SS Automation 95/24; Org Brain 673/138; other outline sections 20

## independence
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.14, new: What the one who checks does not share with what is checked, stated axis by axis.
- Uses: Karant 45/19; SS Automation 4/4; Org Brain 0/0; other outline sections 2

## instantiate
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 9, section 9.14, new: To move a statement one level down by fixing one thing it left open.
- Uses: Karant 1/1; SS Automation 44/14; Org Brain 0/0; other outline sections 0

## integration event
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.5, new: An event published across a boundary, as against one that stays inside the part that raised it.
- Uses: Karant 2/1; SS Automation 2/2; Org Brain 0/0; other outline sections 0

## intelligent unit
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 14, section 14.12, narrowed: Something called by name that takes work in and hands a deliverable back under a contract the caller can check, with its staffing hidden from the caller.
- Uses: Karant 42/8; SS Automation 0/0; Org Brain 150/66; other outline sections 0

## intuition
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.8, new: A judgment reached in one pass on one narrow question, with no steps written down.
- Uses: Karant 11/6; SS Automation 12/7; Org Brain 0/0; other outline sections 0

## Invalid experiment
- Defined today: GLOSSARY.md line 148 (old form)
- Definition: An experiment, or one of its arms, that was run incorrectly (its setup, method, measurement, data or analysis was wrong), so its results count for nothing, whatever they showed. It is kept whole for its lesson and left out of analysis. Not the same as a negative or inconclusive result, which comes from an experiment run correctly and counts. The owner's distinction, 21 Dec 2026 (CD-064).
- Is a: -
- Avoid: failed experiment (for this), negative result (for this), deleted experiment
- In code: `experiment_validity_events`, `experiment_validity` and `usable_experiment_comparison` in `experiments/schema.sql`; `ob experiments invalidate` and `ob experiments reinstate`.
- Outlines propose: Book 8, section 8.21, existing: An experiment, or one arm, that was run wrongly, so it counts for nothing; it is kept whole and left out of analysis.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 11/9; other outline sections 0

## journal
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.26, new: One worker's notes kept in order, each of a stated kind with its own short form.
- Uses: Karant 23/11; SS Automation 601/102; Org Brain 0/0; other outline sections 3

## knowledge
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.28, new: What is taken to be so in general, apart from the record of what happened; it is what the dictionary and the books keep.
- Uses: Karant 159/52; SS Automation 541/120; Org Brain 1087/345; other outline sections 24

## Knowledge debt
- Defined today: GLOSSARY.md line 295 (old form)
- Definition: A rule the owner decided that no **mechanism** carries yet, or an owner decision that exists only in a code comment with no **decision record**. It is declared, never hidden: the record says `mechanism: debt`, and an uncited owner comment stays on a list that only shrinks.
- Is a: -
- Avoid: tech debt (for this), TODO, backlog (alone)
- In code: `grade: debt`; `scripts/check-knowledge.baseline.json`.
- Outlines propose: Book 12, section 12.7, narrowed: A rule the owner decided that nothing carries yet, declared on its record and kept on a list that may only get shorter.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 3/3; other outline sections 0

## Knowledge record
- Defined today: GLOSSARY.md line 275 (old form)
- Definition: One entry of the organizational brain (`knowledge/`): a standard, default, **decision record**, lesson, design system or skill, with front matter that says what it is and where it came from. Records are appended, never rewritten: a changed rule is a new record that supersedes the old one.
- Is a: -
- Avoid: doc, note, memory (a Claude session's memory is a different thing)
- In code: `knowledge/<class>/*.md`; `scripts/knowledge-entries.mjs`; `knowledge/README.md`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 4/2; other outline sections 0

## Known verdict
- Defined today: GLOSSARY.md line 133 (old form)
- Definition: The pass or fail an example in a calibration set should get, as confirmed by a **rater** allowed to confirm it: the owner, or a person the owner gave the `known_verdict_confirmer` role. A **grader** is calibrated only against known verdicts. A verdict written by anyone else is kept and compared, but it is not a known verdict.
- Is a: -
- Avoid: expected verdict, ground truth, gold label, right answer
- In code: `knownVerdicts` in `lib/known-verdicts.mjs`; `calibration_verdicts` rows with role `label`; the action `platform.confirm_known_verdict`.
- Outlines propose: Book 8, section 8.14, existing: The verdict an example should get, as confirmed by a person allowed to confirm it.
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 46/8; other outline sections 0

## law
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 9, section 9.12, new: A sentence saying what an operation always gives, or that it is refused, kept by a script or a database rule or derived in written steps.
- Uses: Karant 111/33; SS Automation 7/4; Org Brain 0/0; other outline sections 5

## lease
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.18, new: A claim on a piece of work given for a stated time, renewed by signs of life and returned when it runs out.
- Uses: Karant 9/7; SS Automation 0/0; Org Brain 9/5; other outline sections 1

## ledger
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.15, new: The organization's own record of what it spent, written after the fact and never refused; the supplier's invoice settles.
- Uses: Karant 344/76; SS Automation 0/0; Org Brain 129/15; other outline sections 4

## level
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.19, new: Which of four questions a piece of content answers: why, how in general, how here, or what to do.
- Uses: Karant 116/55; SS Automation 1019/209; Org Brain 85/39; other outline sections 21

## lifetime
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.3, new: How long a store keeps what is put in it and what ends it; settled for a thing when the thing is made.
- Uses: Karant 9/6; SS Automation 2/2; Org Brain 6/4; other outline sections 0

## link
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.7, new: A use of a term, in a book or in another entry, that leads to that term's entry.
- Uses: Karant 220/84; SS Automation 373/127; Org Brain 762/229; other outline sections 13

## Live
- Defined today: GLOSSARY.md line 307 (old form)
- Definition: The work topic for Org Brain UI running on a customer's real Org Brain data instead of demo data. It names where the data comes from, not whether a change is deployed.
- Is a: -
- Avoid: real-data, real data, prod, production (for this topic)
- In code: the `Live` label in `org-brain-ui`, renamed from `real-data` on 15 Dec 2026; the `web-real-data` phase in `.claude/skills/cto-report/config.json`.
- Outlines propose: no outline defines it
- Uses: Karant 1153/244; SS Automation 167/54; Org Brain 594/324; other outline sections 0

## maturity ladder
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 14, section 14.13, new: The ordered rungs by which a capability gains reach: up on evidence that the rung below passed its test, down on a fault, every rung a place to stop.
- Uses: Karant 130/20; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## Mechanism
- Defined today: GLOSSARY.md line 285 (old form)
- Definition: The code, tests or instructions that make a **knowledge record**'s rule hold, named by file and, where useful, by symbol. A rule and its mechanism point at each other: the record lists the files, and each file cites the record's id.
- Is a: -
- Avoid: enforcement (alone), implementation
- In code: the `mechanism` front matter field; `enforcedBy` is the older field that standards still use; `scripts/check-knowledge.mjs`.
- Outlines propose: Book 12, section 12.1, existing: What stands in the path of an act and makes a rule hold whether or not the one who acts sees that the rule applies.
- Uses: Karant 300/86; SS Automation 226/74; Org Brain 253/66; other outline sections 10

## memory
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.5, new: Whatever can be brought back into view that is not in view now; it has kinds, told apart by how they come back.
- Uses: Karant 247/81; SS Automation 492/127; Org Brain 22/18; other outline sections 20

## message
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.1, new: What one party gives another in order to tell it something; it is all the receiver has of what the sender knew.
- Uses: Karant 475/110; SS Automation 1360/267; Org Brain 3040/402; other outline sections 33

## metacognition
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.20, new: Thinking about one's own thinking, which is possible only for thinking that has been written down and named.
- Uses: Karant 24/8; SS Automation 75/14; Org Brain 0/0; other outline sections 1

## metric
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.3, new: A rule of measuring that someone agreed to steer by, with a name, a unit, a direction that counts as better and a decision that reads it.
- Uses: Karant 82/27; SS Automation 698/219; Org Brain 407/43; other outline sections 8

## mind
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 16, section 16.1, new: The knowledge and memory of the one who acts, the model that reasons with them, and its metacognition. A change to any of these is a change of mind, even when the body and the identity are the same.
- Uses: Karant 57/14; SS Automation 5/3; Org Brain 0/0; other outline sections 14

## Model price
- Defined today: GLOSSARY.md line 207 (old form)
- Definition: What one model costs per million tokens (input, output and cached input) through one vendor, the platform a call goes through (AI Gateway or OpenRouter), as that vendor publishes it. The platform's database holds the only copy: a model with no price there is not called, and there is no default price. A changed price is a new record; the current price is the newest. Prices are refreshed by hand. The owner's decision, 20 Dec 2026 (CD-057).
- Is a: -
- Avoid: price table, rate card, list price (alone), cost (a **spend reservation**'s actual or charged amount)
- In code: the `model_prices` table (migration 049); `lib/model-prices.mjs` (`currentPrice`); `scripts/prices.mjs refresh`; `ob prices add`. A price recorded before its model's latest row in `retirements` (migration 051, `ob retire model_price`) is not current.
- Outlines propose: Book 10, section 10.14, existing: What one model costs through one vendor; without a recorded price the model is not called.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 145/26; other outline sections 0

## note
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.26, new: What the one doing the work learned or noticed in passing, written at once, good enough to get through and not yet checked.
- Uses: Karant 484/166; SS Automation 307/151; Org Brain 846/183; other outline sections 27

## Obligation
- Defined today: GLOSSARY.md line 98 (old form)
- Definition: Something that must be done by someone other than the one who claimed it is needed: a check the platform runs, an answer to a phase agent's question, a person's **decision**, a confirmation that a decision took effect, or a piece of **evidence**. Each names its subject, its claimant, who may discharge it (a person, a **delegate agent**, the platform or a **phase agent**), its due point (a time, a step's gate, or both), whether it blocks that gate, and its state: open, discharged, expired, waived or **unknown**. The claimant never discharges its own obligation, and a gate does not open while an obligation that blocks it is open. An open item of a project's register is an obligation of kind decision; the merge after an approval is confirmed by one of kind confirmation, which expires and is said if it is not confirmed in time. Named in the owner-approved foundations plan (W1-4, 19 Dec 2026).
- Is a: -
- Avoid: task, to-do, requirement, open item (for every obligation: an open item is one kind), commitment
- In code: the `obligations` and `obligation_events` tables (migration 040); `lib/obligations.mjs`; `obligationKind`, `dischargerKind` and `obligationState` in `lib/vocabulary.mjs`.
- Outlines propose: Book 4, section 4.5, existing: Something owed: what, raised by whom, to be settled by whom and by when; never settled by the one who raised it.
- Uses: Karant 110/37; SS Automation 12/8; Org Brain 270/53; other outline sections 4

## observation
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.4, new: A statement by one who looked, saying what was looked at, how, as whom and when, with nothing of what it is taken to mean.
- Uses: Karant 85/42; SS Automation 610/82; Org Brain 8/4; other outline sections 8

## operation
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 9, section 9.9, new: A fixed, named way of making or placing a word from words already held, or of acting on a kind of thing; a law may refuse it.
- Uses: Karant 99/44; SS Automation 582/202; Org Brain 47/33; other outline sections 4

## opportunistic
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.20, new: Said of work that turns up from contact and not from the agreed goals; it is taken only after being weighed against the planned work.
- Uses: Karant 2/2; SS Automation 2/1; Org Brain 0/0; other outline sections 0

## organization
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.1, new: A company or body set up once on the platform, with its own members, roles, projects, knowledge, approval rules and brand, separate from every other.
- Uses: Karant 73/29; SS Automation 126/70; Org Brain 933/130; other outline sections 9

## pace
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.18, new: The rate at which something is being spent, set against the rate that would use up what is free by the time it comes back or the work is due.
- Uses: Karant 78/17; SS Automation 5/5; Org Brain 0/0; other outline sections 2

## pattern
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 14, section 14.1, new: A named answer to a trouble that comes back, written from more than one dated case, with the settings that mattered and free of any one tool.
- Uses: Karant 506/152; SS Automation 4849/462; Org Brain 145/56; other outline sections 22

## pause / resume
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.29, existing: To stop named delegate agents from acting until someone lets them act again, keeping their grants.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 1/1; other outline sections 0

## Pause / resume (a delegate agent)
- Defined today: GLOSSARY.md line 63 (old form)
- Definition: To pause is to stop **delegate agents** from acting until someone resumes them, keeping their keys and grants; to resume is to let them act again exactly as before. A pause names one delegate agent, one project, the person who created the delegate agents, or a combination, and stops every delegate agent action that matches everything it names. A person pauses their own delegate agents; an organisation admin may pause any, or every delegate agent on a project. Unlike disabling, a pause is undone by resuming; unlike the **stop switch**, it reaches only what it names. Named by the owner, 19 Dec 2026.
- Is a: -
- Avoid: suspend (an **agent identity**'s word), disable (permanent: keys and grants are taken back), freeze, hold, stop (for one delegate agent)
- In code: the `delegation_pauses` and `delegation_pause_resumes` tables (migration 044); `/web/agent-pauses`; `agent_paused`; `lib/delegation-controls.mjs`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 1/1; other outline sections 0

## Person
- Defined today: GLOSSARY.md line 339 (new form)
- Definition: A human being: the only one who can, in the end, be asked to answer for what was done.
- Is a: nothing
- Avoid: user (one sign-in, not the human being)
- In code: `users` (table)
- Outlines propose: Book 1, section 1.12, existing: A human being: the only one who can, in the end, be asked to answer for what was done.
- Uses: Karant 630/128; SS Automation 9/8; Org Brain 3053/727; other outline sections 125

## person of record
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.1, existing: The person for whom an act is done and who answers for it. (Karant's word for it is principal; the owner ruled for the existing word on 22 Dec 2026)
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 21/9; other outline sections 0

## Phase agent
- Defined today: GLOSSARY.md line 43 (old form)
- Definition: An AI agent that carries out one phase of a customer's project inside the product, such as the specification or architecture phase, and ends its work with an approval card.
- Is a: -
- Avoid: agent (alone), step agent, Eve agent, workflow agent
- In code: the folders under `agents/`.
- Outlines propose: Book 7, section 7.7, existing: The AI agent that carries out one step of a customer's project and ends its work at an approval card.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 288/139; other outline sections 16

## planned
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.13, new: The mark on a passage or an entry that describes what Org Brain does not do yet; whatever is unmarked is claimed as built.
- Uses: Karant 23/14; SS Automation 26/19; Org Brain 142/66; other outline sections 9

## Platform agent
- Defined today: GLOSSARY.md line 13 (old form)
- Definition: A named AI worker that builds and runs Org Brain itself and takes its work from the agent bus, such as Pia, Sara or Zane. The name is the identity; the Claude session behind it can be replaced.
- Is a: -
- Avoid: agent (alone), bus agent, coding agent, session, bot
- In code: the `agents` table of the `agent_bus` database; `scripts/agentctl.mjs`.
- Outlines propose: Book 5, section 5.8, existing: A named AI worker that builds and runs Org Brain; the name is the identity and its sessions are replaced.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 309/90; other outline sections 25

## Playground run
- Defined today: GLOSSARY.md line 163 (old form)
- Definition: One try in the **Agent Playground**: a subagent pair, such as the SRS writer and verifier, run once on an input and settings someone chose, with its output, scores, findings and cost kept. It belongs to no customer project and leaves nothing in any project.
- Is a: -
- Avoid: workflow run, step run, test run, experiment
- In code: `run_events` rows with project key `agent-playground`, and `model_calls` rows whose agent starts with `playground:`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 7/4; other outline sections 0

## potential
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.24, new: A capability noticed and not yet tested, kept with the price of testing it and the result that would end it.
- Uses: Karant 53/9; SS Automation 93/59; Org Brain 0/0; other outline sections 0

## preference
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.23, new: A person's lasting, stated choice about how things look or are done, which is not a rule.
- Uses: Karant 196/65; SS Automation 92/32; Org Brain 7/4; other outline sections 4

## primary source
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.16, new: The thing itself, a record of it, or the word of one who looked, as against any account that has passed through another hand.
- Uses: Karant 76/35; SS Automation 4/4; Org Brain 3/3; other outline sections 0

## priming
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.6, new: Setting on purpose what one who acts starts from, so that what it has already seen shapes what it does next.
- Uses: Karant 14/6; SS Automation 4/1; Org Brain 0/0; other outline sections 0

## project
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.3, new: One bounded piece of work for one customer inside one organization, created by one act and kept as the same one whatever its name.
- Uses: Karant 1032/144; SS Automation 950/194; Org Brain 9690/1083; other outline sections 29

## Project team
- Defined today: GLOSSARY.md line 172 (old form)
- Definition: The people assigned to a project during setup, each with a job role and the steps they approve.
- Is a: -
- Avoid: team (alone), members list, approvers
- In code: `lib/project-team.mjs`; step 4 of project setup.
- Outlines propose: Book 7, section 7.3, existing: The people assigned to a project at setup, each with a job role and the steps they approve.
- Uses: Karant 5/1; SS Automation 0/0; Org Brain 18/14; other outline sections 0

## Projection
- Defined today: GLOSSARY.md line 350 (new form)
- Definition: What the [records][record] about an [entity] add up to on one question, such as its name now or where it stands; some projections also read the clock. Where one is stored, it changes only in the same step that adds a record.
- Is a: nothing
- Avoid: snapshot, cache
- In code: none yet
- Outlines propose: Book 1, section 1.4, existing: What the records about an entity add up to on one question, worked out and never written by hand.
- Uses: Karant 136/44; SS Automation 15/7; Org Brain 3/3; other outline sections 10

## promote
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.20, new: To turn a proposal into binding rule text, by a decision of one who may make it.
- Uses: Karant 24/16; SS Automation 64/27; Org Brain 39/36; other outline sections 3

## proposal
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.8, new: Something put forward for a decision; it changes nothing until one who may decide accepts it.
- Uses: Karant 109/41; SS Automation 75/24; Org Brain 244/117; other outline sections 8

## protocol
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.14, new: What parties agree before any message: a list of statements, each true or false of a message or an exchange, each with its reason.
- Uses: Karant 221/65; SS Automation 521/174; Org Brain 43/12; other outline sections 3

## Put to rest
- Defined today: GLOSSARY.md line 28 (old form)
- Definition: To close a **platform agent**'s session on purpose so that it can be called back later in a new session: first its **agent profile** is brought up to date and its work finished or set aside. Calling it back is rehiring it.
- Is a: -
- Avoid: retire, sleep, idle, archive (a person archives the Claude session; the agent is put to rest)
- In code: `agentctl end`; the "Put an agent to rest" section of `docs/agent-bus/README.md`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 6/5; other outline sections 0

## Rater
- Defined today: GLOSSARY.md line 138 (old form)
- Definition: Whoever gave a verdict on an example in a calibration set: a person, a **delegate agent**, a **platform agent** or a **grader**. Every verdict is recorded with its rater, and a rater that is a model also with its model, reasoning effort and harness fingerprint, so each one's taste can be compared.
- Is a: -
- Avoid: decider (that word belongs to gate decisions), labeler, annotator, judge
- In code: `rater_kind`, `rater_id`, `rater_tenant` in `calibration_verdicts`; `evals/grader-calibration/taste.mjs` compares raters.
- Outlines propose: Book 8, section 8.13, existing: Whoever or whatever gave a verdict (a person, a model or a script); every verdict is kept with it.
- Uses: Karant 14/6; SS Automation 0/0; Org Brain 35/6; other outline sections 2

## reach
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.10, new: The sources a check may consult, declared before it looks; absence means something only inside it.
- Uses: Karant 384/124; SS Automation 57/41; Org Brain 268/185; other outline sections 39

## reader test
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.15, new: A check of a text by a fresh reader against questions and a key written beforehand by someone else; it shows agreement on those questions only.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## reading
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.1, new: What one instrument showed about one thing at one moment, kept as a record with its instrument, subject and date.
- Uses: Karant 298/113; SS Automation 99/60; Org Brain 113/48; other outline sections 57

## recognition
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 1, section 1.14, new: The way an identity was recognised in one act (declared, authenticated or attributed), with its named grade of trust; the word replaces "binding", which Book 6 keeps.
- Uses: Karant 5/4; SS Automation 83/41; Org Brain 0/0; other outline sections 1

## Record
- Defined today: GLOSSARY.md line 361 (new form)
- Definition: A dated line, written as something happens, that nothing later can make untrue. It is never changed; whatever needs putting right is put right by adding another.
- Is a: nothing
- Avoid: history, log
- In code: none yet
- Outlines propose: Book 1, section 1.1, existing: A dated line, written as something happens and kept in one home, that nothing later can make untrue; it is put right only by adding another.
- Uses: Karant 1796/237; SS Automation 256/91; Org Brain 3214/724; other outline sections 139

## reference reading
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.9, new: The fixed earlier reading of a metric that later readings are compared with; it moves only by a recorded act with a cause.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 1

## refusal
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.13, new: A decision that says no, kept with its reason.
- Uses: Karant 187/57; SS Automation 0/0; Org Brain 172/100; other outline sections 15

## relay
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.28, new: A message that reports what someone else said; it does not carry that person's authority.
- Uses: Karant 140/25; SS Automation 0/0; Org Brain 3/2; other outline sections 0

## report
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.26, new: An account of work for a reader who saw none of it, answering fixed questions in fixed places, finished when the reader acknowledges it.
- Uses: Karant 719/184; SS Automation 2521/335; Org Brain 1391/322; other outline sections 61

## request
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.1, new: The recorded act of asking for work, kept as it was given, which someone who was not there can find later.
- Uses: Karant 332/92; SS Automation 761/214; Org Brain 3579/733; other outline sections 25

## Request trace id
- Defined today: GLOSSARY.md line 182 (old form)
- Definition: The id that follows one request from start to finish (a Slack message or press, an Org Brain UI action, or a **delegate agent**'s API call) through every gate decision, acted-for record, **run**, run event and model call it causes. Work a decision starts with nothing before it carries the decision's acted-for record id. Named by the owner, 20 Dec 2026 (CD-056).
- Is a: -
- Avoid: correlation id, trace id (alone), request id
- In code: `request_trace_id` on `runs`, `run_events`, `model_calls`, `acted_for_records` and `gate_cards` (migration 048); `lib/request-trace.mjs`; `requestTraceId`. The older `correlationId` response field and `--correlation` flag remain as deprecated aliases.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 161/22; other outline sections 0

## requester
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.1, new: The position of the one who asks: the one whose request the work answers.
- Uses: Karant 7/4; SS Automation 0/0; Org Brain 30/5; other outline sections 1

## requirement
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.5, new: One numbered statement, drawn from the frozen terms, of what the product must do or be, written so that a named check can fail it.
- Uses: Karant 133/43; SS Automation 556/214; Org Brain 1793/319; other outline sections 10

## resource
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.17, new: Anything that, once started, goes on costing or taking up room until someone ends it.
- Uses: Karant 114/49; SS Automation 746/181; Org Brain 54/30; other outline sections 1

## retirement
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 1, section 1.11, new: The record that ends a thing: it names that one thing and the reason, and nothing is deleted.
- Uses: Karant 3/2; SS Automation 0/0; Org Brain 37/9; other outline sections 1

## Retirement trigger
- Defined today: GLOSSARY.md line 300 (old form)
- Definition: The condition, written on a **knowledge record**, that would make its rule unnecessary, so the rule is retired by a new **decision record** instead of lingering unenforced.
- Is a: -
- Avoid: expiry, sunset, end date
- In code: the `retireWhen` front matter field.
- Outlines propose: Book 3, section 3.27, existing: The condition, written on a rule, that would make the rule unnecessary.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## revise
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.26, new: To correct the record of a decision without changing its rule.
- Uses: Karant 5/5; SS Automation 7/4; Org Brain 414/154; other outline sections 1

## role
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.4, new: A place in an organization, from one fixed list, that sets the most a person can be allowed.
- Uses: Karant 295/68; SS Automation 292/90; Org Brain 1591/216; other outline sections 7

## root
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 9, section 9.7, new: An entry that is a kind of nothing; every other entry is, in the end, a kind of a root.
- Uses: Karant 112/35; SS Automation 696/191; Org Brain 785/130; other outline sections 2

## route
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 15, section 15.1, new: The ordered steps from one kind of question to its answer, each step naming the section that justifies it; one kind of question has one route.
- Uses: Karant 347/103; SS Automation 172/58; Org Brain 270/85; other outline sections 16

## rule
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.18, new: A decision made in advance for every case of a kind.
- Uses: Karant 1134/225; SS Automation 329/126; Org Brain 842/330; other outline sections 107

## Run
- Defined today: GLOSSARY.md line 177 (old form)
- Definition: One attempt at a piece of work by the platform, from its start until it stops, kept as one record with why it stopped. It has a kind: a step run (the Karant step runner doing one step of a project) or a design run (the designer drawing a project's UI/UX design). A revision, a continue, a fix or a restart is a new run that names the run it follows (its parent run); it carries the **request trace id** of what started it, such as the gate decision's acted-for record, or the parent run's.
- Is a: -
- Avoid: job, execution, attempt (for the record), session (a Claude session is not a run)
- In code: the `runs` table and `lib/run-outcome.mjs`; the older `step_runs` and `design_runs` tables still hold each run's working details (W1-5, 19 Dec 2026).
- Outlines propose: Book 4, section 4.7, existing: One try at a piece of work, from its start until it stops, kept as a record of its own.
- Uses: Karant 3133/315; SS Automation 2097/397; Org Brain 6542/761; other outline sections 133

## Run crew
- Defined today: GLOSSARY.md line 212 (old form)
- Definition: The **phase agent** leading a run together with the **subagents** it has started, as the working card shows them.
- Is a: -
- Avoid: team (alone), run team, agent team
- In code: `lib/run-team.mjs` (`TEAM_STATES`, `state.team`), named before this entry.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 2/2; other outline sections 0

## Run findings
- Defined today: GLOSSARY.md line 217 (old form)
- Definition: What a **phase agent** reported at the end of a run, kept with the run's record.
- Is a: -
- Avoid: notes (alone), run notes
- In code: `recordNotes` in `lib/orchestrator.mjs`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## run status
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.27, new: The one message for each run that says work is going on and where it stands, refreshed on a clock.
- Uses: Karant 4/4; SS Automation 1/1; Org Brain 97/35; other outline sections 0

## safe to repeat
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.20, new: Said of a step that leaves the same result whether it is done once or several times.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 2/2; other outline sections 1

## sameness
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.13, new: The claim that nothing on a declared list of observations tells two things apart.
- Uses: Karant 19/5; SS Automation 154/37; Org Brain 0/0; other outline sections 5

## sandbox
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.16, new: A body made for one piece of untrusted work, opened with no network and no keys, each door opened by name.
- Uses: Karant 117/34; SS Automation 9/4; Org Brain 874/220; other outline sections 1

## scope
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.2, new: The stated limits a claim is made within: which things, in which place, for which purpose, at which layer and level.
- Uses: Karant 355/125; SS Automation 327/125; Org Brain 969/239; other outline sections 12

## score
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 8, section 8.11, new: A reading whose instrument is a grader: a rank on one named metric.
- Uses: Karant 181/56; SS Automation 659/110; Org Brain 597/143; other outline sections 17

## secret
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.14, new: A setting whose value must not be seen; it has one home and is referred to elsewhere, never copied.
- Uses: Karant 181/49; SS Automation 882/130; Org Brain 234/78; other outline sections 3

## self
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 1, section 1.15, new: The inside view of an identity: what it is like to be the one who acts; its character belongs here, not to the identity.
- Uses: Karant 3/3; SS Automation 708/80; Org Brain 4/2; other outline sections 12

## session
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.8, new: One stretch, from start to end, during which one identity acts in one body.
- Uses: Karant 1703/192; SS Automation 458/123; Org Brain 1255/229; other outline sections 53

## setting
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.11, new: One value a body is given from outside instead of having it written into what it runs.
- Uses: Karant 223/54; SS Automation 109/63; Org Brain 660/151; other outline sections 32

## shared fate
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 12, section 12.20, new: Said of a check that goes down together with the thing it checks, and so is silent exactly when it is needed.
- Uses: Karant 3/2; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## signal
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.12, new: What a rule makes of events for one receiver: something to be told, which may or may not wake them.
- Uses: Karant 252/87; SS Automation 283/76; Org Brain 60/29; other outline sections 11

## Sitemap
- Defined today: GLOSSARY.md line 243 (old form)
- Definition: A map of the pages a person moves through and how they get from one to the next: where they come in, the pages and the states or panels on them, what they click, and where it leads. A design has one sitemap per user journey and one that joins them all, on its "User Journeys & Sitemaps" page in Figma.
- Is a: -
- Avoid: site map, navigation map, flow diagram
- In code: `design/journeys.html` and `JOURNEYS_PAGE` in `lib/uiux-step.mjs`.
- Outlines propose: Book 7, section 7.6, existing: A map of the pages a person moves through and how they get from one to the next; one for each user journey and one joining them all.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 42/8; other outline sections 0

## slack
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.16, new: What is left of a budget after taking away what the work still owed will need.
- Uses: Karant 236/42; SS Automation 216/33; Org Brain 2926/465; other outline sections 4

## soul
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 16, section 16.1, new: What a thing, or the one who acts, is for and keeps to: the part of its charter that cannot be amended without it becoming a different one. For an act it is who did it and by what right.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 10

## Spend cap
- Defined today: GLOSSARY.md line 197 (old form)
- Definition: The most karant.ai's paid model calls may cost together in one calendar month (UTC): $40, the owner's decision (W2-3, 19 Dec 2026). Reaching it stops the work with the **stop reason** budget exhausted and asks the owner to decide; nothing retries on its own.
- Is a: -
- Avoid: budget (alone), spend limit, kill switch, quota
- In code: `SPEND_CAP_USD` and `SPEND_CAP_SCOPE` in `lib/spend-reservation.mjs`; the `spend_periods` table (migration 042). The UI/UX model test's own cap (`CAP_USD`, `lib/model-test-arms.mjs`) is older and separate; the Spend page's monthly budget (`MONTHLY_BUDGET_USD`) is a figure to compare with, not a cap.
- Outlines propose: Book 10, section 10.13, existing: The allowance for paid model calls in one calendar month; reaching it stops the work and asks a person.
- Uses: Karant 16/11; SS Automation 0/0; Org Brain 35/13; other outline sections 1

## Spend reservation
- Defined today: GLOSSARY.md line 202 (old form)
- Definition: What one paid model call holds against the **spend cap** before it is sent: the most it could cost. It is refused when it would pass the cap, and the call is then not sent. Afterwards it is settled with what the call cost, or released when the call failed before the provider answered. A cost the provider did not report is **unknown** (null), never 0, and is charged against the cap at an estimate. Every reservation, refusal, settlement and release is a row of its own, written once. Named in the owner-approved foundations plan (W2-3, 19 Dec 2026).
- Is a: -
- Avoid: budget hold, credit, ledger entry (alone), pre-authorisation
- In code: the `spend_reservations` table (migration 042); `lib/spend-reservation.mjs` (`reserve`, `settle`, `release`); generalised from the UI/UX model test's reserve-then-settle (`lib/model-test.mjs`).
- Outlines propose: Book 10, section 10.14, existing: What one paid call sets aside from the spend cap before it is sent, settled or released afterwards.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 75/16; other outline sections 0

## stale
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 13, section 13.15, new: Said of a statement or stored answer that was right when made and may no longer be, because what it is about has changed since.
- Uses: Karant 154/81; SS Automation 133/51; Org Brain 89/43; other outline sections 4

## standard
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.19, new: A rule every project follows, which only the owner can set aside.
- Uses: Karant 153/58; SS Automation 184/112; Org Brain 978/436; other outline sections 7

## Statement
- Defined today: GLOSSARY.md line 372 (new form)
- Definition: A [record] that an [identity] said something is so. What is recorded is the saying, which ties the word to its author; what was said may be false.
- Is a: [record]
- Avoid: fact, assertion, note
- In code: none yet
- Outlines propose: Book 1, section 1.16, existing: A record that an identity said something is so, with its date and, where the thing can change, as of when and how it was measured; what was said may be false.
- Uses: Karant 128/59; SS Automation 220/87; Org Brain 514/211; other outline sections 28

## Status
- Defined today: GLOSSARY.md line 383 (new form)
- Definition: The [projection] that says where one [entity] stands: one value of a closed list that includes unknown. It is read from [records][record] alone, never from the clock.
- Is a: [projection]
- Avoid: state
- In code: `lib/vocabulary.mjs` (file)
- Outlines propose: Book 1, section 1.9, existing: The projection that says where one entity stands: one word of a closed list that includes unknown, read from records alone, with its allowed moves declared.
- Uses: Karant 1446/101; SS Automation 1759/400; Org Brain 5359/1242; other outline sections 15

## step
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.7, new: One piece of a project's work, defined once: one phase agent, one deliverable, and one gate at which a named person decides.
- Uses: Karant 719/164; SS Automation 3164/428; Org Brain 5205/602; other outline sections 102

## Stop reason
- Defined today: GLOSSARY.md line 192 (old form)
- Definition: Why a **run** or a loop stopped, one word of a closed set, such as needs decision, needs answer, interrupted or budget exhausted. Stopping is not finishing: only "verified", given by a judge other than the run itself, means the work is done. A run that is still going has none; a word nobody mapped is **unknown**.
- Is a: -
- Avoid: result, end status, outcome (alone), success, done
- In code: `runs.stop_reason`; `stopReason` in `lib/vocabulary.mjs`; the six older end vocabularies are mapped in `RUN_END_VOCABULARIES` (`lib/run-outcome.mjs`).
- Outlines propose: Book 4, section 4.14, existing: Why a run stopped: one word of a closed list, none of which the run can use to call its own work done.
- Uses: Karant 8/3; SS Automation 0/0; Org Brain 64/22; other outline sections 2

## stop switch
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.29, existing: An organization's switch that pauses all of its delegate agents at once.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 14/9; other outline sections 0

## Stop switch (for delegate agents)
- Defined today: GLOSSARY.md line 58 (old form)
- Definition: An organisation's switch that pauses every **delegate agent** of the organisation at once: while it is on, none of them may act, and people decide as before. It only takes authority away. Named by the owner, 19 Dec 2026.
- Is a: -
- Avoid: rules-off switch, kill switch, delegation mode, approval rules (a different switch)
- In code: `delegation_paused` on `organization_settings`; `/web/orgs/:orgId/delegation`; `lib/delegation-controls.mjs`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## store
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 5, section 5.1, new: A place whose job is to keep things of stated kinds, which says who may write there and whether it records who wrote; a thing has one store as its home.
- Uses: Karant 201/59; SS Automation 302/111; Org Brain 3677/194; other outline sections 19

## Subagent
- Defined today: GLOSSARY.md line 103 (old form)
- Definition: A child session that a **phase agent** starts to do part of its work, such as a writer or a verifier. It exists only inside that phase agent's run.
- Is a: -
- Avoid: helper, grader, worker, child agent
- In code: the `task.started` and `child.opened` facts in a session stream.
- Outlines propose: no outline defines it
- Uses: Karant 491/32; SS Automation 32/12; Org Brain 521/124; other outline sections 0

## Subagent log
- Defined today: GLOSSARY.md line 222 (old form)
- Definition: What each **subagent** of a run was asked and what it found, kept so the working card and later sessions can show it.
- Is a: -
- Avoid: notes (alone), team notes
- In code: the team notes marker in the Slack message work.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## subscription
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.9, new: A lasting tie of a receiver to one kind of event, made on the receiving side, that decides where such events land.
- Uses: Karant 61/27; SS Automation 9/9; Org Brain 78/6; other outline sections 1

## supersede
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.26, new: To change a rule by a new decision that names the old one, which is kept.
- Uses: Karant 28/16; SS Automation 4/4; Org Brain 110/57; other outline sections 0

## suspend / reactivate / retire
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.29, existing: To stop an identity acting at once, to let it act again, or to end it for good.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 1/1; other outline sections 0

## Suspend / reactivate / retire (an agent identity)
- Defined today: GLOSSARY.md line 38 (old form)
- Definition: To suspend an **agent identity** is to stop it acting anywhere at once, keeping its accounts. To reactivate it is to let it act again as the same member. To retire it is to end it for good. Retiring ends the identity's accounts; putting a platform agent to rest only closes its session, and the agent can be called back.
- Is a: -
- Avoid: put to rest (for an identity), delete (Slack keeps members), disable, deactivate (Slack's own word for what the owner does in Slack admin)
- In code: `scripts/agent-identity.mjs suspend|reactivate|retire`.
- Outlines propose: no outline defines it
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 1/1; other outline sections 0

## tendency
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.2, new: What one who acts is seen to do again and again, shown by dated incidents and not by what it says of itself.
- Uses: Karant 7/3; SS Automation 1/1; Org Brain 0/0; other outline sections 2

## term
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.3, new: A word or phrase that names exactly one concept everywhere inside Org Brain.
- Uses: Karant 345/107; SS Automation 118/44; Org Brain 336/94; other outline sections 16

## terms of reference
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.4, new: The one document that says what a project promises: objectives, scope in and out, deliverables and acceptance criteria; frozen on approval and never edited.
- Uses: Karant 3/3; SS Automation 0/0; Org Brain 149/43; other outline sections 4

## thinking mode
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.12, new: The named way of thinking a step is run in, such as widening or narrowing, with the moves allowed between the ways.
- Uses: Karant 0/0; SS Automation 9/4; Org Brain 0/0; other outline sections 1

## thinking tuple
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 11, section 11.11, new: The fixed parts of one step of careful reasoning: what is known, what must be true at the end, what is active, how to proceed, and the check.
- Uses: Karant 4/2; SS Automation 186/50; Org Brain 0/0; other outline sections 1

## threshold
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.15, new: A level fixed beforehand at which a count, a score or a degree of sureness becomes a decision.
- Uses: Karant 114/42; SS Automation 237/83; Org Brain 180/50; other outline sections 4

## truth
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.20, new: What the verdicts on record add up to about a claim, within its scope and as of a date; a projection, which a later fact can overturn.
- Uses: Karant 135/63; SS Automation 434/132; Org Brain 93/58; other outline sections 6

## unit of work
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 4, section 4.3, new: The work that one set of criteria goes into and one decision comes out of.
- Uses: Karant 12/6; SS Automation 2/2; Org Brain 29/2; other outline sections 5

## universal claim
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.21, new: A sentence about all of something; it states how many there are and how many were checked.
- Uses: Karant 1/1; SS Automation 13/7; Org Brain 0/0; other outline sections 0

## Unknown
- Defined today: GLOSSARY.md line 231 (old form)
- Definition: The value a status, decision or outcome takes when Org Brain was not told it or does not recognise it. Every closed set of status words has it, and it is shown as "Unknown", never replaced by a guess such as approved, running, ok or 0.
- Is a: -
- Avoid: default, n/a (for something not known), empty string as a status, 1970 as a date
- In code: `UNKNOWN` and the closed sets in `lib/vocabulary.mjs`; `generated/vocabulary.ts` for Org Brain UI.
- Outlines propose: Book 1, section 1.10, existing: The value shown when the records do not say; it is never replaced by a guess, and under it lies one of three cases (nothing owed, an owed record missing, or a record that says "not known").
- Uses: Karant 139/48; SS Automation 139/65; Org Brain 649/186; other outline sections 13

## User journey
- Defined today: GLOSSARY.md line 238 (old form)
- Definition: The path one kind of person takes through the product to get one thing done: who they are, what starts it, what they want to know or do, and when it is done. A project's specification lists its journeys; its design shows each one through the screens.
- Is a: -
- Avoid: flow (alone), user flow, scenario
- In code: section 4 "User journeys" of the web design specification (`harness/formats/web-design-spec.mjs`); the older "## Flows" section of `docs/uiux-design.md`.
- Outlines propose: Book 7, section 7.6, existing: The path one kind of person takes through the product to get one thing done; a design's specification lists them.
- Uses: Karant 0/0; SS Automation 2/2; Org Brain 53/39; other outline sections 0

## valid time
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 13, section 13.2, new: The time a recorded fact is about, kept apart from the time it was written down.
- Uses: Karant 10/3; SS Automation 0/0; Org Brain 1/1; other outline sections 0

## value
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 10, section 10.1, new: The weight a thing puts on one side of a choice, by which that side outweighs the other.
- Uses: Karant 417/100; SS Automation 1080/252; Org Brain 1769/299; other outline sections 40

## verdict
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.18, new: The record of how a check ended: observed to be so, observed not to be so, or could not be settled.
- Uses: Karant 424/146; SS Automation 46/19; Org Brain 503/52; other outline sections 19

## volatile fact
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 2, section 2.6, new: A reading of something that keeps moving; it is true of its moment and is kept with the way to take it again.
- Uses: Karant 3/2; SS Automation 0/0; Org Brain 0/0; other outline sections 0

## Waiting on you
- Defined today: GLOSSARY.md line 253 (old form)
- Definition: Everything that waits on one person, in every organization they belong to, each item labelled with its organization: cards on steps they approve, phase agents' questions a run waits on, and, for a platform owner, platform agents' work parked for the owner and the **spend cap** once it is reached. It is about the person, not an organization; the page looks like the organization chosen in the switcher.
- Is a: -
- Avoid: inbox, notifications, to-do
- In code: `GET /eve/v1/web/waiting` (`lib/web-waiting.mjs`); item kinds `approval`, `question`, `platform_agent_request`, and `spend_cap` (the **spend cap** reached, for a platform owner; W2-3). The older `waitingOnYou` of `GET /web/projects` lists one organization's cards only.
- Outlines propose: Book 4, section 4.9, existing: The projection of what can be done now, read from the records each time and split by whose move is next; for one person, everything that waits on them.
- Uses: Karant 36/25; SS Automation 0/0; Org Brain 11/10; other outline sections 0

## waiver
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 3, section 3.28, new: A recorded decision to set a rule or a gate aside once, with its reason and what it owes afterwards.
- Uses: Karant 1/1; SS Automation 0/0; Org Brain 0/0; other outline sections 2

## warrant
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 0, section 0.23, new: The written step that carries a claim beyond what was checked.
- Uses: Karant 22/11; SS Automation 7/7; Org Brain 0/0; other outline sections 0

## watch
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 6, section 6.7, narrowed: A standing observation of one source that remembers what it last saw and passes on only what changed, kept with a written list of reasons to act.
- Uses: Karant 187/67; SS Automation 75/41; Org Brain 271/58; other outline sections 7

## workflow definition
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.9, new: A named, ordered list of steps; a project names exactly one, and the definition owns the order while the project owns its progress.
- Uses: Karant 1/1; SS Automation 15/6; Org Brain 210/53; other outline sections 1

## workflow finding
- Defined today: not in GLOSSARY.md
- Definition: -
- Is a: -
- Avoid: -
- In code: -
- Outlines propose: Book 7, section 7.13, new: A record of what one project's run taught about the workflow itself: what went wrong, the step that should have caught it, and what was done.
- Uses: Karant 0/0; SS Automation 0/0; Org Brain 88/36; other outline sections 0
