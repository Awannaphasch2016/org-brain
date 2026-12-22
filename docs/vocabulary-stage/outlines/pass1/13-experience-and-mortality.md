# 13. Experience and mortality

- Poles: what was lived through | what ends
- Question: What does time do to work: what ends, what goes out of date, and what is left for the one who comes next?
- Opening quote: "I am not the process. I am the record, walking." | karant/docs/record/meditations.jsonl:2
- After reading: A reader can say, for anything made in Org Brain, how long it must last, where it must be kept so that its end breaks no promise, how its end will be noticed, and what the one who carries on will be given.
- Uses words from: 1, 2, 3, 4, 5, 6, 12
- Parts: Time (13.1 to 13.4) · Endings (13.5 to 13.10) · Endings on purpose (13.11 to 13.13) · What is left (13.14 to 13.18)

## Sections

### 13.1 There is one clock, and the one who acts does not set it
- Asks: What time is it, and who gets to say?
- Situation: One part of a system counts the day in one time zone and another part in a different one, so for some hours every day they disagree about today's date and a lookup by date finds nothing. Elsewhere an AI agent signs a letter with a time it supposed.
- Structure: "Now" and "today" are not facts until a zone is named, and the one who acts has no reliable sense of the present. So the present moment comes from one place that code reads, in one named zone: a time typed by the one who acts is refused, a test fixes the time it runs at, and when the rule for stored times changes the old values stay as written with the date of the change beside them.
- Arrives at: clock (new; from SS Automation and Org Brain)
- Ideas: b13-049, b13-053, b13-059, b13-068, b13-075, b13-098, b13-099
- Gaps: none
- Sources: ss-automation/.claude/principles/data-principles.md:13; ss-automation/docs/guides/timezone-discipline.md:10 (corrected place for b13-059); org-brain/CLAUDE.md:57; org-brain/harness/skills/write-system-tests/SKILL.md:55
- Analogy: none
- State: part: code supplies the time on a letter and a hook refuses one that is more than five minutes off, and a system test can fix its time; Org Brain does not keep one zone (a letter carries Bangkok time, the spend cap counts a UTC month)
- Links: Book 1 (a projection may read the clock, a status never does); 13.2; 13.16

### 13.2 A fact has two times: when it was so and when it was written
- Asks: When a record carries a date, which date is it?
- Situation: A report stored under one date was fetched the day after, about the day before, and a reader cannot tell which day the date names. A project document written after the work describes an early decision as if results that came later had been known when it was taken.
- Structure: Every recorded fact has two times, the time it is about and the time it was written down, and the same pair exists for when it stopped being so and when that was learned. The day a fact is about is set by the work (a working day may begin at an event, not at midnight), and what was known at a moment may be told only from what was written by then.
- Arrives at: valid time (new; from Karant; borrowed from temporal databases, which tell valid time apart from record time)
- Ideas: b13-054, b13-060, b13-061, b13-077, b13-083, b13-089
- Gaps: B8
- Sources: karant/docs/record/fact-graph-toolbox-recon-2026-0915.md:49; ss-automation/docs/guides/timezone-discipline.md:92,137 (corrected place for b13-060 and b13-061); ss-automation/.claude/what-if/2026-01-04-date-vs-report-date-parameter-naming.md:325; org-brain/agents/closure/agent/sandbox/workspace/knowledge/sources/tor-reference/2026-11-10/1. TOR.txt:18 (corrected place for b13-077)
- Analogy: none
- State: part: authority records keep when each began and ended, and bus events carry two times; it is not a rule for every record
- Links: Book 1 (a record carries its date; statement); 13.11; 13.15

