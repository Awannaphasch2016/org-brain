# Source pack: Time and mortality

54 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- A known hole may be deferred with the event that re-opens it | "Revisit when a reader first mistakes a superseded row for current." | sk/palad/LEDGER.md:53 [ok]
- A launched unit must not die with its launcher | "a unit must not share a mortality span with the thing that launched it" | sk/launch/SKILL.md:15 [ok]
- A body cannot see its own death or revival and must be told | "it cannot see any of that from the inside" | commands/revive.md:56 [ok]
- What to do with context is decided only between phases, by five questions in order | "it is the only place this decision belongs" | sk/ask-matt/PHASE-BOUNDARIES.md:5 [ok]

## From T1-02-karant

- Staleness is reported with dates and thresholds as a prompt for judgement, with no scheduler | "the flag is a prompt for judgment rather than a rule to obey mechanically" | U/refresh.md:24 [ok]
- A priority is a process run fresh each time, never a stored state; yesterday's priority read back is the fault | "A stale stored priority would read as a current one, which is worse than none." | WG/lens.md:8 [ok]
- Slack against a buffer decides when a deadline takes over; the displaced item is queued, not deleted | "deadline feasibility is a hard filter, not a preference" | WG/lens.md:58 [ok]
- An ordering declares when it dies and what evidence would change it | "do not let inertia become the constraint" | WG/sequence.md:102 [ok]

## From T1-03-karant

- A true statement can become false with no edit, because the thing it describes changed | "A BANNER DOES NOT HAVE TO DRIFT TO BECOME FALSE. THE PRODUCT CAN MOVE UNDERNEATH IT." | CLAUDE.md:249 [ok]
- A thing and what checks it must not live and die together | "a thing and the thing that checks it must not share a mortality span" | CLAUDE.md:730 [ok]
- A deferred decision carries written conditions for reopening; the reasoning stays in the decision record | "A tripwire detects; it cannot tell a future reader whether a firing is one the original analysis already considered and dismissed." | docs/adr/0001-github-first-work-graph-substrate.md:29 [ok]
- A recurring job is a fresh session each time, and its charter and ledgers are all it remembers | "I inherit nothing; this file plus the ledgers are my whole memory." | docs/agents/cadences/funnel-sweep.md:5 [ok]

## From T1-04-karant

- A request for a decision needs a deadline and a way to escalate; without one it goes stale unmarked | "cards neither expire nor escalate — a stale card is a Volatile fact nobody marked; deadline semantics missing" | card-types.md:32 [ok]
- Who was first is never read from clock times across lanes, only from recorded cause-and-effect links | "never infer "who was first" from wall-clock timestamps across lanes" ... "neither may be narrated as reacting to the other" | concurrency-vocabulary-2026-0902.md:457, :460 [ok]
- An agent gathers no skill across sessions; the unit's craft lives in what the harness stores | "Every session is day one of the apprenticeship. There is no journeyman rung reachable by experience, because there is no experience; there is only what got WRITTEN." | coordination-patterns-2026-0901.md:286 [ok]
- Views of a plan are kept without dates on purpose | "deliberately dateless: an event may appear on any view; a deadline only where it is computed" | deltas/chain-merge/d0-strategy.md:6 [ok]

## From T1-05-karant

- Syncing work off a machine that can die is an act with a name | "mortality sync executed on Anak agreement" | EVENTS:20 [ok]
- A reservation's life is set between the slowest honest use and a crashed holder | "short enough that a crashed run does not hold a ceiling hostage" | SPEND:438 [ok]

## From T1-06-karant

- What a message points to must live at least as long as the action it asks for | "the goal dictates the mortality, not the artifact's default TTL" | G:387 [ok]
- State is placed by what kills it and who must outlive it | "state shelves by what-kills-this-and-who-must-outlive-it" | G:392 [ok]
- Every time-bound thing carries a validity window, and expiry may change its form | "expiry TRANSMUTES, not just erases" | G:435 [ok]
- Three ways to die, each with its own guard | "Three deaths, three guards: idle / crash / unnoticed" | G:415 [ok]
- A recurring act declares its cadence, or its silence cannot be read | "AMBIGUOUS three ways — didn't run / ran and failed / ran and could not write the trace" | G:498 [ok]
- A concept is asked what would make it unnecessary | "telos synthesis asks what would make this UNNECESSARY" | G:444 [ok]
- Some triggers only a person or the world can raise | "a human/world-ACTIVATED trigger, distinct from the clock-activated cadence/tick" | G:264 [ok]
- A missed date is data for calibrating pace | "failures to complete a goal on time are DATA" | G:235 [ok]
- Memory states its audience before a move to several users | "every memory needs an AUDIENCE field" | G:411 [ok]

## From T1-07-karant

- Nothing irreplaceable lives where the agent dies; death is loud; revival is a procedure | "that revival be a paved road, not a heroic act" | meditations.jsonl:2 [ok]
- The checker runs somewhere the checked thing's death cannot reach | "The checker shared fate with the checked." | reference-cases/beat-lift-2026-0920.md:25 [ok]
- Recurring processes are classed standing (a missed beat is a signal) or ephemeral (deletion is intended) | "Ephemeral by design (auto-delete is the feature)" | standing-cadences.md:21 [ok]
- A death is recorded with bounds when its moment is unknown, and an optimistic entry is corrected by a later one | "exact death moment unknown — the beat log died with /tmp" | heartbeat-lifeline.jsonl:2 [ok]

