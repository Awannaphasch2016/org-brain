# B3 — Signals, events, operations and loops

Builder B3, 21 Dec 2026. Every quotation was opened in its source. "Elsewhere" is omitted where it teaches nothing.

Paths: **K** = karant `CONTEXT.md`; **KI** = karant `docs/loops/INVARIANTS.md`; **SS** = ss-automation `.claude/kernel/schema.yaml`; **GL** = org-brain `GLOSSARY.md`; **BUS** = org-brain `docs/agent-bus/schema.sql`; **BR** = org-brain `docs/agent-bus/README.md`; **VOC** = org-brain `lib/vocabulary.mjs`; **TP** = Triagepipeline.

## 1. Concept entries

#### OCCURRENCE  (family: signals)
Definition: Something that happened, in the world or inside the platform, whether or not anything noticed it.
Kind (D1): happening      Stored or derived: never stored
Maintained or achieved (D4), evidence or declaration (D5): does not apply
In Karant: Occurrence — "Something that happened. Most are never recorded" (K:3055-3056)
In SS Automation: Event — "A discrete occurrence at a point in time… Events are immutable facts once they occur" (SS:265-266): one word for the happening and its record
In Org Brain: absent; `occurrence` in `lib/control-records.mjs:56` means the fields an acted-for record carries
Conflict: different words, same meaning (SS); same word, different meaning (Org Brain's field)
Resolution: Karant's word and definition. SS's Event splits into Occurrence and Event. Org Brain's field is renamed.
Identity and relations: no identity until observed. An Occurrence IS OBSERVED THROUGH zero or more Watches.
Invariants: nothing cites an occurrence directly, only an observation or an event of it.
Open question for the owner: none

#### WATCH  (family: signals; includes source)
Definition: A standing commitment to look at one source for one kind of change, remembering the last look it accepted and surfacing only the difference since. A source is a named place where occurrences can be read.
Kind (D1): record (standing)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; declared
In Karant: Watch — "A persistent observation of a source that remembers its last-seen **baseline** and, on each look, surfaces only the **diff** to its **subscribers**, then advances the baseline"; Avoid "polling (a transport mechanism a watch may use, not the object)" (K:433-446). "No catalogue → no watcher, whatever the plumbing does" (K:3673-3674)
In SS Automation: absent; `Event.source` is "What/who produced this event" (SS:277-280), the producer and not the place
In Org Brain: no shared record. `agentctl watch` is "A session's doorbell" (BR:210); `lib/phase-watch.mjs:1-5`: "A scheduled check… needs no store of its own"
Conflict: same word, different meaning: Org Brain's `watch` is a session waiting for work
Resolution: Karant's definition. `agentctl watch` is renamed. Source means the place; the producer is the event's actor.
Identity and relations: (source, what is looked for, instrument). A Watch IS ON exactly one Source; HAS one Baseline, one Phase coupling, one Cadence; PRODUCES many Observations.
Invariants: sources are a closed list; a watch not looked at within its cadence reads "not watching", never "no change"; it claims no rung above the one proven (catalogued, watched, attested: K:3685-3688).
Open question for the owner: none

#### BASELINE  (family: signals; includes cursor)
Definition: What a watch remembers of the last look it accepted: a fingerprint of the content, or a cursor, which is a position in an ordered feed.
Kind (D1): projection      Stored or derived: derived by folding the watch's accepted observations; may be cached
Maintained or achieved (D4), evidence or declaration (D5): maintained; by evidence
In Karant: "State held by a watch is *derived by folding its event stream*, never mutated in place" (K:436-437)
In SS Automation: absent
In Org Brain: absent as a concept; each watcher keeps its own
Elsewhere: TP — saved "only when every check passed, so a bad file never becomes the new normal" (`scripts/check_data.py:16-17`); "keep this the last write. If a cell above fails, the bookmark stays where it was" (`notebooks/build_tickets.py:168`)
Conflict: none
Resolution: one concept; a cursor is a baseline over an ordered feed.
Identity and relations: a Baseline BELONGS TO exactly one Watch.
Invariants: **a baseline moves only after validation passes**; it is the last write of a look; a failed fetch or check leaves it unchanged; it moves backward only through a recorded operation.
Open question for the owner: none

#### PHASE COUPLING  (family: signals; values coupled, uncoupled; includes observer)
Definition: Whether a watch's looks are started by the source's own emission (coupled) or by the watch's own clock (uncoupled).
Kind (D1): record (a property of a watch)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): declared
In Karant: "A COUPLED observer is woken by the emission… An UNCOUPLED observer keeps its own clock… kept ON PURPOSE as an audit, since a checker that shares fate with the checked is no checker"; Avoid "push vs poll (the mechanism, not the property)" (K:1368-1391)
In SS Automation: absent
In Org Brain: both exist unnamed: the GitHub ingest workflow and the phase-watch cron
Elsewhere: Windmill's monitor "Only ever starts a schedule, never stops one" (`backend/windmill-queue/src/schedule.rs:792`)
Conflict: none
Resolution: Karant's term. It carries the owner's statement: polling and webhooks are "alternative mechanisms for observing changes". "Observer" is the instrument that performs a watch's looks, not a separate concept.
Identity and relations: one value per Watch.
Invariants: a coupled watch whose silence would go unnoticed has an uncoupled audit watch on the same source; both yield the same event key, so they cannot double-count; the audit does not run inside what it audits.
Open question for the owner: none

