# 5. Infrastructure

- Poles: what is carried | what carries it
- Question: What is everything kept in and run on, and what becomes of it when that place fails or ends?
- Opening quote: "Bodies start and stop; the thing they carry may not." | karant/CONTEXT.md:2428-2429
- After reading: A reader can say, for anything Org Brain keeps or runs, which store or machine carries it, how long that carrier lasts, who has its key, who ends it, and what becomes of the work when it fails.
- Uses words from: 1, 2, 3, 4
- Parts: I. What is kept (5.1 to 5.3) · II. What it stands on (5.4 to 5.6) · III. Where it runs (5.7 to 5.13) · IV. Who may reach it (5.14 to 5.16) · V. What ends and what fails (5.17 to 5.21)

## Sections

### 5.1 Everything kept is kept in a place made for it
- Asks: Where is this kept, and is that the place meant for it?
- Situation: A platform agent has a result to put down. The conversation, a temporary file, the shared working folder, the repository and four databases will all take it; only one was made for it, and nothing at the moment of writing says which. In Karant, edits left uncommitted in a shared folder had no recorded author at all.
- Structure: A place that keeps things has a job: which kinds of thing it is for, who may write there, and whether it says who wrote. A thing put where it merely fits is kept by accident, and using a place against what it was made for is a fault of its own kind even while it works. A place whose owner can limit reading it back is not ours.
- Arrives at: store (new; from Org Brain and Karant; plain English, as in "data store")
- Ideas: b05-021, b05-115, b05-119
- Gaps: S1
- Sources: karant/docs/record/gaps.jsonl:490; ss-automation/.claude/checklists/execution-boundaries.md:1001-1005; karant/CONTEXT.md:2708-2722; org-brain/knowledge/decisions/CD-038.md:17
- Analogy: none
- State: part: four databases, the repository and a secrets manager are in use; no store says what it is for, who may write to it, or how strongly it resists a change nobody recorded (gap S1, left to the database phase).
- Links: 1.1, 1.2; feeds 5.2, 5.3

### 5.2 A thing has one home, and every other place says it has a copy
- Asks: When the same thing is in two places, which one is right?
- Situation: Karant had a table that was meant to be the record, but the machines doing the work could not reach it, so each wrote to a file; the file quietly became the real record and nobody was told. SS Automation copies its shared rules from one central repository to every project, and warns that a rule corrected in the project where the fault was found is written over by the next sync.
- Structure: One store is a thing's home, the only place it is changed. Any other place has a copy: never changed where it lands, refreshed from the home (removals included), and able to say how old it is or to refuse to be used when too old. A stored reference to an outside thing is a copy too, and is checked against that thing before use. A second home is not a safeguard: it makes the two drift and then needs a check to close the drift.
- Arrives at: copy (new; coined from plain English; the idea is in Karant and SS Automation)
- Ideas: b05-001, b05-009, b05-014, b05-016, b05-052, b05-063, b05-071, b05-073, b05-116, b05-117, b05-141
- Gaps: none
- Sources: karant/docs/record/settings-sync-recon-2026-0921.md:178-182 and 818-822; karant/docs/record/gaps.jsonl:459; ss-automation/docs/guides/multi-project-orchestration.md:178 and 365 (corrected place for b05-073 and b05-071); org-brain/knowledge/decisions/CD-060.md:17-19
- Analogy: "a store the writers cannot reach DEGRADES INTO A MIRROR SILENTLY" | karant/docs/record/gaps.jsonl:459
- State: part: a check refuses a repository file that copies what a database keeps (CD-060), model prices have one copy (CD-057), and generated files are never edited by hand; a copy that states its age or refuses to be used when stale is not built.
- Links: 5.1; 1.3 (a projection is worked out, a copy is taken); feeds 5.10, 5.13, 5.14

