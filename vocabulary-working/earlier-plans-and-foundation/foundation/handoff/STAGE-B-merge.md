# Stage B merge: one vocabulary (Zoe's merge of the four builders)

Written by Zoe after reading the definitions, resolutions, relations, gaps and disagreements of all four builder files (`notes/B1-work.md`, `B2-actors.md`, `B3-signals.md`, `B4-knowledge.md`). The builder files hold the verbatim source quotes and line references; this file holds the rulings that cross families, the core set, and the questions for the owner. 107 entries were proposed; the core that becomes schema is about 45 records and 15 projections.

## 1. The backbone in ten sentences

1. An **occurrence** is something that happened; an **observation** is an instrument's reading of it; an **event** is the record that an occurrence of a known kind happened. Nothing else is called an event.
2. A **statement** is a record that a named actor said something (act, basis, mode); the basis is written by the platform, never by the author. A **note** is a statement posted on a subject. A **claim** is a statement, never the taking of work.
3. **Evidence** is a reopenable record produced by an **instrument** and linked, with a stance, to a statement or a criterion. A **verdict** is an instrument's recorded judgment of one subject against one criterion; it can be wrong and carries no authority.
4. A **decision** is a recorded choice by an actor holding the power. Things become established by two routes that never merge: the evidence route (posted → supported → verified) and the declaration route (adopted, from any rung).
5. The **unit of work** is the one node of the work graph: one request and one acceptance criterion in, one decision out. Its stored lifecycle is **open, met, dropped**. Everything else about it (ready, taken, blocked, overdue, awaiting acceptance) is derived.
6. A **take** is an identity's recorded commitment to perform one unit under one criterion revision, held by a lease. A **run** is one continuous attempt under a take by one body. A **hand-back** ends a take and never closes the unit; only an **acceptance** by someone who holds no take on it makes the unit met.
7. A **goal** is a dated condition defined by **key results**, each naming its check, its producer and its judge. Work attaches to a key result by one stored link. **Banked** is derived (every committed key result verified); **achievement** is the holder's recorded declaration. An **invariant** is the maintained counterpart: never met, only holding or breached at each reading.
8. An **identity** is who an actor is across bodies: an id, a kind, a name and its bindings, and nothing else. **Role** means position only. An identity fills a role through an **assignment**; it runs in a **body**; for one unit it is equipped with a **loadout**, which may only narrow what it may do.
9. **Authority** is what an identity may do, held as **authority records** (membership, role assignment, step naming, **licence**) whose chain ends at a founding **charter**; the **authorizer** computes it at each use and every attempt writes an **acted-for record**. **Permission** is what a credential can do; every "may" must be backed by a "can" at least as narrow.
10. An **operation** is a declared state-changing verb (object, from, to, guard, permission, refusals, emits, proof); a **command** is an actor's request to execute one; a **signal rule** (of which a subscription and a **tripwire** are configurations) pairs a condition over events with a pre-decided **route** and starts a **reaction**.

## 2. Rulings where two builders met