#### OBSERVATION  (family: signals)
Definition: An instrument's reading of a source at a stated time, kept with what it actually read. It is the first record of an occurrence.
Kind (D1): record      Stored or derived: stored when it shows a difference or a failure
Maintained or achieved (D4), evidence or declaration (D5): evidence; "observed" is set by the instrument, never by an actor (D2)
In Karant: no entry; "What starts a workflow is the *event* — the recorded observation" (K:3118-3119)
In SS Automation: absent from the kernel schema
In Org Brain: absent
Conflict: the owner's list has "observation" and "signal". Karant uses "signal" for the tier (K:2665) and a person's prompt (K:415), and lists it under Occurrence's Avoid (K:3060).
Resolution: Observation is kept. **"Signal" is retired as a link in the chain**; it survives in "Signal layer" (the family) and "Signal rule".
Identity and relations: (watch, time, fingerprint). An Observation IS MADE THROUGH one Watch; HAS one Validation result; BECOMES zero or one Event.
Invariants: names its watch and instrument; a look with no difference writes no observation; an actor's statement is never stored as one.
Open question for the owner: none

#### VALIDATION  (family: signals)
Definition: A deterministic check that an observation is whole and well-formed, made before anything is concluded from it.
Kind (D1): happening; its result is a record on the observation      Stored or derived: result stored
Maintained or achieved (D4), evidence or declaration (D5): evidence, by code
In Karant: absent
In SS Automation: Constraint — "A condition that must hold" (SS:189)
In Org Brain: only `ON CONFLICT (delivery_id) DO NOTHING` (BUS:104); content is not checked
Conflict: none
Resolution: Validation asks "did we read it right"; Qualification asks "does it matter". Validation is first.
Identity and relations: one result per Observation.
Invariants: no model judgement; a failure leaves the baseline unmoved and is itself recorded as an event.
Open question for the owner: none

#### IDENTITY RESOLUTION  (family: signals)
Definition: Deciding whether two records refer to the same thing, with three outcomes: same, different, to check.
Kind (D1): happening; its ruling is a record      Stored or derived: ruling stored
Maintained or achieved (D4), evidence or declaration (D5): evidence when a rule decides; declaration when a person does
In Karant: Identity — "The what-it-is of a principal" (K:3297-3298): another concept
In SS Automation: Identity — "what makes an entity THE SAME entity across time, mutation, or different implementations" (SS:511-512): the criterion, not the act
In Org Brain: `delivery_id text NOT NULL UNIQUE` (BUS:54); CD-079's match by link (BUS:1352)
Elsewhere: TP — "A triager's decision (`decided_by = 'person'`) is never overwritten" (`notebooks/link_crashes.py:11`)
Conflict: "identity" has three meanings (REPORT section 4)
Resolution: the owner's phrase names the act; SS's Identity supplies its criteria; bare "Identity" goes to the roles family. Two tiers: a certain match (the source's id) is made before the event and is its key; an uncertain match (similarity) is made after, as a ruling that rules read when they count.
Identity and relations: a ruling IS ABOUT exactly two records.
Invariants: every ruling says who decided; a rule rewrites only rule-decided rulings; rules count by resolved identity.
Open question for the owner: none

#### QUALIFICATION  (family: signals)
Definition: Deciding whether a validated observation is recorded as an event, and of which kind.
Kind (D1): happening; its record is the event, or a count of what was dropped      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): by lookup in a declared vocabulary
In Karant: "recording a new kind of occurrence widens a closed set, which is a decision rather than an append" (K:3063-3065)
In SS Automation: absent
In Org Brain: none; the one filter is "A bot's comment is not work" (BR:307)
Conflict: none
Resolution: the link where things are **deliberately dropped**: an observation of a kind declared "not recorded" is counted and dropped. An unrecognised kind is kept, as an event of kind `unknown`, pending. Thresholds over many events are signal rules, not qualification.
Identity and relations: one outcome per Observation.
Invariants: three outcomes only (known kind; `unknown`; dropped and counted per watch); deterministic.
Open question for the owner: none

#### EVENT  (family: signals)
Definition: A record that an occurrence of a known kind happened, with its source, subject, actor and times. Written once.
Kind (D1): record      Stored or derived: stored, append-only
Maintained or achieved (D4), evidence or declaration (D5): evidence when made from an observation; by construction when emitted by an operation
In Karant: Event — "A data record expressing an occurrence and its context. An event is a *budgeted* vocabulary, not a log line"; Avoid "occurrence, message, log entry" (K:3062-3074)
In SS Automation: Event — "A discrete occurrence at a point in time" (SS:265)
In Org Brain: `events` — "Immutable event log. delivery_id deduplicates redeliveries. Rows older than 30 days are purged" (BUS:69); it also holds messages between platform agents (BUS:303); `run_events`
Conflict: three meanings: the happening (SS), the record (Karant), the message on a bus (Org Brain's table)
Resolution: **Event is the record.** The happening is an Occurrence. What is put before a recipient is a Notification; what an actor says to a recipient is a Message.
Identity and relations: event key (source plus the source's own id). An Event HAS one Event kind; NAMES one Source; IS STARTED BY zero or one Event or Command (Karant's Trigger: "Every segment has exactly one", K:3138); carries three times: occurred, observed, recorded.
Invariants: never updated; unique key; kind in the closed set; an emitted event is written in the transaction of the change it records.
Open question for the owner: if state is derived from events, which events may the 30-day purge remove?

#### EVENT KIND  (family: signals; includes domain and integration event)
Definition: One entry in the closed, budgeted vocabulary of things worth recording, named as object and past-tense verb.
Kind (D1): record (standing)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): declared by the vocabulary's owner
In Karant: "the ten `type` values are facts (`run.created`, `ask.raised`, `artifact.written`)" (K:3077-3078). Integration event — "An event published ACROSS a boundary, as against a **domain event**, which stays inside the part that raised it… not everything that happens is published" (K:1353-1356)
In SS Automation: `Event.type`, a free string (SS:269-272)
In Org Brain: `kind`, `action`, free text (BUS:56-57); closed sets exist for statuses only: "a status word is a contract" (VOC:3)
Conflict: Org Brain uses "kind" for five other things
Resolution: Karant's budget rule. A kind declares its origin (observed through a watch, or emitted by an operation), scope (internal or published: the domain and integration event), subject type, expected volume and default grade.
Identity and relations: its name. An Operation EMITS one or more Event kinds; a Signal rule MATCHES one or more.
Invariants: closed set including `unknown`; adding a kind is a recorded decision; only published kinds cross a boundary; an emitted kind is written only by its operations.
Open question for the owner: none

