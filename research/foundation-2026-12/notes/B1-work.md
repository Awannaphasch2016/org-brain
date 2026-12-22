# B1 — Work and goals: consolidated concepts

Builder B1, 21 Dec 2026. Read-only. Every quotation was opened in its primary source. Short names: **KC** Karant `CONTEXT.md`; **KL** Karant `docs/agents/issue-labels.md`; **KQ** Karant `scripts/lib/queue.mjs`; **KW** Karant `.claude/skills/work-graph/`; **KP** Karant `.claude/skills/palad/SKILL.md`; **GL** Org Brain `GLOSSARY.md`; **BUS** Org Brain `docs/agent-bus/schema.sql`; **RM** Org Brain `docs/agent-bus/README.md`; **PS** Org Brain `lib/platform-schema.mjs`; **WG** Org Brain `lib/web-goals.mjs`; **SS** SS Automation `.claude/kernel/schema.yaml`; **TG** Infinitary `docs/task-graph.md`; **PX** Paperclip `doc/execution-semantics.md`.

Twenty-one entries settle the listed concepts; merged words are named inside the entry that absorbs them. The six questions are answered at the top of section 5.

## 1. Concept entries

#### UNIT OF WORK  (family: work and goals)
Definition: The span of work that one acceptance ranges over: one request and one acceptance criterion in, one decision out. It is the only node of the work graph.
Kind (D1): record      Stored or derived: stored (identity, request text, criterion revisions, due point, lifecycle); all else derived
Maintained or achieved (D4), evidence or declaration (D5): achieved once; evidence, then an acceptance
In Karant: Unit — "The span of work that one acceptance ranges over — one set of acceptance criteria in, one decision out. Not defined by size, duration, or file count; if part of it could sensibly be accepted alone, it is two units." (KC:4049-4052; Avoid: task, ticket, story, item). The graph's node, an issue (KC:97-100), is a separate thing joined to it by name.
In SS Automation: WorkUnit — "id ... task ... dependencies ... assigned_agent ... status: pending | running | completed | failed ... result" (SS:2898-2907)
In Org Brain: no one word; thirteen representations (reader W9). Nearest: Obligation (GL:99); work item, "Each subscriber's copy, one row in `work_items`" (RM:17). Due point: "a time, a step's gate, or both" (GL:99).
Conflict: different words, overlapping meanings: issue (node), unit (acceptance span), obligation (owed act), work item (delivery copy), WorkUnit (a supervisor's split).
Resolution: keep **Unit of work** with Karant's definition: it names a meaning, and R1 and R4 are inside it. Karant's node and unit merge (a node spanning several acceptances is a parent with sub-units). Org Brain's obligation is a species; a work item of kind task becomes a Take; WorkUnit is retired. **Due point** keeps Org Brain's meaning; a goal has a "date".
Identity and relations: one id for life, one readable key per organisation. A Unit HAS one requester, one request text kept verbatim, one current Acceptance criterion, zero or one Due point, at most one live Take, many Edges; MAY SERVE many Key results; HAS one kind: work, check, answer, decision, confirmation, evidence.
Invariants: lifecycle is exactly one of open, met, dropped, changed only by an appended act; "met" needs an acceptance by an actor holding no Take on it (R1); a Take is refused without a criterion, an accepter, and a due point or a path to a dated goal (R4); "overdue" is derived and its notice is written by an instrument.
Open question for the owner: none

#### OBLIGATION  (family: work and goals)
Definition: A unit of work that only someone other than the actor who said it is needed may perform, owed by a due point. It is how one actor's work waits on another's act.
Kind (D1): record      Stored or derived: stored (a unit of kind check, answer, decision, confirmation or evidence)
Maintained or achieved (D4), evidence or declaration (D5): achieved once; decision and answer by declaration, check and confirmation by an instrument, evidence by production then a verdict
In Karant: Ask — "A question raised *by* a run that a person must answer before it continues." (KC:4242-4243). Karant's Obligation is something else: "What the request obliges, **quoted verbatim from the prompt**" (KC:947-948).
In SS Automation: absent
In Org Brain: Obligation — "Something that must be done by someone other than the one who claimed it is needed ... The claimant never discharges its own obligation, and a gate does not open while an obligation that blocks it is open." (GL:99); `obligations`, `obligation_events` (PS:1108, 1134), constraint `obligations_discharger_is_not_claimant` (PS:1130)
Conflict: same word, different meanings (Karant: what the prompt asked; Org Brain: an owed act). Different words, same meaning (Ask; question, gate card, open item).
Resolution: Org Brain's definition wins unchanged, as a species of unit, and is not widened to all work (section 5a). Karant's Obligation becomes the unit's request text. States renamed: discharged → met; waived → dropped; expired → the derived "overdue", since "an expired obligation may still be discharged or waived late" (PS:1163).
Identity and relations: as a Unit. HAS one claimant (its requester), NAMES who may perform it, usually BLOCKS one Unit.
Invariants: performer is never claimant; for decision and answer the owed declaration closes it with no further acceptance; a Run stopping as blocked, needs decision or needs answer names the obligation it waits on.
Open question for the owner: none

#### ACCEPTANCE CRITERION  (family: work and goals)
Definition: A statement of what will be true when a unit is met, naming the check that would show it and the actor who accepts; agreed before the work is taken.
Kind (D1): record      Stored or derived: stored as append-only revisions, one current
Maintained or achieved (D4), evidence or declaration (D5): each names its route: an instrument's check or a named judge's verdict
In Karant: Contract — "requirements + acceptance criteria + constraints" (KC:4100-4102); Acceptance rule — "agreed alongside the criteria, before the outcome is known ... Silence never counts" (KC:4067-4070); Admission criteria — "The machine-checkable conditions a Change must meet to land, written BEFORE any work starts" (KC:648-650)
In SS Automation: Invariant — "What must be true at the end of a task for it to be \"done\"." (`glossary.yaml`:444)
In Org Brain: no entry; the `Acceptance` field of a feature issue (`lib/issues-validate.mjs`:26, 47); absent on work items and obligations
Elsewhere: Infinitary: "a scope edit writes a revision rather than changing earlier words" (`docs/task-record.md`:9)
Conflict: different words, same meaning (SS Invariant; Karant acceptance and admission criteria).
Resolution: keep **Acceptance criterion** (PALAD, R4, feature issues). An admission criterion is one whose check is an instrument. SS's tuple Invariant is retired into it.
Identity and relations: (unit, revision). Each revision NAMES one accepter, or several with a rule (default: all). A Take and a Run RECORD the revision they were given.
Invariants: never changed in place; a revision after the first Take needs requester and accepter (R5) and voids completion claims made under an earlier one; silence never accepts; a refusal carries a reason.
Open question for the owner: none

#### MET and DROPPED  (family: work and goals)
Definition: The two ways a unit, obligation or goal stops being open. Met: its criterion was accepted or the owed declaration made. Dropped: ended on purpose without being met, reason recorded.
Kind (D1): record      Stored or derived: stored; "closed" is the derived union
In Karant: a goal closes "**met** or **dropped**" (KW `write-ops.md`:92); Drop — "Ending a unit deliberately without accepting it ... Not an erasure" (KC:4079-4081); "\"Done\" is just *closed*, no label" (KL:43); "done/closed (those mean delivered)" (KC:261)
In SS Automation: "pending | running | completed | failed" (SS:2906)
In Org Brain: "open, discharged, expired, waived" (`lib/vocabulary.mjs`:49); a work item is `done` on its holder's word (`finish_work`, BUS:1117-1135); "Stopping is not finishing: only \"verified\", given by a judge other than the run itself, means the work is done." (GL:193)
Conflict: "done" means the holder's say-so, closed, delivered, or accepted.
Resolution: stored lifecycle is **open, met, dropped**, plus "unknown" for an unrecognised value. "Done" is not a state: it is what a performer claims. Cancelled, waived, withdrawn, won't-fix, superseded are reasons for dropped. Failed is a run's stop reason. Parked is an open unit blocked by an obligation.
Identity and relations: a Unit or Goal HAS zero or one standing closure.
Invariants: closure only by appended act; dropped needs a reason and authority over the thing; nothing is deleted; reopening is a new act.
Open question for the owner: none

#### GOAL  (family: work and goals)
Definition: A condition its holder wants to become true by a stated date, defined before work starts by the key results that would prove it.
Kind (D1): record      Stored or derived: stored (holder, statement, date, kind, lifecycle); progress and banked derived
Maintained or achieved (D4), evidence or declaration (D5): achieved once; evidence per key result, then the holder's declaration
In Karant: Goal — "A deadline-bearing objective ... its key results are measurable outcomes, each naming the command or check that proves it (\"what is true after\", never \"what was done\")" (KC:226-234)
In SS Automation: no type; stop condition "invariant_satisfied ... The goal has been achieved" (SS:1930-1931)
In Org Brain: Goal — "Something the owner wants to be true, of one kind (capability, deliverable or outcome), defined by the evidence that would show it is done." (GL:259); `goals` (PS:830-836), no stored state, `deadline text`
Elsewhere: Paperclip: any company actor may set "achieved" (a warning).
Conflict: compatible meanings; Karant requires a date, Org Brain does not; Org Brain's Avoid list bans "objective, OKR, milestone" (GL:260), which is Karant's shape.
Resolution: Org Brain's sentence plus Karant's two requirements (a date; key results naming their check). An undated goal is shown uncomputed, never guessed (KC:296-297). A Karant version is a revision of the key-result set under the same date.
Identity and relations: HAS one holder, MAY NAME one audience, HAS one or more Key results, zero or one standing Achievement.
Invariants: date required; date and key results change only by the holder, with the audience's consent where named (R5); never closed by counting closed units.
Open question for the owner: may a goal be held by a role rather than one person?

#### KEY RESULT  (family: work and goals)
Definition: One statement of what will be true when a goal is met, naming the check that proves it, who produces the evidence and who judges it: the goal's form of an acceptance criterion.
Kind (D1): record      Stored or derived: stored; its state (nothing yet, produced, verified, rejected) derived
In Karant: "key results are measurable outcomes, each naming the command or check that proves it" (KC:231-233); stretch results are "SCORED (0.0–1.0, OKR-style)" (KC:266)
In SS Automation: absent
In Org Brain: Evidence — "One fact that shows progress toward a goal. Each piece has a type ..., who produces it, who checks it, and a state" (GL:269); `goal_evidence`, `evidence_judgments` (PS:837-852); `evidenceState` (WG:32-36)
Conflict: Org Brain uses "evidence" for the requirement and for the fact produced against it.
Resolution: **Key result** is the requirement; evidence and verdict belong to the knowledge and judging families. `goal_evidence` rows become key results.
Identity and relations: (goal, position). BELONGS TO one Goal; IS SERVED BY zero or more Units; HAS many evidence offerings and verdicts.
Invariants: judge is not producer and holds no Take on a serving unit; a rejection carries a reason (WG:91); a verdict older than the newest evidence reads "produced".
Open question for the owner: none

#### ACHIEVEMENT and BANKED  (family: work and goals)
Definition: Achievement: the holder's recorded declaration that a goal is met, citing the verified key results. Banked: every committed key result verified, no achievement declared yet.
Kind (D1): record; projection      Stored or derived: stored; derived
Maintained or achieved (D4), evidence or declaration (D5): a declaration that evidence gates
In Karant: Banked — "A goal (or version) whose work is finished ahead of its date but not yet delivered ... because finished-but-undelivered proves nothing to the client" (KC:253-257); Delivery pin — "the moment banked scope is shown to its audience" (KC:281-282)
In SS Automation: absent
In Org Brain: absent; the page computes `verified` and `total` (WG:66-67)
Conflict: none of words; a gap in two projects.
Resolution: Karant's split: banked derived, "delivered" is the Achievement record. A delivery pin is an obligation of kind decision owed by the holder, due on the goal's date.
Identity and relations: IS OF one Goal, BY its holder, CITES one verdict per committed key result.
Invariants: refused unless every committed key result is verified; the declarer holds no Take on serving work and produced none of the evidence (R1); a later rejection raises an obligation on the holder instead of undoing it silently.
Open question for the owner: none

#### INVARIANT  (family: work and goals; shared with the loops family)
Definition: A condition its holder wants to stay true with no end date, checked at a stated interval; never met, only holding or breached at each reading.
Kind (D1): record; readings are an instrument's records      Stored or derived: stored; "holding" derived
Maintained or achieved (D4), evidence or declaration (D5): maintained; instrument evidence
In Karant: "observe actual state against desired state for ONE NAMED INVARIANT ... A loop is NAMED BY THE INVARIANT IT DEFENDS" (KC:1866-1869)
In SS Automation: two senses: "invariant        # Must hold throughout" (SS:202) and "NOT a general \"thing that doesn't change\" ... invariant = SUCCESS CRITERION for a task" (`glossary.yaml`:451-452)
In Org Brain: absent; a goal of kind capability behaves like one (verified falls back to produced, WG:32-36)
Conflict: SS's tuple uses the word for a goal.
Resolution: two words are needed (section 5b); Invariant keeps its usual sense.
Identity and relations: HAS one holder; a breach RAISES one Unit; a met Goal MAY LEAVE one behind.
Invariants: interval required; a reading missing past its interval is "unknown", never "holding".
Open question for the owner: none

#### EDGE  (family: work and goals; absorbs dependency, blocker, decomposition)
Definition: A typed, directed relation between two units, recorded with who asserted it and when. Four types. **Blocks**: while the source is open the target is not ready and cannot be met. **Sub-unit of**: a separately acceptable piece of the parent. **Discovered from**: found while doing the other. **Replaces**: does the other's work.
Kind (D1): record; "blocked" and "blocker" are projections      Stored or derived: stored; derived
In Karant: Edge — "A directed, human-confirmed dependency between two issues (\"blocked by\"). Inferred dependencies are advisory prose, never edges." (KC:103-105); "blocking is a DAG, sub-issues are a tree" (KL:102-103); a blocker closed not planned leaves dependents "**flagged for re-triage, never silently unblocked**" (KL:186-187)
In SS Automation: `dependencies: "string[]"` (SS:2903); "Supervisor analyzes and decomposes task" (SS:2853)
In Org Brain: "whether it blocks that gate" (GL:99); "an item can wait for the owner or for nobody in particular" (BUS:1293); `runs.parent_run_id` means "follows"
Elsewhere: Infinitary: "`to` is not ready until `from` closes successfully (`done`; dropped never clears), and does not close while `from` is still live work" (TG:24). Paperclip: "Entering `blocked` requires a routable waiting path." (PX:73)
Conflict: Karant's Edge is only the blocking dependency. Karant's blocker holds the start; Org Brain's holds the gate; the bus blocker is a reason string.
Resolution: Karant's word widened, its rule kept (nothing inferred is stored). One blocks meaning that holds both ends. A typed blocker is a blocks edge whose source says what is awaited and, when an obligation, who must act. "Related" is not adopted: "half of all cross-issue mentions were provenance or context" (KL:104-105). "Part" is reader W6's word for an actor's share, so the noun here is sub-unit.
Identity and relations: (from, to, type). A Unit HAS at most one parent, many sub-units, many blockers.
Invariants: no cycle over blocks and sub-unit of together, refused naming the loop; blocks is satisfied only by a met source; a dropped source leaves the target "dead-blocked" and raises a decision on its requester; a parent is not met while a sub-unit is open, and closing all sub-units does not meet it; a reason with no source unit is refused.
Open question for the owner: may a performer add a blocks edge to the unit it holds without a person's confirm, as Karant requires?

#### FRONTIER  (family: work and goals; absorbs readiness)
Definition: The computed answer to "what can move now": open units that are ready, split by whose move is next, with both directions of waiting.
Kind (D1): projection      Stored or derived: derived per read; states its time
In Karant: Frontier — "The computed answer to \"what now\": open issues whose blockers are all closed, split by whose move is next — including both directions of waiting" (KC:137-140); clusters end "UNCLASSIFIED ... Report it; never absorb it." (KL:120-121)
In SS Automation: "group_into_waves" (SS:2865)
In Org Brain: absent
Elsewhere: Infinitary: "**Derived, never stored** ... `blocked`, `held`, `ready`, `deadBlocker`" (TG:35)
Conflict: none
Resolution: Karant's. **Ready**: open, a criterion with an accepter, no open blocker, any "not before" time passed, no live Take. Other derived states: taken, awaiting acceptance, blocked, dead-blocked, overdue, orphaned.
Identity and relations: PROJECTION OF Units, Edges, Takes.
Invariants: no catch-all (a unit fitting no state is reported unknown); nothing derived is written back.
Open question for the owner: none

#### MOVE  (family: work and goals)
Definition: The next physical action one actor can take on one unit now, from a closed catalogue.
Kind (D1): projection      Stored or derived: derived per read and actor
In Karant: "The next physical action on an item ... Seven, the closed catalogue: **DO · DRAFT · UNBLOCK · SPLIT · DELEGATE · ASK · FILE**. A task is never doable; only its move is." (KC:191-194)
In SS Automation: `/step`, one pass of the loop (SS:1956-1975)
In Org Brain: absent
Conflict: none
Resolution: adopted unchanged. The unit lasts; the move is one sitting.
Identity and relations: OF one Unit FOR one actor; a Run MAY RECORD the move it carried out.
Invariants: never stored on the unit.
Open question for the owner: is the catalogue of seven right for platform agents' work too?

#### QUEUE  (family: work and goals; the actor's focus view)
Definition: One actor's ordered, bounded view of the frontier: what it holds, what it owes others, what it may take next, each line with its move and the reason for its place.
Kind (D1): projection      Stored or derived: derived; never stored as a list
In Karant: "the standing queue, DERIVED at read time, never stored ... One substance, filtered per claimant" (`scripts/toc.mjs`:2-8); Owner's desk (KC:172-173); Lane — "The work one seat takes, in order" (KC:2803); Working set — "The bounded set of context a body must hold RIGHT NOW" (KC:3426)
In SS Automation: absent
In Org Brain: "Queue / work item: Each subscriber's copy" (RM:17), taken in id order (BUS:1093); Waiting on you — "Everything that waits on one person" (GL:254)
Conflict: same word: stored rows in arrival order (Org Brain) against a derived order (Karant).
Resolution: Karant's meaning. Org Brain's stored queue splits into deliveries (signals family) and Takes. "Waiting on you" is a person's queue limited to obligations they owe. "Owner's desk" is retired into it. The working set is the bound on a queue's length, not a view. Computed order: blockers before dependents; a goal chain at or below its buffer; pushes; work waiting behind; age.
Identity and relations: FOR one actor; PROJECTION OF the Frontier.
Invariants: recomputed per read; states its time; writes no order onto a unit.
Open question for the owner: none

#### PUSH  (family: work and goals; absorbs priority)
Definition: A sponsor's recorded elevation of one unit above where the computed order placed it, kept with the order's objection. The only stored input about priority.
Kind (D1): record of a happening      Stored or derived: stored, append-only; priority itself derived
In Karant: Push — "The sponsor's deliberate elevation of an item above where the ordering placed it — taken WITH the ordering's objection on the record rather than erased." (KC:814-816); "priority is personal input feeding computed views, never a stored fact" (KC:158-159); "A stale stored priority would read as a current one, which is worse than none." (KW `lens.md`:8-9)
In SS Automation: absent
In Org Brain: absent
Conflict: Karant refuses a stored priority; reader W9 proposes a column; Infinitary and Paperclip store one.
Resolution: no priority attribute. Karant's "line" and "bet" (KQ:31-34) are derived from whether a unit serves a committed key result.
Identity and relations: ON one Unit, BY one sponsor.
Invariants: carries a reason; lapses when the unit closes or its author retracts it.
Open question for the owner: platform agents work with nobody present to state a priority. Are goal dates and pushes enough, or do you want a stored per-person ordering, which Karant refused?

#### TAKE  (family: work and goals; absorbs claim, lease, recovery)
Definition: An actor's recorded commitment to perform one unit under its current criterion by a promised time, held under a lease that lapses unless renewed.
Kind (D1): record of a happening (D2: take)      Stored or derived: stored; "live" and "orphaned" derived
In Karant: `toc claim` — "grabbing an item is itself an APPEND to the record ... two bodies cannot silently take the same item" (`scripts/toc.mjs`:8-10), no expiry; Assignment — "**this BODY plays this ROLE under this contract, for this span.**", "_Realization_: **none yet**" (KC:3445-3446, 3458)
In SS Automation: `assigned_agent` (SS:2905)
In Org Brain: Lease — "A claimed work item belongs to the session for 15 minutes, extended by heartbeats and progress. An expired lease returns the item to the queue." (RM:19); `sweep()` "ends lost sessions, returns their work ... It runs inside every heartbeat" (RM:223)
Elsewhere: Paperclip opens "a board-owned recovery action without changing the source assignee" (PX:762).
Conflict: "claim" means taking work (`claim_work`), saying something is needed (claimant) and saying work is finished (`CLAIM <id> done by`, KQ:70).
Resolution: **Take** (D2's word); "claim" is kept for statements. Held by an actor, carried out by its sessions: Karant's Assignment made real for one unit. **Recovery** is an Invariant, "every taken unit has a live holder", checked by an instrument that needs no performer alive; after a set number of expiries it raises a decision on the requester.
Identity and relations: ON one Unit, BY one actor, UNDER one criterion revision; HAS many Runs.
Invariants: at most one live take per unit, in one atomic write; the taker is not the accepter; end reason is handed back, released, expired, handed off or revoked; expiry is written by the instrument; after expiry another actor may take it.
Open question for the owner: none

#### RUN  (family: work and goals; absorbs attempt, checkpoint, heartbeat, interruption)
Definition: One continuous attempt at a unit by one session under one take, from start until it stops, recorded with why it stopped.
Kind (D1): record of a happening      Stored or derived: stored
In Karant: Run — "One traversal of one workflow for one project." (KC:4238-4239)
In SS Automation: "status: \"running | completed | converged | stuck | interrupted | limit_reached\"" (SS:2022)
In Org Brain: Run — "One attempt at a piece of work by the platform, from its start until it stops, kept as one record with why it stopped." (GL:178); `workflow_steps`: "One row per checkpoint reached, recorded once. verified_by: bus = the bus checked the facts itself; agent = an agent attested it." (BUS:374)
Conflict: "step" is a step of a project (GL), a bus checkpoint, and one pass of SS's loop. Paperclip's "heartbeat" is a scheduled wake.
Resolution: Org Brain's definition, widened to any actor's session and always naming its unit and take. Attempt count is the number of runs. **Checkpoint** (the bus's word) is a point reached, marked checked by an instrument or told by the performer. **Heartbeat** is a session's sign of life that renews the lease. **Interruption** is a stop reason; the take may survive.
Identity and relations: UNDER one Take, BY one session, HAS many Checkpoints, MAY FOLLOW one Run.
Invariants: stopping is not finishing; stop reason from the closed set (`lib/vocabulary.mjs`:61-74).
Open question for the owner: none

#### HAND-BACK  (family: work and goals; absorbs completion claim)
Definition: What a performer returns to the requester when it ends its take: the result, the evidence and where it is, and what it could not do. Saying the criterion is met is a completion claim.
Kind (D1): record of a happening      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): a claim, told by the performer, never "observed"
In Karant: Handback — "its result, its evidence, and what it could not do ... a handback goes UP, to whoever dispatched the unit" (KC:800-803); Hand-back — "Returning unbuilt slices to the owner at a pre-agreed boundary" (KC:4106-4108)
In SS Automation: `result: "Message | null"` (SS:2907)
In Org Brain: `result text`, written with status `done` (BUS:1117-1135)
Conflict: two Karant spellings; Org Brain treats the performer's "done" as closure.
Resolution: one concept. It ends the take and never closes the unit.
Identity and relations: ENDS one Take; MAY CARRY one completion claim, ANSWERED by an acceptance or a refusal.
Invariants: all three parts present, "nothing" said outright; evidence is "Evidence someone who was not present could later find" (KC:4085).
Open question for the owner: none

#### HAND-OFF  (family: work and goals; absorbs reassignment)
Definition: Moving work in flight, with its context, to a successor who accepts it by restating it. Between sessions of one actor the take continues; between actors it ends as "handed off". A reassignment is a hand-off decided by the requester.
Kind (D1): record of a happening      Stored or derived: stored
In Karant: "a handoff goes SIDEWAYS, from one workflow to the next" (KC:802)
In SS Automation: absent
In Org Brain: "A session hands its agent to a replacement session: task, context, decisions, outstanding work" (BUS:261); no function moves work to another platform agent (reader W9)
Conflict: context passed to the next workflow (Karant) against one session replacing another (Org Brain).
Resolution: one meaning, a sideways transfer the receiver accepts.
Identity and relations: ABOUT one Take, FROM one holder TO one successor.
Invariants: effective only on acceptance; exactly one live take throughout; a reassignment records who decided and why.
Open question for the owner: none

#### GAP  (family: work and goals; the ungated capture)
Definition: A cheap record that something is missing that should exist, written when noticed, by anyone. Not a unit of work.
Kind (D1): record      Stored or derived: stored, append-only
In Karant: Gap — "Something missing that should exist." found "**judged**" or "**derived**" (KC:828-833); a repeat "is evidence that WHAT WAS CAPTURED IS A SYMPTOM" (KC:851-852)
In SS Automation: absent (Finding, SS:2398, is the knowledge family's)
In Org Brain: five side doors, among them `start_own_work` ("this work did not come from the queue", BUS:1310) and `workflow_finding_proposals` (PS:1990)
Elsewhere: Infinitary: a follow-up is "never a child - joined to the crewmate's task by a `discovered-from` edge" (TG:492)
Conflict: different words, one act.
Resolution: **Gap**. Capture needs no permission and creates no work.
Identity and relations: MAY BE DISCOVERED FROM one Unit or Run; HAS zero or one Disposition.
Invariants: never edited; never counted in an estimate or a progress figure.
Open question for the owner: none

#### INTAKE  (family: work and goals; absorbs confirm gate, sponsor, verdict on intake)
Definition: The gated act that gives each gap one disposition and, where that is new work, opens a unit under a sponsor's confirm for that item.
Kind (D1): record of a happening      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): the sponsor's declaration
In Karant: Intake — "the only path by which unstructured thought becomes graph changes" (KC:1248-1250); five verdicts (KW `SKILL.md`:71-80; KC:1254 says four); Confirm gate — "an itemised human OK, per item" (KC:1263-1265); Sponsor — "The human whose confirm a write travels under; every write has exactly one." (KC:1268-1269)
In SS Automation: absent
In Org Brain: a finding's disposition: "fixed, planned, temporary, accepted" (PS:1939)
Conflict: "verdict" also names a judge's ruling; "admission" is taken (KC:648).
Resolution: **Intake**; its outcome is a **Disposition** (Org Brain's word), so verdict stays with judging: new work; bears on an existing unit; goal or key result; preference; covered; not wanted. The **sponsor** is the holder of the goal served, or the requester of the unit it was discovered from, or their licensed delegate.
Identity and relations: a Disposition IS OF one Gap, BY one sponsor; an admitted Unit HAS one sponsor and one "discovered from" edge.
Invariants: silence is not consent; a partial OK admits only what was OK'd; the proposer never confirms its own proposal; "covered" and "not wanted" record the match or the reason.
Open question for the owner: may a platform agent hold a standing licence to admit small discovered work within a budget?

#### ESTIMATE, SLACK, BUFFER, VELOCITY FACTOR  (family: work and goals)
Definition: Estimate: a dated, attributed statement of how much work a unit will take. Slack: time to a goal's date minus estimated remaining work on its chain, scaled by the velocity factor. Buffer: the part of slack held for surprises. Velocity factor: measured actual over estimated work for met units.
Kind (D1): Estimate is a record; the rest are projections      Stored or derived: estimates and each goal's buffer size stored; the rest derived
In Karant: Slack — "Time until a goal's line minus estimated remaining work on its chain, blockers included." (KC:288-289); Velocity factor — "Measured actual-vs-estimate ratio, computed from finished actions' records" (KC:303-304); Buffer — "insurance against estimates being guesses, spent only by surprises, never on wants" (KC:310-311)
In SS Automation: absent
In Org Brain: money only (`estimate_usd`, PS:1327)
Conflict: none
Resolution: Karant's definitions, with estimates stored as records. Absent is unknown: "absent and zero stay different facts" (KC:297).
Identity and relations: a Unit HAS many Estimates, newest governing; one Slack per Goal per read.
Invariants: one value per goal per read (Karant once "held THREE slack values", KW `lens.md`:151); a chain with an unestimated unit or an undated goal reads uncomputed.
Open question for the owner: the measure. Karant counts turns, Org Brain money and time. One for all actors?

#### PROGRESS and REMAINING WORK  (family: work and goals)
Definition: Remaining work: the newest estimates of the open units in a goal's closure, summed as of a time. Progress: two figures never merged: proof (committed key results verified) and work (estimated work met out of all known), beside the growth of known work.
Kind (D1): projection      Stored or derived: derived
In Karant: "Which tasks serve which goal is COMPUTED from the dependency closure, never stored" (KW `lens.md`:62-63); "spent blocks leave" (KC:360)
In SS Automation: the gradient, self-reported (SS:1795, heading only)
In Org Brain: `verified` over `total` (WG:66-67)
Conflict: none
Resolution: both figures. A goal's closure is every unit reachable over blocks and sub-unit of from the units serving its key results.
Identity and relations: OF one Goal AT one time.
Invariants: every figure states its time; no percentage stored.
Open question for the owner: none

## 2. Collision list

| Word | Meanings found | Ruling |
|---|---|---|
| task | Loose in all three; on four Avoid lists | Not a term: unit of work |
| obligation | Karant: the prompt's demands. Org Brain: an owed act | Org Brain's |
| claim | Taking work; saying it is needed; saying it is finished | A statement only; taking is a Take |
| done | Holder's say-so; closed; delivered; accepted | Not a state: met, dropped |
| queue | Stored rows (Org Brain); derived order (Karant) | Karant's |
| lane | A seat's chain (KC:2802); the split between a platform agent's work and a person's (Karant scripts) | Glossary sense, planning only |
| step | Project step; bus checkpoint; SS loop pass | Project step; inside a run, checkpoint |
| handoff | Karant: to the next workflow. Org Brain: session succession | Any accepted sideways transfer |
| verdict | Intake's class; a grader's or judge's ruling | Judging only; intake gives a disposition |
| admission | Karant: a change's machine checks | Not for letting work in |
| invariant | SS tuple: success criterion. Elsewhere: must stay true | The second |
| heartbeat | Org Brain: sign of life. Paperclip: scheduled run | Org Brain's |
| inbox, batch | Infinitary: message lane; merge queue | Not used here |
| part | W6: an actor's share. Infinitary: child task | W6's; here sub-unit |
| unit | Karant Unit and Intelligent unit | Always "unit of work" |
| owner | Platform owner; on Karant Sponsor's Avoid list | Say requester, holder, sponsor, accepter |
| goal readings | "an older count of GitHub issues per topic, not goals in this sense" (GL:261) | Retire the name |
| milestone | A tracker's object | Never a concept |
| blocked, parked, expired | Stored statuses in Org Brain | Derived |

## 3. Relations inside the family

1. Unit HAS one requester (Actor, actors family); one current Acceptance criterion of many revisions, each NAMING one or more accepters; zero or one Due point; one lifecycle value.
2. Obligation IS A Unit of kind check, answer, decision, confirmation or evidence.
3. Edge JOINS two Units (many to many), one type of four; a Unit HAS at most one parent.
4. Unit SERVES Key result (many to many): the only stored link between work and goals.
5. Goal HAS one holder, zero or one audience, one date, one or more Key results, zero or one standing Achievement.
6. Key result HAS one producer, one judge, many evidence offerings and verdicts (knowledge and judging families).
7. Achievement IS OF one Goal, CITES one verdict per committed Key result.
8. Invariant HAS one holder, many readings; a breach RAISES one Unit.
9. Take IS ON one Unit, BY one Actor, UNDER one criterion revision; a Unit HAS many Takes, at most one live.
10. Run IS UNDER one Take, BY one Session (actors family); HAS many Checkpoints; MAY FOLLOW one Run.
11. Hand-back ENDS one Take; an Acceptance or Refusal (judging family) ANSWERS its completion claim.
12. Hand-off IS ABOUT one Take, FROM one holder TO one successor.
13. Gap MAY BE DISCOVERED FROM one Unit or Run; HAS zero or one Disposition, BY one sponsor, which MAY OPEN one Unit, Goal or Key result.
14. Estimate IS OF one Unit, BY one Actor. Push IS ON one Unit, BY one sponsor.
15. Projections: Frontier, Queue, Move, Banked, Slack, Remaining work, Progress, and the derived states of a unit.
16. Every act IS RECORDED THROUGH an acted-for record (authority family) and MAY CAUSE a delivery (signals family).

## 4. What the family cannot yet express

- **Individuals.** A take names an actor, not the model or configuration that worked. Fix: the Run records its session's configuration.
- **Time.** Karant keeps no record of when a dependency became known. Fix: every act stores when it happened and when it was recorded.
- **Absence.** "Nothing blocks this" is only as good as the edges declared. Fix: an explicit act "no blockers, declared by X"; undeclared reads unknown.
- **Conflict.** Two sponsors' pushes; two goals whose chains cannot both fit. Fix: show both; raise a decision on both holders. No rule proposed.
- **Composition.** PALAD "deliberately says nothing about how one is first carved" (KP:34). A split is recorded; its quality is not.
- **Causation.** "Discovered from" is provenance, not cause. Left to the signals family.
- **Plural authority.** One requester, sponsor and holder each. Fix: allow a role with a rule once the authority family defines one.
- **Shared resources.** "width is not capacity" (KC:2841): two chains can collide with no edge between them. A "touches" list on a unit would help; unproven.
- **Recurring work.** Modelled only as an invariant whose breaches or readings raise fresh units.
- **Partial achievement.** Only stretch key results are scored.
- **Cost.** No link from unit or goal to spend. Fix: sum run budgets through take and unit.
- **Mirrors.** A unit that also lives as a GitHub issue. Fix: an external reference; the record wins.

## 5. Disagreements

### Answers to the six questions

**(a) The one unit.** The Unit of work, Karant's definition. Reader W9 is right that the mechanics of `obligations` (state by appended events, a closing rule in the database, a due point, a stable key) are the base. I disagree that the concept is the obligation widened. (1) The constraint is the wrong one: an obligation forbids the claimant from performing, R1 forbids the performer from accepting. Widened, it would stop an actor doing work it asked for, which every source allows, and still not stop self-acceptance. (2) An obligation has a debtor from birth; a ready unit is owed by nobody until taken. (3) The glossary keeps "task" off the obligation on purpose. Karant's node-plus-move survives (the unit is the node; the move stays computed). Infinitary's task plus specification revision is the unit plus criterion revisions. The rest become: kinds of it (obligations, gate cards, questions, open items, project steps, feature issues); takes on it (bus work items of kind task); executions of it (runs, workflow runs, experiment runs); projections or mirrors (GitHub issues, hand-off snapshots, queues); not work (goal evidence rows are key results; bus updates and acknowledgements are messages). **Strongest argument against:** a general word above an enforced table invites a second table, the fragmentation being cured. One table carrying both closing rules answers it; otherwise W9's single word is safer.

**(b) Goal.** A condition wanted true by a date, proven by key results that each name a check, a producer and a judge who is not the producer. Work attaches to the key result, by one stored link; other membership is computed. Achievement is the holder's declaration, refused until every committed key result is verified; the holder holds no take on the serving work. Two words are needed: an invariant can never have an achievement record, and Karant's "standing and occurring" test (KC:3512-3520) separates the two on lifetime, writer and read shape.

**(c) Stored and derived.** Stored on a unit: open, met, dropped. Stored as records: criterion revisions, due point, edges, takes, hand-backs, acceptances, refusals, estimates. Derived: ready, taken, awaiting acceptance, blocked, dead-blocked, overdue, orphaned, closed. Karant's "explicit state" (KC:150-152) holds in this form: acts are stored, and no state is read from an act's absence.

**(d) Remaining work.** Karant's three are sound for known work and silent on growth: the velocity factor corrects wrong estimates, not missing units, and the buffer was sized by feel. They need stored: an estimate per unit; actuals, which requires runs linked to units; a date per goal; the recorded time of every unit and edge. Growth of known work is then a projection and can size the buffer.

**(e) Discovered work.** **Gap** for the capture; **Intake** for admission. The sponsor admits: the holder of the goal served, the requester of the unit it came from, or their delegate.

**(f) Focus view.** The **Queue**, a projection of the frontier for one actor, bounded by its working set. The only stored personal input is the **Push**.

### With readers and the report

1. Synthesis point 4 and W9 section 6: see (a).
2. W9, priority as "One column on the unit": rejected; Karant refuses it with a recorded reason.
3. W9, "one column saying whether the goal is maintained or achieved once": two concepts instead.
4. W9, "`work_items` becomes ... the claim": agreed, but the word is Take.
5. GL:260 bans "objective, OKR, milestone" for a goal while GL:259 defines the OKR shape. The ban should go.
6. GL:269 makes the requirement and the produced fact one "evidence". They are two.
7. W2's borrowed edges: "related" dropped.
8. The assignment lists "working set" as a focus view. Karant defines it as a bound on context.
9. Karant against itself: KC:1254 says four verdicts, the skill says five; KC:659 puts "acceptance criteria" on an Avoid list while KC:4049 defines Unit with it.

### Not settled by the evidence

- One blocks edge or two (start, close). Lean: one that holds both.
- Take or claim. Lean: Take, though every existing command says claim.
- Invariant or "standing goal". Lean: Invariant; the page label is the owner's.

## 6. Not read

- Karant `CONTEXT.md` outside lines 95-365, 519-560, 648-661, 730-760, 800-960, 1246-1320, 1865-1880, 2788-2860, 3114-3122, 3425-3470, 3512-3551, 4042-4110, 4137-4152, 4226-4275. Work-graph skill: `lens.md` outside 3-9, 53-90, 196-220; `SKILL.md` outside 60-130; `write-ops.md` one line; the other mode files not opened. `issue-labels.md` outside 28-50, 96-128, 178-190. PALAD skill outside 15-80, 96-135. Scripts: `queue.mjs` 1-80 and 120-180, `toc.mjs` three spans; others not opened. No migrations, ADRs or records.
- SS Automation: `schema.yaml` 196-202, 297-312, 1404-1449, 1921-1975, 2016-2046, 2845-2918 and `glossary.yaml` 436-456 only. Not opened: principles, the Thinking Tuple guide, DSLP, `agent-kernel-mcp`.
- Org Brain: `schema.sql` 55-100, 244-262, 344-376, 460-482, 980-1000, 1085-1180, 1285-1313; `platform-schema.mjs` 826-856, 1098-1245 and matched lines; `obligations.mjs` 20-60; `web-goals.mjs` 1-100; `vocabulary.mjs` 45-75; the bus README by matched lines. Not opened: `agentctl.mjs`, `lib/commands/`, `experiments/schema.sql`, `knowledge/`, loop and build code, decision records.
- Infinitary and Paperclip: only the quoted lines, found by search.
- Reader notes: W1, W2, W9 in full; W3 to its section 10; R1, R8 searched; R5, R6, R7 and W4 to W8 not opened.
- Nothing was run. The count of thirteen representations and the missing Org Brain functions rest on reader W9.