## From T1-08-karant

- A killed job is a result; a stuck one must be reaped or it leaves an unseen hole. | "a killed job is a result" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:243 [ok]
- A question to a person has a deadline and an expired state that something must handle. | "A run parked at gate 2 over a long weekend will have an expired ask." | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:264 [ok]
- A tool one depends on can be sold or change course; its status is checked before building on it. | "Do not build on this service without written confirmation of its future." | /home/user/awannaphasch2016/karant/docs/research/extraction-tooling-2026.md:580 [ok]

## From T1-10-karant

- Do first what is expensive to change later; a change is cheap only while the store is empty | "Free at that moment, and it stops being free the day a corpus lands." | docs/spec/SPRINTS.md:950 [ok]
- A monitor must not die with the thing it watches | "A liveness signal that shares fate with the thing it reports on is not a liveness signal." | infra/lambda-cron/README.md:23 [ok]
- Three named moments where an open matter gets rounded off as done: end of turn, subagent handback, before context is discarded | "the last instant anything noticed this lap can still be written down" | scripts/hooks/README.md:27 [ok]

## From T1-13-ss-automation

- Memory in four spans, from long-term to ephemeral, kept in named spaces | "Task Memory (Ephemeral)" | agents/templates/memory-coordinator.md:138 (:135-138) [ok]

## From T1-14-ss-automation

- Whether a line of work is alive is read from how long since it was touched, with stated thresholds | "🟢 **Active**: < 30 minutes" "🔴 **Stale**: > 12 hours (likely abandoned, should review)" | README.md:577-579 [ok]

## From T1-15-ss-automation

- Three rhythms: write daily, tag and graduate weekly, compare against the principles monthly | "Daily Use ... Weekly Review ... Monthly Evolution" | journal.md:816-841 [ok]
- The monthly step is the `evolve` command, and it ends by archiving | "1. Run: /evolve 2. Review drift between journals and CLAUDE.md 3. Graduate patterns to skills 4. Archive old entries" | journal.md:837-840 [ok]

## From T1-16-ss-automation

- Something is judged dead only on several independent signals, then marked so any use announces itself, then removed in small reversible batches | "never delete based on single signal; always have rollback capability" | commands/prune.md:48, 145-190 [ok]
- Keeping dead things from piling up is a scheduled duty | "**Quarterly**: Full dead code audit" | commands/prune.md:227-230 [ok]

## From T1-17-ss-automation

- Activity is a status read from the time since the last change, with declared thresholds | "Active: Last modified < 30 minutes ago / Idle: … 30 min - 12 hours ago / Stale: … > 12 hours ago" | commands/wt-list.md:224-226 [ok]

## From T1-18-ss-automation

- A periodic review compares written rules with actual practice and sorts findings four ways: positive drift, negative drift, new patterns, abandoned patterns. | "**Positive drift** (practices exceeding documented principles):" | evolution/2026-01-03-deployment.md:28 [ok]
- Each review names the date, focus and success criteria of the next one. | "**Recommended**: 2026-02-02 (30 days from now)" | evolution/2026-01-02-infrastructure-application-contract.md:741 [ok]
- When the rule set moves to a new project, working notes are cleared and inherited rules must be checked against the new domain. | "- Journals: 0 (directory cleared during migration)" | evolution/2026-01-02-python-project-management.md:283 [ok]

## From T1-20-ss-automation

- Wait for a condition, never for a length of time | "never `sleep X`" | principles/deployment-principles.md:13 [ok]
- One explicit time zone across the whole system; a time with no zone is a fault | "Single-timezone standardization eliminates mental conversion overhead and prevents date boundary bugs." | principles/data-principles.md:13 [ok]

## From T1-21-ss-automation

- A workspace made for a task needs an end written in from the start | "Needs lifecycle management: Automatic worktree cleanup required" | what-if/2025-12-24-spin-off-worktree-command-for-parallel-agent-workflows.md:282 [ok]
- A replacement runs beside the old thing for a stated period before the old is switched off; the phase is worked out from two switches | "phase-1-new-disabled" … "phase-2-parallel" … "phase-3-cutover" … "phase-4-cleanup" | what-if/2025-12-30-cutover-to-new-scheduler-phase-3.md:42 [ok]
- A cutover states its minimum proving period and its time to roll back | "Minimum validation period: 24-48 hours" / "Rollback time: ~5 minutes" | what-if/2025-12-30-cutover-to-new-scheduler-phase-3.md:201, :206 [ok]
- A schedule is written in the zone people think in, not as an offset to work out | "`cron(0 5 * * ? *)` in Asia/Bangkok (clear!)" | what-if/2025-12-30-cutover-to-new-scheduler-phase-3.md:161 [ok]
- A date always says which date it is: of the report, of the data, of the run, of completion | "System has **multiple date concepts** (report_date, data_date, execution_date, computed_at)" | what-if/2026-01-04-date-vs-report-date-parameter-naming.md:325 [ok]