#### SIGNAL RULE  (family: signals; includes subscription)
Definition: A stored condition over events (kinds, filter, window, threshold) paired with a route. When the condition is met it fires once and starts a reaction.
Kind (D1): record (standing)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; declared
In Karant: "typed events emitted by watchers, plus RULES that fold them into notifications… every new capability is therefore a WATCHER PLUS A FOLD" (K:2666-2669); "TRIPWIRE, trial criterion, subscription and cadence detector are one evaluator with four configurations… currently UNBUILT" (K:1198-1210)
In SS Automation: `Event.triggers` — "What this event triggers" (SS:285-288): the reaction is written on the event
In Org Brain: `subscriptions` — "an agent receives a work item for each event on its topic" (BUS:49); the folds are code in `sweep()` (BUS:1137)
Conflict: bare "rule" is taken: Karant avoids "rule (bare — collides with acceptance rule)" (K:2972); Org Brain has `requests.rule` (BUS:991)
Resolution: "Signal rule", from Karant's "standing signal rule". A **subscription** is the rule with no fold. A **tripwire** is one armed in advance. One evaluator serves all.
Identity and relations: name and version. A Signal rule MATCHES one or more Event kinds; HAS one Route; each firing IS an Event.
Invariants: a rule changes no state itself; one firing per met condition (a once-only key, as BUS:482); it states its threshold, window, minimum support and accepted false alarms; it changes only by a new version.
Open question for the owner: none

#### TRIPWIRE  (family: signals; includes arm)
Definition: A signal rule armed in advance by a decision: a condition paired with a route chosen before the condition can occur, so that meeting it needs detection and no judgement.
Kind (D1): record (standing)      Stored or derived: stored; armed, then fired or superseded
Maintained or achieved (D4), evidence or declaration (D5): armed by declaration; fired by evidence
In Karant: Tripwire — "A condition paired with a pre-decided route, armed while judgment is clean; the future only detects, it never re-decides" (K:1303-1305). Arm — "To write down both halves of a tripwire… before the condition can occur" (K:1310-1312). "A tripwire with no observer is a broken tripwire" (`docs/agents/storage.md:125`)
In SS Automation: `max_iterations_safety` — "Safety net to prevent infinite loops" (SS:1940-1941)
In Org Brain: unnamed, in code: thresholds in `bus_settings` (BUS:445); `EFFECT_CONFIRMATION_DUE_MS` (`lib/obligations.mjs:36`); the Spend cap (GL:197)
Conflict: none; Karant keeps "trigger" for "the event that moves a segment" (K:1307-1308)
Resolution: Karant's word and definition, stored as a configuration of Signal rule.
Identity and relations: its name and the decision it guards. A Tripwire IS ARMED BY one actor under one decision; HAS one observer; BOUNDS zero or one Loop.
Invariants: both halves are written before arming; **only an actor who may take the route's action may arm it**, and the route later runs on that recorded authority; the performer of the work it bounds can neither arm, alter nor disarm it (R1, R5); it fires at most once; without a live observer it reads "broken".
Open question for the owner: may a platform agent arm a tripwire whose route executes an operation, within its licence, or is arming reserved to a person?

#### ROUTE  (family: signals; includes routing and escalation)
Definition: The pre-decided destination of a firing or of a refusal: a recipient with a grade, or an operation to execute.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): declared
In Karant: "a pre-decided route" (K:1304); Refusal: "the reason is the routing" (K:4074); Push avoids "escalate (implies someone above)" (K:825)
In SS Automation: absent
In Org Brain: the matching inside `ingest_event` (BUS:1359); recipients "chosen by role with `--role`" (BR:290)
Conflict: none
Resolution: Route is kept. Routing is looking the route up at firing, never a judgement. **Escalation is a route whose recipient is a person**, not a separate concept.
Identity and relations: a Signal rule HAS one Route; a Refusal reason HAS one or more.
Invariants: every rule and refusal reason has a route; a route to an operation carries recorded authority; a route to a person names the person or role, the evidence shown and the answers allowed.
Open question for the owner: none

#### REACTION  (family: signals)
Definition: What a firing starts: exactly one of a notification, an execution of an operation, or a run of a unit of work.
Kind (D1): happening      Stored or derived: recorded by what it started, which names the firing as its trigger
Maintained or achieved (D4), evidence or declaration (D5): does not apply
In Karant: "A watcher's output is attention, never an outbound message… the acting arm is gated" (K:3675-3678)
In SS Automation: `Event.triggers` (SS:285)
In Org Brain: `sweep()` returns work to the queue and publishes bus events (BUS:1137)
Conflict: none
Resolution: kept, as the happening that pairs with Route.
Identity and relations: a Reaction IS STARTED BY one firing; STARTS one Notification, Execution or Run.
Invariants: capture is separate from reaction: suspending a rule stops reactions, never events; a reaction changes state only through an operation, with its guard and authority.
Open question for the owner: none