| # | Meeting point | Ruling | Reason |
|---|---|---|---|
| X1 | B1 "take" against B3's "Notification is taken by Claim" | **Take.** "Claim" is a statement only (B4 agrees). | Three meanings of "claim" were the worst collision in Org Brain's glossary. |
| X2 | What the bus `work_items` row is: a take (B1) or a notification that also carries a claim (B3) | Both: today's row fuses two concepts. It splits into a **notification** (one delivery to one recipient) and a **take** (the commitment). | W9 found the row is "a per-recipient delivery copy"; that is the defect behind duplicate deliveries. |
| X3 | The genus of work: obligation generalised (W9) or unit of work (B1) | **Unit of work** is the genus; an **obligation** is the kind whose requester may not perform it. One table carries both closing rules. | The obligation's constraint (claimant is not performer) is the wrong one for general work, where rule R1 needs performer is not accepter. I read B1's argument and agree. |
| X4 | Words for the parts: performer/accepter (B1, REPORT R1) against doer/judge/decider (B2) | **Requester, doer, judge, decider, consulted** (the owner's words). "Accept" stays as the decider's act. | One set; B2 shows "reviewer" is on both projects' Avoid lists. |
| X5 | Is a **part** stored? | No table. A part is read off the records: requester on the unit, doer on the take, judge on the verdict, decider named on the criterion revision. Invariants compare those columns. | Fewer records; the constraint "doer is not decider, by identity" needs only the columns. |
| X6 | **Assignment** (B2: identity fills a role or takes a part) against **Take** (B1) | Assignment is standing (identity fills a role for a span). Take is occurring (identity commits to one unit). A take is not also an assignment row. | Karant's "standing and occurring" test: different lifetime, writer and read shape. |
| X7 | "Session" (B1, B3) against "Body" (B2) | **Body** is the concept (process, machine, mounted credentials); "session" stays the everyday name of a platform agent's body. A run is by one body. | An audit needs the machine and the credentials, which "session" does not name. |
| X8 | **Observation** defined twice (B3, B4) | One concept, owned by knowledge: a statement written by an instrument. The signal chain uses it as its first record. | Same definition in both; one row type. |
| X9 | **Capability** retired for "Admission" (B2) | **Keep "capability"** as the derived fact (what an identity is shown able to do: admitted for a part or kind of work at its current fingerprint). **Admission** is the record that establishes it. | "Capability" is the owner's own most-used word in the brief; B1 also flags that "admission" in Karant means a change's machine checks. Open question O3. |
| X10 | Three "no value" words: unknown and pending (B3), unknown and absent (B4) | Three values every closed set may carry: **unknown** (not told or not recognised), **pending** (an answer is owed by a named party), **absent** (a look with a declared reach finished and found nothing). | Each prevents a different false conclusion. |
| X11 | "Checked" is both an evidence grade (checked, stated, unread) and an enforcement grade (prose, habitual, checked, enforced) | Keep both sets; always write "evidence grade" or "enforcement grade". | Both come from the owner's sources; renaming either loses a recovered word. Flag for a critic. |
| X12 | **Hand-off** (B1: sideways transfer of a take) against **handoff record** (B4: Grokbot's six fields) and the bus "handoff" (session succession) | Hand-off is the act; its record carries Grokbot's six fields (input, output, responsible, completion, failure, retry). Between bodies of one identity it is a **session handover** and the take continues. | One act, one record shape, two cases. |
| X13 | **Oracle** | Keeps Karant's meaning: the instrument or person designated to pronounce on one criterion. The thing that builds context is **context selection** under a versioned **context rule**, leaving a **context receipt**. | The word was taken; the owner's own verbs ("select", "construct context") supply the name. Open question O2. |
| X14 | Notes "as bus events" (W5) | Refused, for a corrected reason. The 30-day purge was STOPPED by decision CD-055 (the function `purge_old_events` remains in `docs/agent-bus/schema.sql:324` unused, and the comments at lines 69 and 246 are stale). The real gap: bus events have no append-only trigger and any bus login can write any row, so a note or evidence stored there can be altered. They need a store with an append-only rule. | Corrected by the schema designer; I re-checked CD-055 and the schema. My first check read only the stale comment. |
| X15 | Glossary entry as a compiled entry (W8) against not (B4) | Not. A definition holds by declaration (adopted); a compiled entry reports and is accepted on evidence. Both have revisions. | Distinction D5. |
| X16 | Tripwire, subscription, rule: three tables (W4) or one (B3) | One **signal rule** with configurations, one evaluator. | Karant's own conclusion: "one evaluator with four configurations". |
| X17 | Goal and invariant: one record with a flag (W9) or two (B1, B3) | Two records. A met goal may leave an invariant behind. | An invariant can never have an achievement; lifetime and read shape differ (D4). |
| X18 | Priority | No stored priority. The **queue** is each actor's projection of the frontier; the only stored personal input is a **push** (a sponsor's recorded elevation, with a reason). | Karant refused a stored priority with a recorded reason; W9's "one column" is rejected. Open question O6. |

## 3. The core set (what the schema stage designs)

**Records (stored).**
- Work: unit of work (with kind; obligation is a kind), acceptance criterion revision, edge (blocks, sub-unit of, discovered from, replaces), take, run, checkpoint, hand-back (may carry a completion claim), acceptance and refusal, hand-off, goal, key result, achievement, invariant and its readings, gap, disposition (the outcome of intake), estimate, push.
- Actors: identity, binding (a key is a binding), body, organisation, membership, role, assignment, charter, authority record (kinds: membership, role assignment, step naming, licence), acted-for record, admission, loadout fingerprint, spend cap, authority pattern per kind of decision.
- Signals: source, watch (with baseline), observation, event kind, event, signal rule (subscription and tripwire are configurations), route, notification, message (a request is a message with a response rule), execution, refusal. Operations are declared in code and their declarations generate the emitted event kinds and the state machines.
- Knowledge: statement (note, assumption, hypothesis are kinds; observation is the instrument-written kind), evidence and evidence link (with stance), instrument and instrument version (with calibration runs), verdict, finding, decision (with versions and supersession), principle, standard, rule, compiled entry with revisions and per-sentence sources, concept with terms and glossary-entry revisions, context rule, context receipt.

**Projections (computed, never stored as truth).** Frontier; ready and the other derived states of a unit; queue; move; banked; slack, remaining work and progress; state of any object; track record; capability; effective authority; a statement's rung and standing; stale, contradicted, orphan, unsupported; enforcement grade.

**Retired or narrowed words.** Task (not a term), done (not a state), claim (statements only), fact and confidence (not stored), signal (not a link in the chain), reviewer, profile as "loadout", owner as a general word (say sovereign, holder, requester, sponsor, accountable person), tenant (only "provider tenant"), reporting line (ruled out), related (edge type not adopted), blackboard (the concept is "notes on a subject").

## 4. What the vocabulary still cannot express (carried to the plan as known limits)

Conflict between two declarations or two pushes (only "narrowing beats widening" and "raise a decision on both holders" are proposed); composition (how a unit is first carved); causation (only "discovered from" and "started by"); shared resources between chains with no edge; partial achievement; plural authority beyond "the sovereign is data, a set with a decision rule"; whether a record given in context was actually read.

## 5. Questions for the owner (ranked by how much the plan changes)

| # | Question | My recommendation |
|---|---|---|
| O1 | Is the **unit of work** the one node, with obligation as a kind of it, and "take" the word for taking it? | Yes. It renames "work item of kind task" and ends "claim" for taking work. |
| O2 | **Oracle** keeps Karant's meaning (the designated judge of a criterion); the context builder is called **context selection**. | Yes. |
| O3 | **Capability** stays as the derived fact; **admission** is the record that proves it. | Yes (B2 preferred retiring "capability"). |
| O4 | **Licence** as the one noun for delegated authority; "grant" only as the verb. | Yes. |
| O5 | Should platform agents be recorded **members** of the internal organisation, each with a **charter** naming an accountable person, and act under licences for routine commands? Today every platform agent's command is recorded as the owner's "own right" and its key carries the owner's full reach. | Yes: this is rule R3 made real, and it is the largest change in the actors family. |
| O6 | Is no stored priority acceptable: goal dates, pushes and the computed queue only? | Yes, with a push as the one personal input. |
| O7 | May a doer add a **blocks** edge on its own, or does every edge need a person's confirm (Karant's rule)? | A doer may propose; the requester or sponsor confirms. |
| O8 | May a platform agent hold a standing licence to **admit small work** from gaps? | Yes, below a stated size, with the dispositions sampled by you. |
| O9 | Do **phase agents** need lasting identities, or is a fingerprint under the platform's own identity enough? | A fingerprint is enough. |
| O10 | The four **enforcement grade** words: prose, habitual, checked, enforced, with the last two earned only by a recorded failing run. | Yes. |
| O11 | May a **standard** be adopted from a lesson that is not yet verified? | Yes, shown as "adopted on a posted basis". |
| O12 | Who may approve a **term** in the vocabulary? | You, until a second person exists; a platform agent may propose. |
| O13 | (Withdrawn as asked: CD-055 already keeps every bus event.) Remaining question: may the unused `purge_old_events` function and the stale "30 days" comments be removed, and bus events made append-only by trigger? | Yes. |
| O14 | May a platform agent **arm a tripwire** whose route executes an operation? | Only under a licence for that operation, and never one that bounds its own work. |