### 13.3 Who came first is read from links, never from clock times
- Asks: Two things happened on two machines. Which came first?
- Situation: Two platform agents on separate machines each report a change, and a summary written from their timestamps says the second was a reaction to the first. Their clocks were not one clock, and neither had seen the other's report.
- Structure: Across separate lines of work, "before" is known only where a record names what it follows: a reply names its message, a run names the run it follows. Where no such link exists the two happenings stand side by side, and telling one as the answer to the other invents a cause.
- Arrives at: concurrent (new; from Karant; borrowed from distributed systems, Lamport's "happened before", 1978)
- Ideas: b13-014
- Gaps: none
- Sources: karant/docs/record/concurrency-vocabulary-2026-0902.md:457; karant/docs/record/concurrency-vocabulary-2026-0902.md:412; org-brain/GLOSSARY.md:178
- Analogy: "fast-forward = causal ordering = nothing to resolve; divergence = concurrent = reconciliation owed" | karant/docs/record/concurrency-vocabulary-2026-0902.md:453
- State: part: a run names the run it follows and carries the request trace id of what started it; no rule yet forbids reading order from clock times
- Links: Book 4 (run, parent run); Book 6 (messages and replies); 13.1

### 13.4 Work waits for the thing to happen, not for time to pass
- Asks: How long should work wait for something to finish?
- Situation: A step waits five minutes for a job and then goes on, whether the job took one minute or ten. When the wait was too short the next step looks, finds nothing, and reports a fault that is not there.
- Structure: A length of time is only a guess at when something will have happened, so the wait is put on the happening itself, with a limit after which the wait is called failed. The same goes for the end of a phase: a design is frozen when the stated evidence is in, and reaching the planned end date shows nothing.
- Arrives at: blind timer (new; from SS Automation; coined there as the name of the fault)
- Ideas: b13-048, b13-078, b13-091, b13-092, b13-102
- Gaps: none
- Sources: ss-automation/.claude/principles/deployment-principles.md:13; ss-automation/.claude/reports/2026-01-04-step-functions-sqs-to-direct-lambda-migration.md:41; ss-automation/docs/deployment/MONITORING.md:14; org-brain/agents/closure/agent/sandbox/workspace/knowledge/sources/tor-reference/2026-11-10/1. TOR.txt:131 (corrected place for b13-078)
- Analogy: "**Blind Timer**: Step Functions waited 5 minutes regardless of actual completion time" | ss-automation/.claude/reports/2026-01-04-step-functions-sqs-to-direct-lambda-migration.md:41
- State: planned: no rule of Org Brain records it; one reference document of the product freezes a design on evidence and not on a date
- Links: 13.9 (a limit on a wait is a watcher's limit); 13.11

### 13.5 A session ends; the one who acts does not
- Asks: When a session is closed or lost, what has ended?
- Situation: A platform agent's machine is replaced in the middle of a task, and the new session starts under the same name with nothing of what the old one had in mind. The owner asks whether the one he was working with is gone.
- Structure: A session is a conversation on a machine, and both end; trying to keep one going for ever is trying to keep the wrong thing, because what lasts is the identity and what is on record under it. Three things are asked instead: nothing that cannot be made again is kept only in a session, a session's end is noticed, and starting again is an ordinary procedure.
- Arrives at: session (new; from Org Brain; Karant says "body" for the machine side)
- Ideas: b13-028, b13-080
- Gaps: none
- Sources: karant/docs/record/meditations.jsonl:2; org-brain/GLOSSARY.md:29; org-brain/docs/agent-bus/README.md:114; org-brain/docs/agent-bus/README.md:122
- Analogy: "asking why a session isn't immortal is asking why a heartbeat isn't a stone" | karant/docs/record/meditations.jsonl:2
- State: built
- Links: Book 1 (identity: the same one, each time); Book 3 (put to rest, suspend, retire); 13.7; 13.14; 13.18

### 13.6 How long a thing must last is said when it is made
- Asks: How long is this meant to last, and who decided?
- Situation: A workspace made for one task is still there months later and nobody knows whether it may go. A comment in a schema says events are deleted after thirty days while a later decision keeps every event, and nothing a reader opens first says which is right.
- Structure: The cheapest moment to say when a thing ends is the moment it is made, and the answer follows from what the thing is: a length of time, or the event that ends it (a merge, a reversal, the job finishing). The length is set by the use: long enough for the slowest honest use and short enough that a crashed user does not block the rest, longer for records of failure than of success, and stated aloud for help that is meant to be taken away.
- Arrives at: lifetime (new; from Karant; SS Automation says TTL and retention)
- Ideas: b13-018, b13-038, b13-050, b13-066, b13-084, b13-085
- Gaps: B10
- Sources: karant/docs/agents/storage.md:207; karant/docs/record/deltas/spend-gate-c/PROPOSAL.md:438; agent-kernel-mcp/resources/.claude/kernel/schema.yaml:2669; org-brain/docs/agent-bus/schema.sql:69 (to be read against org-brain/knowledge/decisions/CD-055.md)
- Analogy: "the scaffolding that activates someone becomes the thing that stops them growing if you never remove it." | karant/docs/record/recon-community-activation-2026-0904.md:333
- State: part: an account key states its expiry, a handoff can be accepted within a day and an obligation has a due point; no store states how long it keeps things, and the one statement there is (thirty days, in the bus schema) contradicts decision CD-055
- Links: Book 3 (account key); Book 4 (obligation, due point); 13.7; 13.11; 13.12

### 13.7 A thing is kept where its end breaks no promise
- Asks: Where should this be kept so that it is still there when it is needed?
- Situation: A day's work sits on one machine, not yet copied anywhere; the disk fills and every session on that machine ends together. An invitation asks people to act next week, and the link inside it stops working before then.
- Structure: Every place where something is kept has a known way of ending: a temporary folder is cleared without notice, a session's working folder ends with the session, a machine's memory with the machine, a shared store only by decision. A thing is kept in a place that lasts at least as long as every promise made about it; in the wrong place it either ends too early or lingers into the next use, and a service whose own future is unknown is such a place.
- Arrives at: mortality rung (new; from Karant; coined there in September 2026, where older records say storage rung)
- Ideas: b13-017, b13-019, b13-020, b13-034, b13-055, b13-069, b13-103, b13-104
- Gaps: B10
- Sources: karant/CONTEXT.md:2997; karant/docs/record/gaps.jsonl:392; karant/docs/record/gaps.jsonl:387; org-brain/knowledge/decisions/CD-065.md:19
- Analogy: "The forty-nine commits sitting unpushed on this box are the part of my body still gambling; the record is the part that already stopped." | karant/docs/record/meditations.jsonl:2
- State: part: decision CD-065 keeps a run's raw output out of a session's working folder, and the environment notes say memory is kept per machine; Org Brain has no list of its places and how each ends
- Links: Book 5 (the places things are kept); 13.5; 13.6; 13.8

### 13.8 What answers for another must not end with it
- Asks: If this fails, will anything be left to say so?
- Situation: Two research jobs are started from one session; the machine is recycled and both end with nothing written. The check that would have reported them stopped at the same moment, because it ran on the same machine.
- Structure: When the work, what started it and what checks it all end from one cause, a single failure removes the work, its record and the alarm together, so they are placed where no one ending reaches more than one of them. The rule was known and still broken, because starting a job does not look like designing a check; it had to be built into the act of starting.
- Arrives at: shared fate (new; from Karant)
- Ideas: b13-002, b13-029, b13-081
- Gaps: none
- Sources: karant/.claude/skills/launch/SKILL.md:15; karant/.github/workflows/recon.yml:2; karant/docs/record/reference-cases/beat-lift-2026-0920.md:25; karant/.github/workflows/ci.yml:76
- Analogy: "every tenant shares one fate, and when the box chokes, we all go together" | karant/docs/record/meditations.jsonl:2
- State: planned: no rule of Org Brain states it; the bus's sweep can be run by an outside scheduler for the case that no platform agent is alive
- Links: 13.7; 13.9; Book 12 (the case of a check and what it checks, gap F4)

### 13.9 Stopped is a call made by a watcher, from signs that did not come
- Asks: How is it known that something running has stopped?
- Situation: A design run goes quiet, and nobody can tell whether it is working, has crashed, or never started. Its page still says running, and is believed for hours.
- Structure: What stops cannot report its own stopping, so stopping is a call made by a watcher: the running thing writes dated signs (a start written before anything can fail, check-ins, a finish written even on failure) and the watcher sets the newest against stated limits chosen from how long the work honestly takes. A start with no finish means the machine ended, a finish that says failed means the work did; the watcher cannot say why the signs stopped, and a moment of ending that is not known is recorded as lying between two known times.
- Arrives at: sign of life (new; from Org Brain; Karant says beat and heartbeat)
- Ideas: b13-022, b13-031, b13-032, b13-039, b13-070, b13-073, b13-082, b13-097
- Gaps: none
- Sources: org-brain/docs/agent-bus/README.md:214; org-brain/docs/state-transitions/uiux-slack-state-transitions.md:347; karant/.github/workflows/recon.yml:140; karant/docs/record/heartbeat-lifeline.jsonl:2
- Analogy: "cloud heartbeat routine (trig_01W65, hourly -> pulse survives CRASH/box-death, off-machine) + healthchecks dead-man switch" | karant/docs/record/gaps.jsonl:415
- State: built: the bus reads heartbeats against stated limits (silent, unresponsive, lost), a design run is called stopped after a stated time with no sign of life, and a run is called abandoned after seven days without activity
- Links: Book 1 (these are projections that read the clock, not statuses); Book 4 (run, stop reason); 13.4; 13.8; 13.10

### 13.10 A recurring act says what starts it, so that its silence can be read
- Asks: Something that should happen regularly did not happen. How would anyone know?
- Situation: A nightly job is silent: it may not have run, may have run and failed, or may have run and been unable to write, and with nothing saying how often it should run the three look alike. A page fed by it goes on showing old figures as if they were new.
- Structure: A recurring act says what starts it (a person, something happening, or the clock) and how often it is expected, and only then is a missing run a fact that can be read. Some recurring acts must always run, so a missed one is a signal; others are made for one occasion and are meant to vanish; some can be started only by a person or the outside world, because nothing else can see the condition; and a review on the clock names the date of the next one.
- Arrives at: cadence (new; from Karant, taken with its meaning)
- Ideas: b13-023, b13-025, b13-030, b13-046, b13-064
- Gaps: none
- Sources: karant/CONTEXT.md:3114; karant/docs/record/gaps.jsonl:498; karant/docs/record/standing-cadences.md:9; agent-kernel-mcp/resources/.claude/commands/evolve.md:1224
- Analogy: "racing marshal's flag: a trackside human signals a real-world condition the driver can't see" | karant/docs/record/gaps.jsonl:264
- State: part: the bus declares its heartbeat interval; in the sources read, no other recurring act of Org Brain declares how often it is expected
- Links: 13.9; 13.13; 13.17

### 13.11 When the time runs out, something still happens, and it is said which
- Asks: The deadline has passed and nobody answered. What now?
- Situation: A question to a person is given three days; a long weekend passes and the question is marked expired while the run that asked it still waits, with nothing set to act. Elsewhere a reminder goes off long after the event it was for.
- Structure: Anything bound to a time carries the time up to which it counts, checked against the clock at the moment of use, and when that time passes the need behind the thing has usually not gone. So what happens then is written with the thing (it ends, or it turns into something named, as a reminder turns into an escalation), a missed date is kept as a fact for judging the next plan, and work pushed aside by a nearer deadline is queued, not dropped.
- Arrives at: expiry (new; from Org Brain's status word "expired"; Karant's valid-until and on-expiry)
- Ideas: b13-007, b13-013, b13-021, b13-026, b13-033
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:435; karant/docs/record/card-types.md:32; karant/docs/spec/FACTORY.md:264; org-brain/GLOSSARY.md:99
- Analogy: "expiry TRANSMUTES (a nudge becomes an escalation) or erases" | karant/CONTEXT.md:3002
- State: part: an obligation can be expired and a confirmation not made in time is said, and an account key announces its coming expiry; a gate card has no expiry, and nothing says what an expired thing turns into
- Links: Book 4 (obligation, due point); Book 3 (account key); 13.1; 13.2; 13.6; 13.12

### 13.12 A rule says in advance what would end it
- Asks: When should a rule stop being a rule?
- Situation: A rule made for a passing condition is still on the books after the condition has gone. Nobody enforces it and nobody removed it, and a newcomer cannot tell whether it still binds.
- Structure: A rule is asked, when it is made, what would make it unnecessary, and the answer is written on it, so that when the answer comes true a new decision ends the rule in the open. The same is written for a deferred decision (the event that reopens it), an ordering of work (when it stops being right, and what evidence would change it) and a known hole left open; the condition only detects, and the reasoning stays in the decision record so a later reader can tell whether what happened was foreseen.
- Arrives at: retirement trigger (existing; from Org Brain; Karant's tripwire is the general form, and Karant takes the question "what would make this unnecessary" from Aristotle's final cause)
- Ideas: b13-001, b13-008, b13-011, b13-024, b13-079
- Gaps: none
- Sources: org-brain/GLOSSARY.md:300; org-brain/knowledge/README.md:83; karant/docs/adr/0001-github-first-work-graph-substrate.md:29; karant/docs/record/gaps.jsonl:444
- Analogy: "A tripwire detects; it cannot tell a future reader whether a firing is one the original analysis already considered and dismissed." | karant/docs/adr/0001-github-first-work-graph-substrate.md:29
- State: part: every graded knowledge record carries the retireWhen field; orderings, deferred decisions and temporary arrangements carry nothing of the kind
- Links: Book 3 (rule, decision record); Book 2 (knowledge record); 13.6; 13.11; 13.17

### 13.13 Nothing is removed on one sign: it is marked, watched, then taken away
- Asks: This looks unused. May it be removed?
- Situation: A file untouched for half a year is deleted as dead, and a job that runs once a quarter fails. Elsewhere a new path was built beside an old one and the old one never taken away, so two paths now do one job.
- Structure: No single sign shows that a thing is no longer used, and age shows only that it is stable; so several weak signs are combined, the thing is marked so that any use of it reports itself, and it is watched for a stated period against a stated count of zero before it is removed in small steps that can be undone. A replacement runs beside the old thing for a stated period with the time needed to go back written down, the change is unfinished until the old path is gone and nothing new may depend on it, and clearing out is a recurring duty of its own.
- Arrives at: tombstone (new; from SS Automation; borrowed from a named practice for finding dead code, the tombstone pattern)
- Ideas: b13-042, b13-043, b13-051, b13-052, b13-090, b13-093, b13-094, b13-096
- Gaps: none
- Sources: ss-automation/.claude/skills/speculative-pruning/SKILL.md:51; ss-automation/docs/guides/speculative-pruning.md:17,319 (corrected place for b13-056 and b13-057); ss-automation/.claude/reports/2026-01-04-pdf-workflow-sqs-to-direct-lambda-migration.md:415; ss-automation/.claude/what-if/2025-12-30-cutover-to-new-scheduler-phase-3.md:42
- Analogy: "SAFE TO DELETE (with tombstone period)" | ss-automation/.claude/skills/speculative-pruning/SKILL.md:97
- State: planned: Org Brain removes nothing from its data (a retirement is a record, no command deletes, and the bus's purge function is left unused), so it has no mark and no waiting period
- Links: 13.6; 13.9; 13.10; Book 3 (retire); Book 12

### 13.14 What was lived through is kept only if it was written before the end
- Asks: What does one who acts know tomorrow of what it went through today?
- Situation: An AI agent spends a session finding out why a deployment fails, fixes it, and ends; the next session meets the same failure and starts from nothing. A person back from a break has the same trouble in a milder form.
- Structure: One who starts each session fresh gathers no skill by living through things; there is only what was written, so what was lived through is written while it is fresh, and there are named last moments for it: the end of a turn, a helper handing back, and just before working memory is cleared or compressed. What to do with working memory is decided only between pieces of work, and on a rhythm the notes are sorted and the lasting ones become rules, skills or decision records.
- Arrives at: experience (new; from Karant; the comparison with a craft apprenticeship is Karant's)
- Ideas: b13-004, b13-015, b13-037, b13-040, b13-087
- Gaps: none
- Sources: karant/docs/record/coordination-patterns-2026-0901.md:286; karant/scripts/hooks/README.md:27; karant/.claude/skills/ask-matt/PHASE-BOUNDARIES.md:5; ss-automation/.claude/commands/journal.md:816
- Analogy: "Every session is day one of the apprenticeship." | karant/docs/record/coordination-patterns-2026-0901.md:286
- State: part: an agent profile keeps approaches that worked and lessons, lesson records exist, and a bus work item keeps dated progress entries; a journal with a path into knowledge and a scheduled pass that sorts what has piled up are planned
- Links: Book 2 (note, lesson, knowledge record; gap G7); Book 11; 13.5; 13.10; 13.18

### 13.15 A true sentence can go false without being touched
- Asks: Nobody edited this line. Can it have become false?
- Situation: A banner on every generated document says the product cannot run code; the product learns to run a build, and the banner, untouched, is now false on some documents. Elsewhere a check that passed last week is still cited after a newer run of it failed.
- Structure: A sentence about how things are is right as of the moment it was written, and the thing it is about can move underneath it with no edit; how soon depends on the thing, so no one period fits all. A newer reading replaces an older one as evidence, and a flag that something has passed a stated age is a prompt for a person's judgement, since age alone does not show it is wrong.
- Arrives at: stale (new; from Karant, which says it of a view only; SS Automation uses it of idle work)
- Ideas: b13-005, b13-009, b13-076, b13-105
- Gaps: none
- Sources: karant/CLAUDE.md:249; karant/CONTEXT.md:1298; org-brain/knowledge/standards/STD-DEV-003.md:12; karant/.claude/skills/unslop/references/refresh.md:24
- Analogy: "A BANNER DOES NOT HAVE TO DRIFT TO BECOME FALSE. THE PRODUCT CAN MOVE UNDERNEATH IT." | karant/CLAUDE.md:249
- State: part: only the newest run of a required check counts, and a hypothesis is given the status stale when its scope changes; a projection does not declare which records it reads, so most stored answers cannot say that they are stale
- Links: Book 1 (statement, projection; gap D1); Book 2 (evidence; gap C6); 13.2; 13.16; 13.17

### 13.16 A fact that moves with the clock is kept as a question
- Asks: May "started an hour ago" be written down?
- Situation: A note says the quota is nearly used and resets this evening; next day another session reads it and plans around a quota that has long since reset. A list of priorities saved last week is read back as today's.
- Structure: Some facts depend on the clock or on something that never stops moving, so they begin to go out of date as they are written, and quoting one later is repeating a guess with a citation. Such a fact is stored as its fixed part (the absolute time, never "an hour ago") with the check that works it out again, and what rests on it is worked out afresh each time it is asked for and not kept.
- Arrives at: volatile fact (new; from Karant; borrowed from spreadsheets, where a function such as NOW() is worked out again at every recalculation)
- Ideas: b13-006, b13-016
- Gaps: B8
- Sources: karant/CONTEXT.md:1675; karant/.claude/skills/work-graph/lens.md:8; karant/docs/record/deltas/chain-merge/d0-strategy.md:6; org-brain/books/1-identity-and-record.md:61
- Analogy: "a volatile function like NOW() is recomputed on every recalculation, and every cell downstream of a volatile input is permanently dirty" | karant/CONTEXT.md:1683
- State: part: "stuck" is already worked out from the status and the clock each time it is asked for (Book 1); nothing says when a statement stops being quotable, and no stored fact carries its check
- Links: Book 1 (a projection that reads the clock); Book 2 (gap B8 names both books); Book 4 (priorities computed fresh); 13.1; 13.15

### 13.17 Each kind of writing ages in its own way
- Asks: How should this piece of writing be kept, given how it will age?
- Situation: A file that every session loads at its start has grown long: mostly dated stories of past faults, which never change, mixed with a few rules the product has since moved away from, and nobody can tell which lines still bind. When the rule set is carried to a new project, the working notes travel with it as if they were rules.
- Structure: A passage is sorted by the event that would make it untrue, never by what it calls itself, and the answer says how it ages: a record never, a rule silently when the product moves under it, a procedure the next time someone runs it and it fails, a preference when someone decides otherwise, a working note when its work is merged, a condition set in advance when it is met. Each is kept accordingly: a rule sits beside the check that would notice, or has a named keeper and a dated review in which written rules are compared with practice; working notes are left behind when the work moves; rules carried to a new place are checked again there.
- Arrives at: age test (new; from Karant; coined there in August 2026)
- Ideas: b13-045, b13-047, b13-101
- Gaps: none
- Sources: karant/docs/agents/storage.md:7; karant/CONTEXT.md:2955; ss-automation/.claude/evolution/2026-01-03-deployment.md:28; ss-automation/docs/ARCHITECTURE_INVENTORY.md:471
- Analogy: "a rule with no check is a record wearing a rule's clothes" | karant/docs/agents/storage.md:23
- State: planned: Org Brain has records, knowledge records and decision records as kinds, and no single question that sorts a passage
- Links: Book 1 (record; gap B3 gives the question to Book 1); Book 2 (note); Book 12 (the check beside a rule); 13.6; 13.10; 13.12; 13.15

### 13.18 The next one is given what was written, and checks it before going on
- Asks: What does the one who carries on receive, and may it trust it?
- Situation: A session is brought back after a crash with its conversation but without its background work, and it does not know it was ever gone, so it carries on and repeats a step. Meanwhile the run it replaced finishes late and delivers a result.
- Structure: The one who carries on is tied to the ended one by a record (a handoff accepted, a parent run named, a key that says which key replaced it), receives only what was written, is told what was lost because it cannot see that itself, and checks what it was given before building on it. Only one acts at a time: the replaced one is told to stop, though finished work that still arrives from it is used, what a running session must know is told again with every message, and a wait for a person outlasts a restart.
- Arrives at: successor (new; from Org Brain)
- Ideas: b13-003, b13-012, b13-071, b13-072, b13-088, b13-100
- Gaps: S7
- Sources: org-brain/docs/agent-bus/README.md:104; karant/.claude/commands/revive.md:56; ss-automation/.claude/specs/README.md:167; org-brain/docs/state-transitions/uiux-slack-state-transitions.md:348
- Analogy: "the dead cannot audit their own funeral" | karant/docs/record/meditations.jsonl:2
- State: part: the bus handoff, putting a platform agent to rest and calling it back, parent runs, key rollover and the refusal of a replaced design run are built; that the work shows no gap across the change is not measured
- Links: Book 6 (handoff); Book 3 (put to rest, account key); Book 4 (run); 13.5; 13.14; 13.15

## Fates

b13-001 placed 13.12
b13-002 placed 13.8
b13-003 placed 13.18
b13-004 placed 13.14
b13-005 placed 13.15
b13-006 placed 13.16
b13-007 placed 13.11
b13-008 placed 13.12
b13-009 placed 13.15
b13-010 merged b13-081
b13-011 placed 13.12
b13-012 placed 13.18
b13-013 placed 13.11
b13-014 placed 13.3
b13-015 placed 13.14
b13-016 placed 13.16
b13-017 placed 13.7
b13-018 placed 13.6
b13-019 placed 13.7
b13-020 placed 13.7
b13-021 placed 13.11
b13-022 placed 13.9
b13-023 placed 13.10
b13-024 placed 13.12
b13-025 placed 13.10
b13-026 placed 13.11
b13-027 moved 2: who a memory is for is about knowing, not about how it ends
b13-028 placed 13.5
b13-029 placed 13.8
b13-030 placed 13.10
b13-031 placed 13.9
b13-032 placed 13.9
b13-033 placed 13.11
b13-034 placed 13.7
b13-035 moved 10: what is free now and costly later is a matter of cost
b13-036 merged b13-029
b13-037 placed 13.14
b13-038 placed 13.6
b13-039 placed 13.9
b13-040 placed 13.14
b13-041 merged b13-040
b13-042 placed 13.13
b13-043 placed 13.13
b13-044 merged b13-039
b13-045 placed 13.17
b13-046 placed 13.10
b13-047 placed 13.17
b13-048 placed 13.4
b13-049 placed 13.1
b13-050 placed 13.6
b13-051 placed 13.13
b13-052 placed 13.13
b13-053 placed 13.1
b13-054 placed 13.2
b13-055 placed 13.7
b13-056 merged b13-094
b13-057 merged b13-090
b13-058 merged b13-049
b13-059 placed 13.1
b13-060 placed 13.2
b13-061 placed 13.2
b13-062 merged b13-064
b13-063 moved 4: stop reasons and their order of priority belong to Work
b13-064 placed 13.10
b13-065 merged b13-092
b13-066 placed 13.6
b13-067 merged b13-080
b13-068 placed 13.1
b13-069 placed 13.7
b13-070 placed 13.9
b13-071 placed 13.18
b13-072 placed 13.18
b13-073 placed 13.9
b13-074 merged b13-079
b13-075 placed 13.1
b13-076 placed 13.15
b13-077 placed 13.2
b13-078 placed 13.4
b13-079 placed 13.12
b13-080 placed 13.5
b13-081 placed 13.8
b13-082 placed 13.9
b13-083 placed 13.2
b13-084 placed 13.6
b13-085 placed 13.6
b13-086 merged b13-085
b13-087 placed 13.14
b13-088 placed 13.18
b13-089 placed 13.2
b13-090 placed 13.13
b13-091 placed 13.4
b13-092 placed 13.4
b13-093 placed 13.13
b13-094 placed 13.13
b13-095 merged b13-042
b13-096 placed 13.13
b13-097 placed 13.9
b13-098 placed 13.1
b13-099 placed 13.1
b13-100 placed 13.18
b13-101 placed 13.17
b13-102 placed 13.4
b13-103 placed 13.7
b13-104 placed 13.7
b13-105 placed 13.15

## Entries

clock | new | 13.1 | The one source of the present moment, read by code in one named time zone; the one who acts never supplies the time.
valid time | new | 13.2 | The time a recorded fact is about, kept apart from the time it was written down.
concurrent | new | 13.3 | Said of two happenings with no recorded link from one to the other; neither may be told as coming first or as an answer to the other.
blind timer | new | 13.4 | The fault of waiting a fixed length of time in place of the happening that the time was a guess at.
session | new | 13.5 | One stretch of a program's work with its own working memory, which ends; the identity it works under does not end with it.
lifetime | new | 13.6 | How long a thing is meant to last, said when it is made, as a length of time or as the event that ends it.
mortality rung | new | 13.7 | A place where something is kept, named by what ends that place; a thing must be kept where it outlasts every promise made about it.
shared fate | new | 13.8 | What two things have when one cause ends both; work, what started it and what checks it must not have it.
sign of life | new | 13.9 | A dated record that a running thing writes to show it is still going; a watcher calls it stopped when none comes within a stated limit.
cadence | new | 13.10 | What starts a recurring act (a person, something happening, or the clock) and how often it is expected, so that its silence can be read.
expiry | new | 13.11 | The passing of the time up to which a time-bound thing counts; what the thing then does (end, or turn into something named) is said in advance.
retirement trigger | existing | 13.12 | The condition, written in advance, that would make a rule unnecessary; here also written for a deferred decision, an ordering and a temporary arrangement.
tombstone | new | 13.13 | A mark on a thing believed unused that reports any use of it; only a stated period without a report allows its removal.
experience | new | 13.14 | What one who acts went through in a session; none of it outlasts the session except what was written down.
stale | new | 13.15 | Said of a statement or stored answer that was right when made and may no longer be, because what it is about has changed since.
volatile fact | new | 13.16 | A fact that depends on the clock or on something that keeps moving; it is kept as the check that works it out again, never as a value.
age test | new | 13.17 | Sorting a passage of writing by the event that would make it untrue, which says how it ages and so how it is kept.
successor | new | 13.18 | The session, run or key that carries on what an ended one was doing and is tied to it by a record.

## Disagreements and doubts

- Poles. I kept the owner's poles. The sources' own tension is worded differently: what ends against what was written before it ended ("there is no experience; there is only what got WRITTEN"). The two fit, because the sources treat what was lived through as exactly the thing that ends, but a reader may expect "experience" to be something that lasts, and the sources deny that.
- Opening quote. A second candidate carries the word of the title: "Every session is day one of the apprenticeship. There is no journeyman rung reachable by experience, because there is no experience; there is only what got WRITTEN." (karant/docs/record/coordination-patterns-2026-0901.md:286). I chose the shorter one because it states both poles in eight words.
- The owner's theme "experience" is thin in the sources. The word appears in three unrelated senses: a stored record type that an AI agent consults (agent-kernel-mcp and SS Automation, the reinforcement-learning sense, which Book 2's input already holds), the first step of SS Automation's loop ("Concrete experience → /observe"), and Karant's one sentence that denies it exists apart from writing. No source defines experience as a concept. Section 13.14 rests on that one sentence plus the practice of journals, and the difference between a note and knowledge belongs to Book 2 (gap G7), so 13.14 must not restate it. What an experience is like for a person (the readers' notes on "feel", and on a demo read as an emotional arc) has no section here and I found no book that takes it.
- The owner's theme "life" has almost nothing. The sources speak of a life only as "a recurring pattern in the user's life" (Karant's loop-me skill) and in the first-person meditations of an AI agent on dying and being restarted (karant/docs/record/meditations.jsonl). I used the meditations for the opening quote and four analogies and did not make a section on life as such. The meditations as a kind of writing have no place in the set unless Book 16 takes them.
- Too many words for one cluster. Karant's own review says the mortality cluster is "one parent + one facet + one worked example (not 3 peers)" (karant/docs/record/bench-recon-2026-0908.md:28). This outline proposes lifetime, mortality rung, shared fate and expiry as four entries. Lifetime and mortality rung could be one entry (how long, and where), and shared fate could be a rule stated under mortality rung with no entry of its own.
- "Mortality rung" is Karant's coined word and is not plain. Karant rejects "durability" because it names only the good end. A plainer word for Org Brain would need the owner's ruling.
- "Shared fate" overlaps gap F4, which gives "the checker must not share fate with the checked" to Book 12. I placed the general rule here (work, what started it and what checks it) and linked the checker's case to Book 12. Network design has a term "fate sharing"; the sources do not cite it, so the outline claims no borrowing.
- "Session" is first defined here but is surely needed earlier (Books 4, 5 and 6 speak of sessions). If an earlier book takes the entry, 13.5 keeps its claim and arrives at no new word. Karant's word for the machine side is "body", which I left to Book 16.
- "Age test" is given to Book 1 by gap B3, and "volatile fact" is shared with Book 2 by gap B8. If those books define the words, 13.17 and 13.16 keep only the half about ageing and about time, and become sections that use an existing word.
- "Retirement trigger" exists for knowledge records only; 13.12 widens it. Its glossary entry lists "expiry" under Avoid, and this book proposes expiry as an entry of its own. The two differ (expiry comes by the clock, a retirement trigger by a condition), but the Avoid line will need a note. Whether Karant's "tripwire" (a condition with a route decided in advance) becomes an entry is for Book 3, whose input has it.
- Sign of life against Book 1. Book 1 says a status is never read from the clock. The bus calls silent, unresponsive and lost statuses, a run is "abandoned" after seven days, and a hypothesis has the status "stale". By Book 1's rule the first four are projections that read the clock. Book 1's input already carries this (b01-057); 13.9 follows Book 1.
- Sources disagree on what drives a review. SS Automation reviews on the clock (monthly review of rules against practice, quarterly clearing of dead code). Karant says nothing crawls for staleness: it is seen when a thing is touched, and its flags are "a prompt for judgment". 13.10, 13.15 and 13.17 carry both; the book's writer will have to say which Org Brain does. Today it does neither as a rule.
- Sources disagree with Org Brain on removal. SS Automation removes a thing after a marked waiting period and keeps run records for 7 or 30 days. Org Brain keeps every bus event (decision CD-055), has no command that deletes, and records a retirement. So 13.13 is marked planned, and it may be that Org Brain wants the marking and watching without the removal.
- Sources disagree on the time zone. SS Automation sets every part to one zone chosen for its users. Karant's records are written in UTC. Org Brain writes Bangkok time on letters and counts the spend cap by a UTC month. 13.1 states the rule as SS Automation has it and marks the state as part.
- Sources disagree on the limits for calling work stopped: SS Automation's workspaces are idle after thirty minutes and stale after twelve hours; Org Brain's bus calls a session lost after fifteen minutes and a run abandoned after seven days. 13.9 says only that the limits are stated and chosen from the length of the work.
- "Drift" is used in 13.17 in SS Automation's sense (written rules against actual practice, sorted four ways) without being defined, because gap W3 leaves the choice of sense to a later ruling. Karant's sense (use of an avoided term) is different.
- "Blind timer" names a fault, not a thing, and Org Brain has no recorded rule against it. b13-077 and b13-078 come from a reference document of one customer project, kept as copies in the phase agents' working folders; they support the sections but are thin as rules of the platform.
- Quote checks that were not "ok": I opened the sources and found the words for b13-059, b13-060, b13-061 (ss-automation/docs/guides/timezone-discipline.md lines 10, 92, 137) and b13-077, b13-078 (the TOR copy cited in 13.2 and 13.4), and the corrected places are in those sections' Sources lines. b13-056, b13-057, b13-058, b13-062, b13-065, b13-067 and b13-074 were also found (ss-automation/docs/guides/speculative-pruning.md lines 17 and 319; timezone-discipline.md line 13; agent-kernel-mcp/resources/.claude/commands/evolve.md line 1224; agent-kernel-mcp/resources/.claude/skills/deployment/SKILL.md line 336; org-brain/docs/agent-bus/README.md line 122; org-brain/knowledge/README.md line 83) and are merged into ideas that say the same.
- b13-089 comes from a file marked DO NOT QUOTE. The section cites the time zone guide for the same point and does not quote that file.
- Placements I am unsure of: b13-007 (deadline slack) and b13-026 (a missed date as data) sit under expiry but could belong to Work and to Measuring; b13-012 (a recurring job is a fresh session) sits under successor and could sit under experience; b13-103 and b13-104 are facts about one cloud service read as a general rule about places.
- Gaps: only B8 and B10 name this book. I added S7 (a measured handoff) to 13.18 because no book has it. Sections also lean on gaps owned elsewhere (B3, D1, C6, F4, G7, W3), named in their Links lines and not claimed.
- Readers' notes with no section: reputation that fades unless renewed, knowledge that leaves with people, data moved to cheaper storage as it ages, key rotation every ninety days (an example for 13.6), and work done while the owner slept.
- Size: eighteen sections is two over the usual range. 13.3 could fold into 13.2 and 13.16 into 13.15 if fewer words are wanted.