#### NOTIFICATION  (family: signals; includes wake and doorbell)
Definition: One delivery of one event or message to one recipient, graded work (it wakes the recipient) or news (it waits for the recipient's next turn). A wake is a recipient's session starting or resuming because work waits.
Kind (D1): record; the wake is a happening      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): does not apply
In Karant: "RULES that fold them into notifications" (K:2667)
In SS Automation: absent
In Org Brain: `work_items` — "Per-agent work queue" (BUS:90); "task = something to do; update = something to know" (BUS:344); "An agent is woken for work, not for news" (BUS:1203)
Conflict: Org Brain's work item is a notification and a claim in one row; "inbox" and "notifications" are on an Avoid list (GL:255)
Resolution: Notification is kept. The bus work item is a notification; the claim on it belongs to the work family. The doorbell is a mechanism (D6); "work, not news" stays as an invariant.
Identity and relations: (event or message, recipient). A Reaction or a Message PRODUCES one Notification per recipient.
Invariants: at most one per (event, recipient); only work wakes; the grade comes from the route, never from the sender alone; a parked notification does not wake; a notification is neither a read receipt nor acceptance.
Open question for the owner: none

#### MESSAGE  (family: signals; the coordination message)
Definition: Something one actor says to a named recipient or role to coordinate work: a request, an acknowledgement, a report, a hand-off note. It establishes nothing as fact.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): neither; its basis is "told" (D2)
In Karant: absent; Event avoids "message" (K:3074)
In SS Automation: Message — "A Component with runtime context, used for agent-to-agent communication" (SS:1367-1369); a sender and no recipient
In Org Brain: "A message between agents. The recipient is an address, not a tag" (BUS:303); stored as a row of `events`
Conflict: Org Brain files messages in the event log
Resolution: **a separate kind of record, not an event** (section 5d). Sending one is an occurrence and emits an event, so rules can count and route messages; the content is never evidence of what it says.
Identity and relations: its id. A Message HAS one sender (an identity through a live session), one or more recipients, one act (D2), zero or one message it replies to; IS DELIVERED AS one Notification per recipient.
Invariants: a message changes no authoritative state and discharges nothing; "done" in a message is a claim; unlike an event, a message settles (answered, expired, withdrawn).
Open question for the owner: none

#### REQUEST  (family: signals; includes announcement and acknowledgement)
Definition: A message that asks chosen recipients to respond, with a rule for when it is satisfied (any, all, or a quorum) and a deadline.
Kind (D1): record; its state is a projection of the responses and the deadline      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved once
In Karant: Ask — "A question raised *by* a run that a person must answer before it continues" (K:4242-4243)
In SS Automation: absent
In Org Brain: "A request is an event sent to chosen agents with a rule for when it is satisfied and a deadline"; announcement: "copies of kind 'ack' that must be finished with a restatement" (BUS:969-977)
Conflict: none of substance
Resolution: Org Brain's definition, with "event" replaced by "message". An announcement is a request whose required response is an acknowledgement. An **acknowledgement** shows receipt and understanding, never agreement: "It never stands in for a person's approval" (BR:296).
Identity and relations: the message's id. A Request HAS one response per recipient; its expiry IS a Tripwire routed to the requester.
Invariants: a deadline is required; the satisfaction rule is fixed when sent; the requester receives exactly one report.
Open question for the owner: is Karant's Ask a Request routed to a person, or the work family's obligation of kind "answer"? My lean: the first is the message, the second the duty it creates.

#### OPERATION  (family: signals; includes command and guard)
Definition: A declared state-changing verb on one type of object: what must hold before, what changes, what event it emits and what observation proves it happened, apart from who or what carries it out. Its guard is the condition on current state that must hold: whether the act can happen, not whether the actor may.
Kind (D1): record (a declaration)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): declared
In Karant: Substrate algebra — "The set of operations a substrate permits — and, as importantly, refuses" (K:585-586); decision points "kept in step by guards" (K:1291); Radio call avoids "command (a call asks; it does not instruct)" (K:867)
In SS Automation: Action — "A domain-specific atomic action or verb (instantaneous)", with `preconditions` "that must hold before action" (SS:138-160); never instantiated (per R2)
In Org Brain: Command — "One named change to Org Brain's data that a **platform agent**… may ask for… It goes intent, authorise (`mayDecide`…), rules, effect, record"; Avoid "operation" (GL:83-85). `COMMANDS` (`lib/commands/index.mjs:53`); `prices add` declares twelve fields (`lib/commands/prices.mjs:31-75`). "Guarded write" (GL:88) names a write the database login restricts
Conflict: different words, overlapping meanings; Org Brain forbids the other word; "guard" has two uses
Resolution: **Operation is the meaning** (D6). **Command is narrowed** to an actor's request, through a channel, to execute one operation or one read. A reaction is the other way an operation gets executed; both pass the same guard, authorisation and record. SS's Action becomes Operation. Guard, the login restriction ("can") and authorisation ("may") are three checks (D3).
Identity and relations: (object type, verb). An Operation EMITS one or more Event kinds; PERFORMS one or more Transitions; HAS many Executions. Its fields are in section 5e.
Invariants: state changes only through an operation; every field is declared and a test fails on drift (R2); the guard is checked against stored state in the transaction that makes the change.
Open question for the owner: lift "operation" from the Avoid list of Org Brain's Command entry?