### 5.3 How long a thing lasts is settled when it is made, by where it is put
- Asks: Will this still be here when someone needs it?
- Situation: The agent bus's schema says events are deleted after 30 days; the owner's decision says every event is kept; so no reader can tell from the store how long it keeps things. A platform agent's standing was kept in a file on its machine and went when the machine did. In Karant the source of a board was wiped from the temporary folder three times before it was moved.
- Structure: Every store ends in a known way: a temporary folder is wiped without notice, a session's files go with its machine, a repository lasts once pushed, a managed database lasts while it is paid for and backed up. A thing belongs in a store that outlasts every promise made about it, and that is decided when the thing is made, by what it is, not in a later tidy-up. Where a line is written decides whether it survives the failure it describes.
- Arrives at: lifetime (new; coined from plain English; the idea is Karant's "mortality rung", whose time side Karant borrowed from temporal databases)
- Ideas: b05-087
- Gaps: B10
- Sources: karant/docs/agents/storage.md:64-81 and 207-224; karant/CONTEXT.md:2997-3015; org-brain/knowledge/decisions/CD-055.md:17-21; ss-automation/docs/guides/logging-discipline.md:116 (corrected place for b05-087)
- Analogy: "the board source eaten by the tmp reaper three times before moving to the durable home" | karant/docs/agents/storage.md:72-74
- State: part: one decision keeps every bus event (CD-055) and vendors set an expiry on saved sandbox snapshots; no store of Org Brain states how long it keeps things, and one schema comment contradicts the decision (gap B10).
- Links: 5.1; 1.1; feeds 5.17 and Book 13

### 5.4 What a thing runs on comes first and changes first
- Asks: What has to be there, and in what order, before this works?
- Situation: Code that reads a column the database does not have yet passes every test and fails where it runs; SS Automation's release steps therefore put the store's change first, in capitals: "Deploy Schema Migration FIRST". In Karant a governing file longer than one reader's limit was cut off with "No error, no warning, no marker", and that reader reported confidently on a little over half of it.
- Structure: Everything runs on something else: code on a store's form, on a value it is given, on a runtime, on an outside service. What is depended on comes first and changes first, in a stated order through the layers. Its hard limits and demands, down to where a file must sit to be found at all, are facts the design carries in writing beside it; one that nobody named is invisible until it breaks. At the bottom, the store everything else needs is itself kept by a separate, simpler means.
- Arrives at: dependency (new; from SS Automation and Karant; plain English)
- Ideas: b05-003, b05-005, b05-013, b05-042, b05-051, b05-058, b05-060, b05-064, b05-068, b05-079, b05-125
- Gaps: none
- Sources: ss-automation/docs/guides/infrastructure-application-contract.md:73; ss-automation/docs/adr/007-single-root-terraform-architecture.md:45-47; karant/docs/record/second-engine-transposition-2026-0914.md:139-144; ss-automation/docs/guides/timezone-discipline.md:58 (corrected place for b05-079)
- Analogy: "This is the chicken-and-egg infrastructure - can't use remote state that doesn't exist yet." | ss-automation/docs/adr/007-single-root-terraform-architecture.md:47
- State: part: single cases are built (the platform's schema is made the first time its database is used, and an environment update is applied before a new machine starts work); there is no kept list of what depends on what, and no place where a runtime's limits are written beside the design.
- Links: 5.1; feeds 5.5, 5.10, 5.11

### 5.5 Things break where one part hands to another
- Asks: Each part works; why does the whole not?
- Situation: A nightly chain of steps in SS Automation was checked step by step and each step passed. Run as a chain it failed: one step expected something the step before never sent. The record of it reads "WORKS IN ISOLATION (broken in chain)".
- Structure: Between two parts there is a line across which what each may assume stops being true: another process, another network, another form of data, another permission, another place to run, and in time another phase or a later moment. Each line has what is agreed across it, how that is enforced, and how it fails. Lines are mapped as carefully as parts and checked against named things (this function, this database, this role), never kinds; a failure is first placed at the line it crossed.
- Arrives at: boundary (new; from SS Automation; plain English)
- Ideas: b05-032, b05-035, b05-036, b05-046, b05-120, b05-121, b05-126
- Gaps: none
- Sources: ss-automation/.claude/abstractions/architecture-2026-01-03-cross-boundary-contract-testing.md:13; ss-automation/.claude/commands/architect.md:103-146; ss-automation/.claude/checklists/execution-boundaries.md:637 and 1222; ss-automation/.claude/validations/2026-01-04-nightly-scheduler-workflow-chain.md:307
- Analogy: "Each boundary represents a discontinuity where assumptions, configurations, or type systems change" | ss-automation/.claude/abstractions/architecture-2026-01-03-cross-boundary-contract-testing.md:13
- State: part: single boundaries are enforced (an organisation's rows are kept apart by the schema, CD-038; a sandbox's network is closed); no list of Org Brain's boundaries gives for each what is agreed, how it is enforced and how it fails.
- Links: 5.4; feeds 5.6, 5.9, 5.16; Books 2, 6 and 12 test and cross it

### 5.6 A part can be replaced only where the line was drawn for replacing
- Asks: Could this vendor, runtime or tool be swapped without rewriting what uses it?
- Situation: Karant named one file as the only place that knew which tracker product was in use, so that changing tracker would mean rewriting that file. Four of the tracker's own label words sat outside it, and nothing noticed, because the rule was about where code sat.
- Structure: A boundary defined by where a part sits cannot notice its own breach; one defined by what could be put in its place can. In front of it, work names what is wanted and one table alone turns that into the outside system's word. Behind it, each candidate is described by what it can and cannot do, gives back the same shape of result, and is chosen by scoring it against what must stay true, which has to be written before any evidence is gathered. A rented part stays replaceable only while that table is ours.
- Arrives at: seam (new; from Karant; borrowed from software design, where Feathers' "seam" is a place where behaviour can be changed without editing there, itself taken from sewing; Karant's entry names no source, so confirm)
- Ideas: b05-004, b05-011, b05-018, b05-023, b05-028, b05-041, b05-044, b05-113
- Gaps: none
- Sources: karant/docs/adr/0002-tracker-substrate-seam.md:70-82; karant/CONTEXT.md:114-122; karant/docs/spec/DAYTONA-RUNNER.md:75-78; karant/docs/record/infra-toolbox-recon-2026-0912.md:6-9
- Analogy: "the rent metaphor coined here for its honest connotations: rented capability can be repriced or evicted" | karant/CONTEXT.md:3336-3337
- State: part: a step can run through two mechanisms that take the same run request and give back the same outcome (harness/README.md:173), and the vendor for model calls is chosen by one setting (CD-048); no seam is checked by trying a substitute.
- Links: 5.5, 5.4; feeds 5.21 and Book 10 (build or rent)

### 5.7 The one who acts is not the machine it acts on
- Asks: If the machine is replaced, what is lost?
- Situation: A platform agent's memory tool keeps what it learned on the machine: "A replaced cloud machine starts with none." In Karant a hook was registered in the repository and so moved to every clone, while the script it called stayed on the first machine; on the next machine it was listed and did nothing.
- Structure: What acts is an identity (Book 1). What it runs in is a machine, a process and whatever that machine was given. One identity uses many of these over time and must stay the same one, so nothing that makes it who it is may live only there, and machines are interchangeable only because a store outside all of them is shared. Whatever was written as a fixed place on one machine does not move with the work: it still resolves on the next, wrongly and without an error. What a machine offers, its tools, is part of what can be done on it.
- Arrives at: body (new, ruled in by the inventory; from Karant, which coined it by narrowing the ordinary English word)
- Ideas: b05-010, b05-019, b05-118
- Gaps: none
- Sources: karant/CONTEXT.md:3366-3389; karant/CONTEXT.md:3470-3502; karant/docs/record/gaps.jsonl:471; org-brain/cloud-env/updates/README.md:58
- Analogy: "identity is never constitutive of the body, because if it were, moving would be dying" | karant/CONTEXT.md:3370-3371
- State: part: a cloud session records its own id on the bus and each machine reports which environment updates it has; no record says in which body an act was done, and the word is not yet in code.
- Links: 1.6; 5.1; feeds 5.8, 5.16, Book 13 and Book 16

### 5.8 One identity acts through one session at a time
- Asks: Who is acting as Pia right now, and what if two are?
- Situation: A platform agent's session is replaced by a new one. The old one is still running, and goes on to post a comment under the same name. Elsewhere, work sent to a platform agent waits unanswered: it is on the list, but being listed is not running, and "Nothing starts a session by itself".
- Structure: A session is one stretch during which one identity acts in one body: it is started, can be watched, can be stopped, and ends. The identity outlasts it. At most one is live for an identity; every act presents its session, and a replaced one is refused. A name on a list with no live session does nothing, and advice that nobody carries out does nothing. What runs inside another session's turn, and cannot be started, watched or stopped from outside, is not a session of its own.
- Arrives at: session (new as an entry; from Org Brain; the runtime's own word, borrowed from computing, as in a login session)
- Ideas: b05-061, b05-112
- Gaps: S7
- Sources: org-brain/docs/agent-bus/README.md:24-28, 104-118, 205 and 226-228; karant/docs/record/gascity-agent-model-recon-2026-0927.md:100-110; ss-automation/docs/diagrams/claude-flow-vs-claude-code-explained.md:178-180; org-brain/GLOSSARY.md:13-16
- Analogy: "Calling it back is rehiring it." | org-brain/GLOSSARY.md:29
- State: built (one live session per platform agent, takeover, and refusal of a replaced session are enforced by the bus's functions, not against SQL written by hand). A handoff measured as "no gap across the change" (gap S7) is planned.
- Links: 5.7; 1.6; the existing entry platform agent is taught here; feeds 5.18, 5.19 and Book 13 (put to rest)

### 5.9 The same code runs in separate surroundings, and a mistake stays in one
- Asks: Can something done while trying things out reach the real thing?
- Situation: The list of platform agents shown to every session today includes four that were made for tests. Nothing marks them, so a real session may address work to a fixture.
- Structure: An environment is one complete surrounding for running code: its own stores, its own values, its own network. Keeping surroundings apart limits how far a mistake can spread. Where two are deliberately unlike, the reason is written; whatever they share carries every change to all of them at once, so sharing is refused where the others are not trusted. A thing made for a test belongs to the test's surrounding and never shows on a real list.
- Arrives at: environment (new as an entry; from Org Brain and SS Automation; borrowed from software operations)
- Ideas: b05-076, b05-078, b05-147
- Gaps: F7
- Sources: ss-automation/docs/deployment/MULTI_ENV.md:44-48; ss-automation/docs/guides/shared-virtual-environment.md:267 and 391 (corrected place for b05-078 and b05-076); org-brain/knowledge/decisions/CD-023.md:14; karant/docs/spec/SPRINTS.md:3832-3838
- Analogy: "Reduces blast radius (dev changes can't break prod)" | ss-automation/docs/deployment/MULTI_ENV.md:48
- State: part: each project's database has a production and a preview branch (CD-023) and the bus has two sets of thresholds; test platform agents sit on the production list (gap F7, raised as its own issue).
- Links: 5.1, 5.5, 5.7; feeds 5.10, 5.11, 5.13

### 5.10 A change to the machines reaches every machine, and each says whether it has it
- Asks: How do I know every machine has the new tool?
- Situation: All platform agents need a new tool. Some sessions are running in the middle of a step, some machines have not been built yet, and nobody can walk round them. SS Automation met the same trouble with a fleet of functions and concluded that one list must drive the update, "Ensures no function is forgotten".
- Structure: Machines are many and are made at different moments, so a change to them is itself a kept thing: a numbered step that is safe to run again and is never edited once merged. A new machine gets it when it is built, a running one at its next pause, and both from one declared list. Each machine reports what it has, so one that is behind shows by itself.
- Arrives at: environment update (existing; from Org Brain)
- Ideas: b05-123
- Gaps: none
- Sources: org-brain/cloud-env/updates/README.md:1-25; org-brain/docs/agent-bus/README.md:335-341; org-brain/GLOSSARY.md:18-21; ss-automation/.claude/bug-hunts/2026-01-05-line-bot-no-response.md:283-291
- Analogy: none
- State: built
- Links: 5.7, 5.8, 5.9, 5.2

### 5.11 What makes a value differ decides where it lives
- Asks: Should this value be written in the code, kept in a file, or given from outside?
- Situation: A database's address is typed into the code. It is right on the writer's laptop and wrong everywhere else. SS Automation names what follows from choosing case by case between a constant, a file and a value given from outside: "inconsistency, duplication, and environment contamination".
- Structure: A setting is one value a body is given from outside instead of having it written into what it runs. What makes the value differ decides its home: if it differs by environment, or must not be seen, it is given from one place per environment; if it differs by release, the release step sets it; if it never differs, it is a constant in the code; if it has structure, it is a file. A setting the code needs is part of what the code depends on.
- Arrives at: setting (new, ruled in by the inventory; from Org Brain; plain English)
- Ideas: b05-066, b05-145
- Gaps: none
- Sources: ss-automation/docs/guides/configuration-variation.md:8-30; ss-automation/docs/deployment/DOPPLER_CONFIG.md:17; ss-automation/.claude/CLAUDE.md:113; org-brain/harness/README.md:178
- Analogy: "Configuration has a "variation axis"" | ss-automation/docs/guides/configuration-variation.md:13
- State: part: Org Brain names its settings and keeps their values outside the code and outside the database (CD-038; `routines.mjs` names a setting's prefix, never its value); no stated rule sorts a value by what makes it differ.
- Links: 5.4, 5.7, 5.9; feeds 5.12, 5.14

### 5.12 One run sees one world, and the world is written down
- Asks: What exactly was this run given?
- Situation: Two runs of the same step come out differently, and nobody can say whether the model, the instructions or the tools differed. Karant's answer for its own trials: "three axes, three fields, so a later reader can tell what actually varied". And a program that looks for a required value only when it first reaches for it starts cleanly and fails later, far from the cause; SS Automation's rule is to check every one "at application startup, not when first used".
- Structure: The configuration is the full set of settings a body was given for one unit of work. It is built from layers, each adding to, removing from or replacing what came before, a project's own file over the packaged default. It is read once and checked whole at the start, with no default for a value that is required, so one run cannot see two worlds. And it is recorded with the run, each thing that could differ in its own field.
- Arrives at: configuration (new, ruled in by the inventory; from Org Brain; Karant uses the word for engine, harness and channel taken together)
- Ideas: b05-012, b05-067, b05-091, b05-103, b05-128
- Gaps: S2
- Sources: org-brain/harness/README.md:53-70 and 175-177; ss-automation/docs/guides/configuration-variation.md:136-146; karant/docs/experiments/exp-007-harness-portability.md:56-61; ss-automation/.claude/skills/python-env/SKILL.md:95 (corrected place for b05-091)
- Analogy: "the cockpit is ours (Telegram, the Karant UI), the engine bay is swappable" | karant/CONTEXT.md:2583-2584
- State: part: a step's harness is resolved from layers and each run record carries the mechanism and a fingerprint of what the step loaded; a check of the whole configuration at the start, with no defaults for required values, is not claimed.
- Links: 5.11; Book 4 (run, unit of work); feeds 5.13

### 5.13 What was tested is what ships; only its name moves
- Asks: Is the thing now running the thing that was checked?
- Situation: SS Automation built its code afresh for each environment. The copy that was tested and the copy that went out were never the same thing: "Can't guarantee "what you tested is what you deployed"". And a label that can be moved may point at one build on the day of the test and at another the day after, which is why its rule is "Use immutable image digests, not tags."
- Structure: A verdict belongs to the exact thing that was judged. So the thing is made once and given a mark worked out from its content: the same mark means the same thing in every environment, one mark covers all that makes it behave as it does (code and the knowledge packed with it), and a change to any of it gives a new mark and cancels the verdict. Putting it into use is then moving the name people follow onto a marked thing, and undoing is moving the name back; nothing is rebuilt.
- Arrives at: fingerprint (new as an entry; the word is Org Brain's, in "Calibrated grader" and the harness; borrowed from forensics by way of computing; SS Automation says digest)
- Ideas: b05-049, b05-129, b05-143, b05-146
- Gaps: none
- Sources: ss-automation/docs/deployment/MULTI_ENV.md:446-454; ss-automation/.claude/principles/deployment-principles.md:23-27; ss-automation/docs/deployment/LAMBDA_VERSIONING.md:12-22; org-brain/harness/README.md:177
- Analogy: "The `live` alias is the contract with API Gateway. Until you move that pointer, users get the old code." | ss-automation/docs/deployment/LAMBDA_VERSIONING.md:20
- State: part: built for a step's harness, for a grader (a changed fingerprint makes it uncalibrated) and for a grader prompt (CD-078); not claimed for the platform's own releases, where a merge builds again.
- Links: 5.9, 5.12, 5.2; 1.2 (an entity's mark means nothing; a fingerprint is worked out from content); Book 2 (verdict); Book 7 (release)

### 5.14 A secret has one home and is pointed to, never copied
- Asks: Where may a secret be, and who ever sees it?
- Situation: A session of a platform agent needed a vendor's key and searched its own old transcripts for it, though the key was in the secrets manager (CD-069). In SS Automation a note written to confirm that keys had been copied to a second place ended up carrying the keys themselves.
- Structure: A secret is a setting whose value must not be seen. It has one home, with one point at which it is withdrawn; every other place has a reference to it, its name, or its hash, and whoever writes the reference never has the value. It enters a process when the process starts and never sits in a file of settings. Its home is chosen by who uses it: the running program, or the step that releases it. Whatever reads a secret can repeat it, so a record about a secret names it and never shows it.
- Arrives at: secret (new as an entry; from Org Brain; plain English)
- Ideas: b05-002, b05-136, b05-142, b05-153
- Gaps: none
- Sources: karant/.claude/skills/doppler/SKILL.md:30-52; org-brain/knowledge/decisions/CD-038.md:21; org-brain/knowledge/standards/STD-SEC-001.md:12-14; ss-automation/docs/tmp/MCP_DOPPLER_SETUP.md:174 (where b05-153's words are)
- Analogy: "the value stays in one home with one revoke point, and whoever writes the reference never holds it" | karant/.claude/skills/doppler/SKILL.md:45-46
- State: part: built are a database that keeps a setting's name and never a secret (CD-038), an account key kept only as its hash and shown once, and a machine that gets a placeholder which the network fills in; the rule that an AI agent never reads or prints a secret is instruction only (STD-SEC-001), with one hook that blocks old transcripts.
- Links: 5.11, 5.2; feeds 5.15

### 5.15 A key says who is asking, has a grade, and can be taken back
- Asks: What may this key do, and how is it stopped?
- Situation: A platform agent's command needs to add one record. The limited login made for that is missing on this machine; the owner's full login is present and would work. In Karant a token that had run out did not fail: every question came back with no rows, and an empty answer was read as an empty store.
- Structure: A credential is a secret that shows a service which identity a request comes from. It has a grade: what it may do follows from which key it is, so reading and writing are split by the key and not by a promise. It is made for one user of it, ends on a date, can be rolled over, and is withdrawn at one point, which only works on a machine that reports in. When the right key is missing the act fails; it never falls back to a stronger one.
- Arrives at: credential (new, ruled in by the inventory; from Org Brain's research; borrowed from security practice)
- Ideas: b05-015, b05-110
- Gaps: none
- Sources: org-brain/GLOSSARY.md:53-56 and 88-91; org-brain/docs/account-keys.md:1-33; karant/docs/record/capability-trials.jsonl:23; karant/docs/spec/RUNNER.md:467-470
- Analogy: none
- State: built: account keys are minted, end on a date, roll over and are revoked, and a guarded write fails at once without the limited login.
- Links: 5.14; 1.6 (how an identity is recognised); Book 3 (whose authority a key acts with); the existing entries account key and guarded write are taught here

### 5.16 Untrusted work gets walls first and doors one at a time
- Asks: What can code that nobody has read yet reach?
- Situation: A phase agent installs packages and runs code a model wrote minutes ago. If that code can reach the network and the platform's keys, one mistake or one planted line in a package reaches everything. Karant put it plainly: "Running model-written code is the most dangerous thing this product will ever do."
- Structure: A sandbox is a body made for one piece of work and opened with nothing: no network, no keys, and only the files the job needs; the source material never enters. Each door is opened by name and for one act. The list of hosts it may reach is itself the wall: what cannot be reached cannot be leaked to. Walls come first because mixing cannot be undone afterwards. Inside it the real application is run and checked before anyone else sees it, and running it somewhere sealed changes where it ran, not what was shown.
- Arrives at: sandbox (new as an entry; from Org Brain; borrowed from computer security, which took it from the children's sandbox)
- Ideas: b05-029, b05-030, b05-104, b05-107, b05-108, b05-114
- Gaps: none
- Sources: org-brain/knowledge/standards/STD-SEC-005.md:12; org-brain/knowledge/decisions/CD-028.md:14-22; karant/docs/spec/RUNNER.md:226-250; karant/docs/record/s2l-bench-2026-0907.md:128-131
- Analogy: "a tenancy poka-yoke (cannot exfiltrate)" | karant/docs/record/capability-trials.jsonl:23
- State: built (STD-SEC-005, enforced in `lib/run-config.mjs` and `lib/implementation.mjs`; CD-028).
- Links: 5.7, 5.5, 5.15; feeds 5.17

### 5.17 Whatever is started goes on costing until someone ends it
- Asks: What is still there that nobody needs, and who ends it?
- Situation: On 18 Dec 2026 an inventory of Org Brain found 277 sandboxes and 671 saved snapshots, 108 GB, left behind by workflow runs. Each had been started for a reason; nothing had been asked to end them. The owner's words: "no orphaned sandboxes, builds, or other resources".
- Structure: A resource is anything that, once started, goes on costing or taking up room until it is ended: a sandbox, a machine, a saved snapshot, a key, a test fixture, and every extra part put in between. Starting is one act and ending is another that someone must own, so each resource is known together with what keeps it alive and what ends it. One that nothing keeps alive any more is an orphan: a watch finds it, stops it and records the stop. Cleaning up is checked, not trusted, and a check on a resource ends with the resource.
- Arrives at: resource (new as an entry; from Org Brain's `lib/resources.mjs`; borrowed from operating systems, where a resource is acquired and released), with orphan (new; from Org Brain) as the resource nothing keeps alive
- Ideas: b05-065
- Gaps: none
- Sources: org-brain/lib/resources.mjs:1-17; karant/docs/spec/DAYTONA-RUNNER.md:70; karant/CONTEXT.md:2133-2160; karant/docs/spec/SPRINTS.md:3806-3809
- Analogy: "An UNBOUND check survives what it watched and reports on something no longer there, which reads as a fault and is a ghost." | karant/CONTEXT.md:2134-2136
- State: part: a watch finds running sandboxes that nothing keeps alive, stops them and records each stop; snapshots are only reported; an old cloud session is archived by a person; there is no one list of every kind of resource, and test platform agents stay listed (gap F7).
- Links: 5.16, 5.8, 5.3, 5.9; feeds Book 10 (cost) and Book 13

### 5.18 Work in hand belongs to a session only for a while
- Asks: What becomes of work a session took and never finished?
- Situation: A session claims a piece of work and its machine is stopped. Nothing says the work was abandoned. It stays claimed, and nobody else may take it.
- Structure: A claim is given for a stated time and renewed by signs of life. When the time runs out, the work goes back to the queue for another to take, with its notes. Attempts are counted and capped, after which the work is set aside for a person. Two takers never wait on each other and never get the same item. Whether a worker fetches its work or is sent it depends only on whether it can be reached.
- Arrives at: lease (new as an entry; the agent bus's word; borrowed from distributed systems, which took it from the letting of property)
- Ideas: b05-024, b05-025
- Gaps: none
- Sources: org-brain/docs/agent-bus/README.md:19-22 and 223; org-brain/docs/agent-bus/schema.sql:81-90; karant/docs/spec/RUNNER.md:205-215; karant/docs/spec/DAYTONA-RUNNER.md:31-34
- Analogy: "a **reaper** that releases stale claims" | karant/docs/spec/RUNNER.md:214
- State: built (a claim on the bus lasts 15 minutes, is renewed by heartbeats and progress, and returns to the queue when it runs out; an item is parked after its allowed attempts).
- Links: 5.8; Book 4 (taking work); feeds 5.19, 5.20

### 5.19 Silence is not health
- Asks: How do we know it is still running, and that our "stop" reached it?
- Situation: A worker in Karant whose key had run out was answered "no work" each time it asked, and went on asking. From outside it looked like a quiet day: "the factory is quiet". On Org Brain's bus a session that stops reporting may have been archived, deleted, stopped by the cloud, or gone deaf, and the bus cannot tell which.
- Structure: Whether something is alive cannot be read from its not complaining. The running thing reports on an interval, and the age of its last report, read against the clock, says available, silent or lost; this is a projection that reads the clock, not a status. A service's report tests its connections outward, not only itself. A remote worker that cannot reach home stops, and reporting in is also how a withdrawal reaches it. To learn that something is ready, ask it; never wait a fixed time and assume.
- Arrives at: heartbeat (new as an entry; the agent bus's word; borrowed from distributed systems, which took it from medicine)
- Ideas: b05-027, b05-082, b05-100
- Gaps: none
- Sources: org-brain/docs/agent-bus/README.md:208-228; karant/docs/spec/RUNNER.md:455-470; ss-automation/docs/guides/two-layer-drive-api.md:67-69 (corrected place for b05-082); agent-kernel-mcp/resources/.claude/skills/deployment/SKILL.md:330-340
- Analogy: "A session's doorbell (`agentctl watch`) sends a heartbeat on an interval." | org-brain/docs/agent-bus/README.md:210
- State: built (heartbeats, the five readings and the sweep that ends lost sessions run on the bus; the bus cannot stop a cloud session, only refuse it).
- Links: 5.8, 5.18, 5.15; 1.3 and 1.4 (the bus calls this reading a status; Book 1 says a status never reads the clock)

### 5.20 Anything may happen twice, so every step is safe to repeat
- Asks: After a crash, may the work simply be run again?
- Situation: In Karant a charge was to be made only once per job, by a key that must be unique. The key was built from the clock, so every retry had a new key, every retry charged again, "and the first symptom is an invoice". On Org Brain's bus a session presses Approve and its machine stops before it can say so; the next session is given the same item.
- Structure: Delivery is at least once: a scheduled run can be skipped or fire twice, and a lease can run out after the act but before its record. So each step is written to leave the same result whether done once or several times: keyed on something taken from stored facts, never from a clock or a random value, with a note written before and after any act on the outside world and read before repeating it. Whatever waits, for a person or a later step, waits as a kept record and never inside a running process, so a restart finds it.
- Arrives at: safe to repeat (new; coined in plain words for what mathematics and distributed systems call idempotent)
- Ideas: b05-017, b05-026, b05-031
- Gaps: none
- Sources: karant/docs/spec/PHASE-1.md:270-277; karant/docs/spec/SPRINTS.md:900-908; org-brain/docs/agent-bus/README.md:22; karant/docs/record/gaps.jsonl:465
- Analogy: none
- State: part: a delegate agent's decision carries a key that makes a repeat harmless (`lib/agent-api.mjs`), and the bus gives a platform agent one copy of an event; the note before and after an outside act is an instruction to sessions, not something the bus enforces.
- Links: 5.18; 1.1; Book 4 (an obligation is how waiting on a person is kept); the data-flow book of the database phase

### 5.21 A fall-back is chosen before the failure, and the result says which one was used
- Asks: When the first choice fails, what happens, and can I tell that it happened?
- Situation: Karant fetched material through one provider with no second choice declared; when that provider's allowance ran out, one refusal failed a whole batch and a queue of fifteen items stalled. In SS Automation a report could be built from a live source, a second source or stored data, and its reader needed to know which.
- Structure: What to do when a part fails is decided while judgment is clear: an ordered list of stand-ins that were tried beforehand, behind one door, with the condition that moves to the next, which may be a failure or a spent allowance. Each kind of failure has its own ordered remedies. A part that keeps failing is switched off and the work goes on in a named weaker mode. The result records which source gave it. A fall-back nobody declared is a fault, above all a silent move to something stronger or dearer.
- Arrives at: fallback (new; from SS Automation and from Karant's "failover order"; borrowed from reliability engineering, the switching-off being Nygard's circuit breaker)
- Ideas: b05-077, b05-094, b05-150, b05-151
- Gaps: none
- Sources: ss-automation/docs/report-generation/mcp-financial-analysis-integration.md:649, 922 and 999-1002 (b05-150's words are at 649 and 922); karant/CONTEXT.md:2475-2493; ss-automation/docs/guides/shared-virtual-environment.md:129 (corrected place for b05-077); org-brain/knowledge/decisions/CD-048.md:19
- Analogy: "Circuit breaker pattern (auto-disable failing MCPs)" | ss-automation/docs/report-generation/mcp-financial-analysis-integration.md:1001
- State: part: what is built is the refusal (a guarded write never uses a stronger login, model calls never change vendor by themselves under CD-048, and reaching the spend cap stops the work). A declared order of stand-ins, with the one used recorded in the result, is planned.
- Links: 5.6, 5.15, 5.19; Book 10 (allowances and cost); Book 12

## Fates

b05-001 placed 5.2
b05-002 placed 5.14
b05-003 placed 5.4
b05-004 placed 5.6
b05-005 placed 5.4
b05-006 out later: a standard result line for commands; second round on command lines
b05-007 out later: one function for every caller is a programming-interface form; second round
b05-008 out later: same subject as b05-007; second round on interfaces
b05-009 placed 5.2
b05-010 placed 5.7
b05-011 placed 5.6
b05-012 placed 5.12
b05-013 placed 5.4
b05-014 placed 5.2
b05-015 placed 5.15
b05-016 placed 5.2
b05-017 placed 5.20
b05-018 placed 5.6
b05-019 placed 5.7
b05-020 moved 6: keeping transport apart from the record is the Communication book's subject
b05-021 placed 5.1
b05-022 merged b05-013
b05-023 placed 5.6
b05-024 placed 5.18
b05-025 placed 5.18
b05-026 placed 5.20
b05-027 placed 5.19
b05-028 placed 5.6
b05-029 placed 5.16
b05-030 placed 5.16
b05-031 placed 5.20
b05-032 placed 5.5
b05-033 merged b05-066
b05-034 merged b05-120
b05-035 placed 5.5
b05-036 placed 5.5
b05-037 merged b05-052
b05-038 out later: the form of a command line; second round
b05-039 out later: plain-language front for tools; second round on interfaces
b05-040 out later: tiers of one tool's interface; second round on tools
b05-041 placed 5.6
b05-042 placed 5.4
b05-043 merged b05-049
b05-044 placed 5.6
b05-045 merged b05-044
b05-046 placed 5.5
b05-047 out later: access against know-how is about tools and skills; second round
b05-048 out later: same subject as b05-047; second round on tools
b05-049 placed 5.13
b05-050 out local: a workaround for one platform's cache
b05-051 placed 5.4
b05-052 placed 5.2
b05-053 out later: the form of a command line; second round
b05-054 out later: naming of commands; second round
b05-055 out later: naming of commands; second round
b05-056 out later: naming of commands; second round
b05-057 out later: kinds of skill belong to the round on tools and skills
b05-058 placed 5.4
b05-059 out later: state passed from step to step is data flow; database phase
b05-060 placed 5.4
b05-061 placed 5.8
b05-062 merged b05-061
b05-063 placed 5.2
b05-064 placed 5.4
b05-065 placed 5.17
b05-066 placed 5.11
b05-067 placed 5.12
b05-068 placed 5.4
b05-069 merged b05-052
b05-070 merged b05-052
b05-071 placed 5.2
b05-072 merged b05-071
b05-073 placed 5.2
b05-074 merged b05-051
b05-075 moved 14: a pattern states where it does not apply
b05-076 placed 5.9
b05-077 placed 5.21
b05-078 placed 5.9
b05-079 placed 5.4
b05-080 merged b05-042
b05-081 out local: how one project split a workflow tool from its Python code
b05-082 placed 5.19
b05-083 out local: one runtime's rule for starting helpers side by side
b05-084 merged b05-128
b05-085 out later: one server's list of tools; second round on tools
b05-086 merged b05-066
b05-087 placed 5.3
b05-088 out later: the form of a command line; second round
b05-089 merged b05-049
b05-090 merged b05-142
b05-091 placed 5.12
b05-092 out later: how a tool's helper is called; second round on tools
b05-093 out later: tiers of one tool's interface; second round on tools
b05-094 placed 5.21
b05-095 out later: how tools are described to an AI agent; second round
b05-096 merged b05-128
b05-097 merged b05-129
b05-098 out local: how one workflow tool's update call behaves
b05-099 merged b05-049
b05-100 placed 5.19
b05-101 merged b05-142
b05-102 merged b05-141
b05-103 placed 5.12
b05-104 placed 5.16
b05-105 out later: logging what a tool lacks belongs to the round on tools
b05-106 moved 6: describing an exchange apart from any channel is Communication's subject
b05-107 placed 5.16
b05-108 placed 5.16
b05-109 out later: input and output contracts of a capability; second round on interfaces
b05-110 placed 5.15
b05-111 out duplicate-of-book: the glossary's Command entry already says it
b05-112 placed 5.8
b05-113 placed 5.6
b05-114 placed 5.16
b05-115 placed 5.1
b05-116 placed 5.2
b05-117 placed 5.2
b05-118 placed 5.7
b05-119 placed 5.1
b05-120 placed 5.5
b05-121 placed 5.5
b05-122 out later: the form of a command line; second round
b05-123 placed 5.10
b05-124 merged b05-068
b05-125 placed 5.4
b05-126 placed 5.5
b05-127 merged b05-142
b05-128 placed 5.12
b05-129 placed 5.13
b05-130 merged b05-143
b05-131 out later: what a command does and prints; second round
b05-132 out later: how a tool's helper is called; second round on tools
b05-133 out too-thin: the source shows one service's link forms, not a claim about addresses
b05-134 out later: a standard header for skills; second round on tools
b05-135 out later: naming of commands and skills; second round
b05-136 placed 5.14
b05-137 merged b05-046
b05-138 merged b05-046
b05-139 merged b05-049
b05-140 merged b05-143
b05-141 placed 5.2
b05-142 placed 5.14
b05-143 placed 5.13
b05-144 out later: the form of a command line; second round
b05-145 placed 5.11
b05-146 placed 5.13
b05-147 placed 5.9
b05-148 out later: bundling tools by role; second round on tools
b05-149 out later: classes of tool by who uses them; second round on tools
b05-150 placed 5.21
b05-151 placed 5.21
b05-152 out later: one shape for every tool call; second round on interfaces
b05-153 placed 5.14

## Entries

store | new | 5.1 | A place whose job is to keep things of stated kinds, which says who may write there and whether it records who wrote.
copy | new | 5.2 | The same content kept in a place that is not its home: never changed there, refreshed from the home, and marked as a copy.
lifetime | new | 5.3 | How long a store keeps what is put in it and what ends it; settled for a thing when the thing is made.
dependency | new | 5.4 | Something that must be there first, in a known form, for another thing to work.
boundary | new | 5.5 | A line between two parts across which what each may assume changes.
seam | new | 5.6 | A boundary drawn so that what is behind it can be replaced without changing what is in front of it.
body | new | 5.7 | The machine and process an identity runs in at one time, with what that machine was given.
session | new | 5.8 | One stretch, from start to end, during which one identity acts in one body.
platform agent | existing | 5.8 | A named AI worker that builds and runs Org Brain; the name is the identity and its sessions are replaced.
environment | new | 5.9 | One complete surrounding for running code, with its own stores, values and network, kept apart from the others.
environment update | existing | 5.10 | A kept, numbered change to the machines platform agents run on, applied to new machines when built and to running ones at their next pause.
setting | new | 5.11 | One value a body is given from outside instead of having it written into what it runs.
configuration | new | 5.12 | The full set of settings a body was given for one unit of work, read once at the start and recorded with the run.
fingerprint | new | 5.13 | A mark worked out from a thing's content, so that the same mark means the same thing.
secret | new | 5.14 | A setting whose value must not be seen; it has one home and is referred to elsewhere, never copied.
credential | new | 5.15 | A secret that shows a service which identity a request comes from; it has a grade, an end and a way to be taken back.
account key | existing | 5.15 | A credential a person mints for a tool that acts for them, with that person's permissions and no more.
guarded write | existing | 5.15 | A write that can happen only through a command over a limited login, and fails when that login is missing.
sandbox | new | 5.16 | A body made for one piece of untrusted work, opened with no network and no keys, each door opened by name.
resource | new | 5.17 | Anything that, once started, goes on costing or taking up room until someone ends it.
orphan | new | 5.17 | A resource that nothing keeps alive any more.
lease | new | 5.18 | A claim on a piece of work given for a stated time, renewed by signs of life and returned when it runs out.
heartbeat | new | 5.19 | A report, sent on an interval by whatever is running, that it is still running.
safe to repeat | new | 5.20 | Said of a step that leaves the same result whether it is done once or several times.
fallback | new | 5.21 | A stand-in chosen in advance for when a part fails, used in a declared order and named in the result.

## Disagreements and doubts

- **Poles changed.** The input proposed "the thing kept | where it is kept". That covers stores only, which is under half of the owner's list (environments, sessions, machines, keys, cleanup, failure). "What is carried | what carries it" covers both halves with one tension: the record, the identity, the work and the secret must stay the same and outlast; the store, the machine, the session and the key are replaceable and end. The opening quote is that sentence in Karant's words. Second choice for the quote, if the owner wants the store side in front: "a datum's rung must outlive every promise made about it" (karant/CONTEXT.md:3000-3001).
- **The input is thin exactly where the owner's list is thick.** Of 153 ideas, 30 are marked later (29 on command lines, tools and interfaces, one on data flow), and most of the rest are about boundaries, releasing and settings in one project's cloud. Stores, lifetime, sessions, cleanup and restart have few ideas (5.1 has three, 5.3 one, 5.17 one). Those sections rest on gaps B10, S1, S7 and F7, on Karant's `docs/agents/storage.md` and glossary entries (Body, Mortality rung, Integrity of a store, Bound check, Failover order), and on what Org Brain has already built (the agent bus, `lib/resources.mjs`, sandboxes, account keys). A writer should read those before the ideas.
- **Twenty new words is a lot for "fewest words, furthest apart".** The ones I would give up first: orphan (say "a resource nothing keeps alive"), copy (say "not its home"), safe to repeat (keep as a rule in 5.18), lifetime (a line on the store entry). The inventory had ruled five of the words in already (body, setting, configuration, credential, and the existing entries).
- **Four words reopen "local" rulings of the inventory.** Seam is taken as an entry. Karant's Mortality rung, Reach and Bound check are used as ideas under lifetime, sandbox and resource without their words. Integrity of a store (gap S1) is named in 5.1 and left to the database phase.
- **Boundary is needed earlier than Book 5.** The inputs of Books 2, 6 and 12 lean on it heavily (testing the crossing, what crosses a boundary). Book 2 may not use a word Book 5 defines. Either Book 2 defines boundary and 5.5 becomes a section about its infrastructure kinds, or Book 2 uses it as plain English. Needs one ruling.
- **Environment has two senses in Org Brain today.** The setup a cloud machine is built from (as in "environment update", "cloud environment") and production against preview. The glossary already warns off "Vercel environment". 5.9 treats them as one idea (a complete surrounding kept apart from others); if the owner wants two words, 5.9 splits.
- **Sources disagree on copies.** Karant's settings recon says a second canonical copy "would create the drift problem this repo does not currently have"; SS Automation copies its shared rules to every project by a sync script and lists the drift as a known problem. 5.2 sides with Karant on homes (one) and takes SS Automation's rules for how a copy must behave.
- **Sources disagree with Org Brain on fall-backs.** SS Automation plans chains of stand-ins and a weaker mode; Org Brain has decided against any automatic change of vendor (CD-048) and a guarded write never falls back. 5.21 reconciles them as "declared in advance or not at all", and marks the declared chain as planned. The owner may prefer that Org Brain's word is simply "no fall-back".
- **Org Brain disagrees with itself in three places this book touches.** The bus schema's comments say events are deleted after 30 days while CD-055 keeps them all (gap B10). The bus calls a reading taken from the clock a status, against Book 1 (5.19). Test platform agents are on the production list (gap F7).
- **Karant's body includes its keys and its network** ("an envelope with credentials and egress"). Here body comes before credential, so 5.7 defines it without them and 5.16 (sandbox) carries the envelope. A writer may prefer to move Part IV ahead of Part III.
- **Existing entries the inventory gave to Book 5 that this outline does not teach.** Put to rest and agent profile fit Book 13 better now that it exists. Agent identity (to be renamed agent accounts) with suspend, reactivate and retire could sit in 5.15 or in Book 3. Context could sit beside configuration in 5.12, or in Book 2. Request trace id and Eve trace id look like Book 6 or 8. Spend cap, spend reservation and model price look like Book 10. Assignment is given to Book 4 by gap S8 and to Book 5 by the inventory "because it uses body"; if it stays in Book 4, Book 4 uses a Book 5 word.
- **Release has no entry here.** 5.13 explains the mechanism (a name moved onto a fingerprinted thing) in plain words and leaves the word to Book 7.
- **The line with the data-flow book.** I kept only what bears on failure and restart (5.20). b05-059 went to the database phase. If the owner reads 5.20 as data flow, its three ideas go there too and 5.18 keeps the rule.
- **One source must not be opened for quotation.** b05-136 is placed in 5.14 as an idea only; its file is not listed under Sources because it contains plain-text keys.
- **Places corrected.** Nine placed ideas had no resolved path in the input; I found their words and give the place in each section's Sources line (b05-071, 073, 076, 077, 078, 079, 082, 087, 091). b05-150's two halves are at lines 649 and 922 of its file.
- **"Later" ideas worth coming back to in the second round.** One function for every caller (b05-007, 008), one result line with refusal told apart from failure (b05-006), logging a missing tool as a gap (b05-105, built in Org Brain as CD-069), and access kept apart from know-how (b05-047, 048). The 109 reader notes on tools all belong to that round.
- **The given "can".** `ENTRY-FORM.md` says Book 5 takes "can" as given. No section names it; the writer should say in the book's last section that dependency, credential and sandbox all rest on it.
- **No place in the set.** b05-133 (an address says how a thing is reached) had too little behind it; the idea may return with the citation scheme (gap H3).