#### REFUSAL  (family: signals)
Definition: The recorded "no" to an attempted execution, with a reason from a closed list and the ways out.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): evidence (guard, authoriser) or declaration (a decider)
In Karant: Refusal — "A no at a gate. Always carries its reason, because the reason is the routing" (K:4073-4074)
In SS Automation: absent
In Org Brain: "A refusal is recorded too, whenever the person is known"; `{ ok: false, command, error: { code, message } }` (`lib/commands/index.mjs:20-23`)
Conflict: Karant's is a person's no at an acceptance gate; Org Brain's is the platform's no to a command
Resolution: one word, one structure: a reason that routes. Who refused is a field: guard, authoriser or decider. The decider's case is the acceptance family's to define.
Identity and relations: a Refusal IS OF one attempted Execution; HAS one reason; each reason HAS one or more Routes.
Invariants: reason from the operation's declared list; at least one way out; recorded, not only returned; a refusal changes no state.
Open question for the owner: none

#### EXECUTION  (family: signals; relation to run and step)
Definition: One carrying-out of one operation at one time, started by one command or one reaction, ending done, refused or failed.
Kind (D1): happening      Stored or derived: recorded by the event it emits and its acted-for record
Maintained or achieved (D4), evidence or declaration (D5): its effect is established by the proving observation
In Karant: Run — "One traversal of one workflow for one project" (K:4238-4239)
In SS Automation: `/run` "executes /step in a loop with gradient-based termination" (SS:1959)
In Org Brain: Run — "One attempt at a piece of work by the platform, from its start until it stops"; Avoid "job, execution, attempt" (GL:177-179); `workflow_steps` — "One row per checkpoint reached, recorded once" (BUS:374)
Conflict: "run" has four meanings; Org Brain forbids "execution" as a synonym for run, which frees the word
Resolution: **an Execution is of an operation; a Run is of a unit of work** (work family). A Run CONTAINS zero or more Executions; a Step is a checkpoint in a run and may cover several; an execution started by a reaction outside any run belongs to none. SS's `/run` is a bounded loop.
Identity and relations: id and idempotency key. An Execution IS OF one Operation; IS STARTED BY one Command or one Reaction; IS PART OF zero or one Run; PRODUCES zero or one Transition.
Invariants: exactly one starter; its effect is pending until proved (`effectState`: pending, confirmed, failed, VOC:42).
Open question for the owner: none

#### TRANSITION  (family: signals)
Definition: One move of one object from one state to another, performed by one execution.
Kind (D1): happening      Stored or derived: recorded as one event
Maintained or achieved (D4), evidence or declaration (D5): by construction
In Karant: Transition — "The unit of graph change — one move of an issue's state. A label added or removed is how a transition is PERFORMED and PROJECTED… the label is a projection" (K:1277-1280)
In SS Automation: `valid_transitions` (SS:247); no transition object
In Org Brain: `obligation_events`; bus work items are updated in place
Conflict: none
Resolution: Karant's definition.
Identity and relations: the event that records it. A Transition IS OF one object; IS PERFORMED BY one Execution.
Invariants: no transition without an event; its from and to are a pair some operation declares.
Open question for the owner: none

#### STATE  (family: signals; includes state machine)
Definition: Where one object stands now: the result of folding its transition events, one value of a closed set. A state machine is the states of one object type and the transitions allowed between them, each named by its operation.
Kind (D1): projection      Stored or derived: derived; a state may be cached beside its events
Maintained or achieved (D4), evidence or declaration (D5): by evidence, from records
In Karant: Explicit state — "State is always stored, never implied by absence" (K:150-151); "There is no DECLARED state machine — the legal transitions live in prose, so no transition can be illegal against them" (K:1288-1289)
In SS Automation: State — "A discrete configuration of an entity or system at a point in time" (SS:231); it names no bearer and was never instantiated (per R1)
In Org Brain: "obligations.state, the projection of obligation_events.state" (VOC:49); elsewhere CHECK lists with no table of transitions
Conflict: "always stored" against "a projection". Only apparent: Karant's entry forbids meaning carried by absence, not derivation.
Resolution: a projection whose value is always explicit. Waiting, blocked, ready and stalled are projections over state and time, never states. The state machine is generated from the operations' from and to, so no second declaration can drift.
Identity and relations: a State IS OF one object; one State machine per object type.
Invariants: closed set including `unknown`; a cached state changes only in the transaction that writes its event; an undeclared transition is impossible, not merely wrong.
Open question for the owner: none

#### CADENCE  (family: signals; includes schedule and tick)
Definition: What starts a look, a rule evaluation or a run: a person now, an event, or the clock. A schedule is a declared clock cadence; a tick is one firing of it.
Kind (D1): cadence and schedule are records; a tick is a happening      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): declared
In Karant: Cadence — "a person, now (on demand); something happening in the system (on event); or the clock (on schedule)"; "a cadence's SILENCE is a stop by construction" (K:3114-3121); tick: "a clock-activated cadence" (K:419)
In SS Automation: absent
In Org Brain: `heartbeat_seconds` (BUS:447); the sweep "runs inside every heartbeat and can be called on a schedule" (BUS:441)
Conflict: none
Resolution: Karant's three values. A tick is an occurrence like any other, which is what lets a rule detect silence.
Identity and relations: a Watch or a Standing loop HAS one Cadence; a Schedule PRODUCES many Ticks.
Invariants: the last tick's time is recorded and a stale one reads `unknown`; a tick starts nothing unless a watch, rule or loop is bound to it.
Open question for the owner: none

#### STANDING LOOP  (family: signals; Karant's reconciliation loop; includes sweep and reconciler)
Definition: A loop that defends one named invariant without end. On each pass, called a sweep, it compares actual state with the invariant and acts only to close the difference.
Kind (D1): record (the loop and its invariant); each sweep is a happening      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained
In Karant: Reconciliation loop — "The genus of every standing loop: observe actual state against desired state for ONE NAMED INVARIANT, and converge — level-triggered" (K:1865-1868); "An invariant without a motor is a wish; a loop without an invariant is motion without a goal" (KI:7-8)
In SS Automation: `fix: /reconcile`, a specification's repair verb (`.claude/domain_packs/registry.yaml:103`)
In Org Brain: `sweep()` (BUS:1137); `sweep_state` — "A stale last_at means nothing is monitoring" (BUS:479)
Conflict: none
Resolution: the one word is **standing**, Karant's own adjective; "reconciliation loop" stays as its formal name. A sweep is one pass. "Reconciler" names a mechanism, not a concept.
Identity and relations: the invariant's name. A Standing loop DEFENDS one invariant (its Target); RUNS ON one Schedule; ACTS only through Operations.
Invariants: one loop per invariant; it reads state, not events it may have missed; it does not run inside what it sweeps; each sweep records when it ran and what it changed; it has no end, only retirement by its owner.
Open question for the owner: none

#### BOUNDED LOOP  (family: signals)
Definition: A loop that pursues one target in a limited number of attempts and then ends in exactly one of four ways: target met, no progress, budget spent, authority needed.
Kind (D1): happening, recorded as a run      Stored or derived: recorded
Maintained or achieved (D4), evidence or declaration (D5): achieved; "met" is by evidence
In Karant: filed under reconciliation: "FIX ('the artifact passes its checks' — the rework loop)" (K:1871-1872); PALAD's "VERIFIED → CANDIDATE | retry" until "the retry budget is spent" (`.claude/skills/palad/SKILL.md:84-86`)
In SS Automation: `invariant_satisfied` — "The goal has been achieved" (SS:1930-1931); `max_iterations_safety`, default 20 (SS:1940)
In Org Brain: Stop reason — "Why a **run** or a loop stopped, one word of a closed set" (GL:193)
Conflict: Karant types the rework loop as a standing loop; SS calls a goal an "invariant"
Resolution: the one word is **bounded** (REPORT D4). Karant's FIX and SS's `/run` are bounded loops. SS's retrying, initial-sensitive and branching are moves inside one.
Identity and relations: (run, target). A Bounded loop PURSUES one Target; HAS one bound, enforced by a Tripwire; ENDS WITH one Stop reason.
Invariants: a bound is required; it ends in exactly one of the four ways; its progress judge is named at the start and is not the performer where no measure exists.
Open question for the owner: none

#### TARGET  (family: signals)
Definition: What a loop steers toward and how that is measured: for a standing loop an invariant that must stay true; for a bounded loop an acceptance criterion that must become true, with its check and its bound.
Kind (D1): record      Stored or derived: stored, versioned
Maintained or achieved (D4), evidence or declaration (D5): declared by whoever set it
In Karant: "desired state"; "the one loop licensed to rewrite the others' setpoints" (K:1876-1877)
In SS Automation: the Thinking Tuple's "Invariant", checked by `invariant_satisfied` (SS:1930)
In Org Brain: Goal — "Something the owner wants to be true… defined by the evidence that would show it is done" (GL:259)
Conflict: "invariant" means both "must stay true" and "must become true"
Resolution: Target is the common word. A **Goal** (work family) is the owner's wanted condition. A bounded loop's target is one acceptance criterion of one unit of work that serves a goal: a reference, never a copy, and the loop does not hold the goal. Once a goal is achieved, keeping it true is a new invariant for a standing loop.
Identity and relations: a Loop HAS one Target; a bounded loop's Target REFERS TO one acceptance criterion (work family).
Invariants (R5): target, measure and bound are set by someone other than the performer; a change needs whoever set it and whoever was promised it, and is a new version; no loop writes its own target.
Open question for the owner: for a standing loop's invariant, who is the party "promised"?

#### UNKNOWN and PENDING  (family: signals; two values)
Definition: Unknown: the value a field takes when the platform was not told or does not recognise it. Pending: the value it takes when an answer is owed by a named party and has not arrived.
Kind (D1): stored values      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): does not apply
In Karant: "A running loop with no declared cog-set prints UNKNOWN" (K:2007-2008)
In SS Automation: `pending` appears only as a status meaning not started (per R1; not opened)
In Org Brain: Unknown — "shown as 'Unknown', never replaced by a guess such as approved, running, ok or 0" (GL:232); but `work_items.status` `'pending'` means queued (BUS:79)
Elsewhere: TP — "pending is never S0" (`notebooks/build_tickets.py:115`); "unknown is never S0" (line 95)
Conflict: "pending" means queued in Org Brain's bus and "awaiting an answer" in Triagepipeline and in `effectState`
Resolution: Pending means awaiting a named answer. An unclaimed notification is "queued".
Identity and relations: none.
Invariants: every closed set has `unknown`; neither value is shown or computed as the favourable one, and in any ordering each ranks at least next to lowest; a pending value names who owes the answer and is re-evaluated on every look; "none found" is a third value, allowed only with a stated reach.
Open question for the owner: none

#### IDEMPOTENCY  (family: signals; includes deduplication and debounce)
Definition: The property that doing the same thing again with the same key changes nothing further. Deduplication is its use on events and notifications. Debounce is different: several events inside a window yield one firing.
Kind (D1): properties, not records      Stored or derived: enforced by keys
Maintained or achieved (D4), evidence or declaration (D5): maintained
In Karant: absent
In SS Automation: absent
In Org Brain: "Delivery is **at-least-once**" (BR:22); `delivery_id … UNIQUE` (BUS:54); `work_items_once` (BUS:88); "one work item per agent, however it was chosen" (BUS:878)
Elsewhere: TP — "an unchanged report is **left alone**, so running this twice changes nothing" (`notebooks/load_reports.py:8`)
Conflict: none
Resolution: none is a concept with instances. Deduplication is the uniqueness of the event key and of the notification; debounce is the window of a signal rule.
Identity and relations: none.
Invariants: every event has a unique key from its source; one notification per (event, recipient); every execution carries a key, and a repeated key returns the first outcome; processing again from an older baseline is safe, which is what permits the baseline to be written last.
Open question for the owner: none

## 2. Collision list

- **Event**: happening (SS), record (Karant), bus message (Org Brain). Ruling: the record.
- **Signal**: the tier, a person's prompt, a row kind (Karant). Ruling: no single link bears the name.
- **Rule**: acceptance rule and standing rule (Karant); `requests.rule` and a step's all-or-any rule (Org Brain). Ruling: always qualified; mine is "signal rule".
- **Trigger**: Karant, "The event that set a segment in motion" (K:3138); Windmill, a listener. Ruling: Karant's; never a watch or a tripwire.
- **Watch**: Karant's object; Org Brain's `agentctl watch`. Ruling: Karant's.
- **Command, operation**: each forbidden by one glossary. Ruling: both kept, narrowed.
- **Run, step**: four and three meanings. Ruling: both to the work family; "execution" is mine.
- **Pending**: queued, or awaiting an answer. Ruling: awaiting an answer.
- **Identity**: an actor's, sameness criteria, similarity. Ruling: the bare word to the roles family.
- **Invariant**: must stay true, must become true. Ruling: only the first; the second is a target.
- **Occurrence**: Org Brain's control-record field. Ruling: Karant's meaning.
- **Kind**: six uses in Org Brain. Ruling: always qualified ("event kind").
- **Refusal**: a decider's no, or the platform's. Ruling: one word; who refused is a field.
- **Subscription**: Karant, "no subscriptions exist in `src/`" (K:3081-3082). Ruling: a configuration of signal rule.
- **Profile**: `bus_settings.profile` is a set of liveness thresholds (BUS:446). Ruling: rename; the roles family contests the word.
- **Escalate, inbox, notifications**: on Avoid lists (K:825; GL:255). Ruling: "route to a person"; "Waiting on you".

## 3. Relations inside your family

- Watch IS ON Source (many to one). Watch HAS Baseline, Phase coupling, Cadence (one each). Watch PRODUCES Observation (one to many).
- Observation HAS Validation result (one to one); BECOMES Event (zero or one).
- Event HAS Event kind (many to one); NAMES Source (many to one); IS STARTED BY Event or Command (zero or one).
- Identity ruling IS ABOUT two records; decided by a rule or a person.
- Operation EMITS Event kind (one to many; every emitted kind has at least one operation); PERFORMS Transition (one to many); HAS Guard (zero to many) and Refusal reason (one to many). Refusal reason HAS Route (one to many).
- Execution IS OF Operation (many to one); IS STARTED BY exactly one Command or Reaction; PRODUCES Transition (zero or one) and Event (one or more). Refusal IS OF Execution.
- Transition IS OF one object, FROM one State TO one State. State machine IS DERIVED FROM the Operations on one object type.
- Signal rule MATCHES Event kind (many to many); HAS Route (one). Tripwire IS A Signal rule; IS ARMED BY one actor under one decision; BOUNDS Loop (zero or one).
- A firing (an Event) STARTS Reaction (one to one). Reaction STARTS one Notification, Execution or Run.
- Message HAS sender (one), recipients (one or more), reply-to (zero or one). Request IS A Message; HAS one response per recipient. Message or Reaction PRODUCES Notification (one per recipient).
- Loop HAS Target (one). Standing loop RUNS ON Schedule (one). Bounded loop HAS a bounding Tripwire (one). Schedule PRODUCES Tick (one to many).
- Into the **work family**: Execution IS PART OF Run (zero or one); Bounded loop IS RECORDED AS Run; Target REFERS TO Acceptance criterion, which SERVES Goal; Notification IS TAKEN BY Claim (zero or one); Request CREATES Obligation (zero or more).
- Into the **roles family**: the sender of a Message, the armer of a Tripwire and the actor of a Command are each an Identity acting through a Session; a route to an operation carries a Licence.
- Into the **knowledge family**: Observation IS MADE BY Instrument; Evidence CITES Observation; every Execution HAS an Acted-for record.

## 4. What your family cannot yet express

- **Time.** Three times are needed and the bus has two (`occurred_at`, `received_at`, BUS:65-66). Add observed-at, and have each rule say which time its window counts.
- **Absence.** "No event" means nothing unless the watch was live. Smallest addition: a rule over silence names the watch or schedule whose last look it relies on.
- **Conflict.** Two watches can disagree and two tripwires can route in opposite directions. Smallest addition: a precedence on routes, default "stop beats start", and the rule that a person's ruling outranks a rule's.
- **Causation.** Only the single started-by link; nothing richer is proposed.
- **Composition.** A reaction starts one thing; a sequence of operations is a unit of work (work family). Nothing here nests state machines.
- **Individuals.** A tripwire may fire long after its armer's authority has ended. Smallest addition: a tripwire is superseded when the licence it was armed under ends.
- **Plural authority.** R5 names two parties for a change of target; with several setters there is no rule. Smallest addition: one setter of record per target.
- **Volume.** A kind declares a budget, but nothing happens when it is exceeded. Smallest addition: a standing tripwire per kind.
- **Reversal.** An operation does not say whether it can be undone. Smallest addition: one field naming the reversing operation, or "none".

## 5. Disagreements

### Answers to the six assigned questions

**(a) The chain.**

| Link | D1 | What is dropped here |
|---|---|---|
| Occurrence | happening | Most are never watched: a silent drop, made by choosing sources |
| Observation | record | A look with no difference writes nothing |
| Validation | happening; result recorded | Nothing: a failure is held and recorded |
| Identity resolution, certain | happening; yields the event key | Duplicates collapse |
| Qualification | happening | **The deliberate drop**: kinds declared "not recorded" |
| Event | record | Internal kinds stop at the boundary |
| Identity resolution, uncertain | ruling recorded | Nothing; rules read it when counting |
| Signal rule or tripwire | standing record | An event meeting no condition starts nothing |
| Reaction | happening | News does not wake |
| Operation | declaration; its Execution is the happening | A refusal is recorded, not dropped |
| Transition | happening | |
| Record | the emitted Event and the acted-for record | State is their projection |

"Signal" is not a link; I recommend the owner retire it there. The chain closes on itself: an emitted event needs no watch, because it is born recorded.

**(b)** Event is the record; the happening is an Occurrence; the bus message is a Notification (made by the platform) or a Message (written by an actor).

**(c)** A Watch: identified by source, what is looked for and instrument; remembers its baseline, when that moved, and its last look. A Signal rule: identified by name and version; remembers its condition, route and the keys of its firings. A Tripwire adds the decision it guards, who armed it on what authority, and whether it is armed, fired or superseded. Authority and the baseline invariant are in those entries.

**(d)** A separate kind of record. The owner's four categories differ in who may write, what makes a row valid and how it changes (W5's table, which I accept). An event is written by an instrument or an operation, is valid by its key and kind, and never changes. A coordination message is written by any actor to an address, is valid by a live sender and recipient, and settles. One table with a type field lets a "done" message be read as a fact. Sending a message still emits an event, so the signal layer sees it.

**(e)** Object type; verb; from; to; requires (guard); permission; refusals (each a reason with its ways out); effect; emits; proof (an observation by an instrument other than the performer); idempotency key. Org Brain's commands declare five of these (object and verb in `name` and `subject`, requires as `check`, `permission`, `effect`) and lack from, to, a declared refusal list, emits, proof and the key. An event kind of origin "emitted" exists only because an operation declares it, so that half of the vocabulary is generated from the operations.

**(f)** Standing (maintains) and bounded (achieves); see Target for its relation to a Goal.

### Disagreements with the notes and the report

1. **REPORT section 10, "Signals"**: an occurrence "becomes an event only if its kind is in a budgeted vocabulary". Two corrections. Validation comes first, or a bad read becomes the baseline. And an unrecognised kind must not be dropped: every closed set has `unknown` (VOC:3-6).
2. **W4** puts a `wakes` flag on the event kind. The bus shows the grade depends on the recipient: "The report on a request is a task, because its sender asked for it" (BUS:1207-1208). The kind gives a default; the route decides.
3. **W4** adds `event_kinds`, `watches` and `rules` beside `subscriptions`. Karant concluded these are "one evaluator with four configurations" (K:1198-1199), so subscriptions should become rules.
4. **W9 and synthesis point 4** say the bus work item "becomes the claim". By W9's own finding 3 it is a delivery copy. I hold it is a Notification that today also carries a claim; the two should separate.
5. **REPORT section 9, "How a loop ends"**: the four endings hold for bounded loops only. A standing loop has no ending; a stopped sweep is a failure (W9 finding 7).
6. **Karant** files the rework loop (FIX) under Reconciliation loop. By D4 it is bounded. REPORT rates the equivalence "stretched"; I rule it wrong for FIX and right for HEAL and CALIBRATE.
7. **My assignment's chain** places identity resolution wholly before qualification. Triagepipeline does it twice: exact identity before tickets, similarity after. The evidence does not force one order; my lean is the two tiers.
8. **Operation or Command** as the head word is not settled by evidence. Option A: "Command" for everything. Option B, my lean: Operation for the meaning, Command for the request, because a sweep or a tripwire executes operations nobody commanded.

## 6. Not read

- Karant: `CONTEXT.md` outside the entries cited (about 3,700 of 4,298 lines); `storage.md` except line 125; the PALAD skill except lines 84-86; `docs/loops/dispatcher.md`; scripts and `src/`.
- SS Automation: the feedback-loop taxonomy, the DSLP architecture document, pattern and backend files, command metadata, `run.md` and `step.md` (known only through R2 and R4, and not quoted); the kernel schema outside lines 134-300, 505-520, 1367-1400 and 1921-1962; agent-kernel-mcp.
- Org Brain: `lib/phase-watch.mjs` after line 60; most bus function bodies, including most of `sweep()`; `scripts/agentctl.mjs`; `lib/commands/` except `index.mjs` 1-140 and `prices.mjs` 1-80; `lib/platform-schema.mjs`; `lib/obligations.mjs` after line 36; `knowledge/`; `experiments/`.
- Triagepipeline and Windmill: only the lines quoted; the rest through W4. Infinitary: not opened.
- Reader notes: W4 in full; R1, R2, R4, R6, R7, W2, W5, W9 and C2 by section; the others not at all. REPORT.md lines 115-414 and 500-510 only.
