# C1 — Critique of REPORT.md as ontology and as formal semantics

Reviewer did not write the report. Read: REPORT.md in full; CONTEXT.md entries for Oracle (1699), Reconciliation loop (1865), Substrate algebra (585), Standing and occurring (3512), Amanuensis (485), "absent and zero" (297, 652); ADR-011; R9 by search; R8 by search. Not read: R1–R7 bodies, PALAD skill file. Quotations from CONTEXT.md in the report are accurate where checked; what the report *omits* from those entries is the problem (F5, F6, F8).

Verdict in one line: a good map of the sources and a weak foundation. Four of the seven rest on a category mistake or an unstated root, and the count of seven is rhetorical.

---

## Findings

### F1. The six "forces" are three categories, and the report's own headline case is not a difference of force — SERIOUS (fatal if built as written)

Passage: §5 foundation 3, the table Observed / Claimed / Requested / Committed / Declared / Supposed.

- **Requested, Committed, Declared** are illocutionary acts (directive, commissive, declaration).
- **Claimed** is an illocutionary act (assertive).
- **Observed** is not an act type. It is an evidential relation between a content and an instrument run. By the report's own criterion (direction of fit) "observed" and "claimed" have the same fit and the same point. They differ in *warrant*, not force.
- **Supposed** is a propositional attitude internal to reasoning. The report defines a force as "what it publicly changes in the record", then gives Supposed the effect "Nothing outside reasoning". By its own definition that row is not a force.

Why it matters: the report explains the 16 false "done" incidents as "a claim treated as an observation". If "observed" is a force, it is a label the speaker selects, and a model will select it. That is the original failure with a new field name. The system does break under the conflation.

Also missing from the table: the **verdict** (Searle's "assertive declaration": a finding that is truth-apt *and* has institutional effect, like an umpire's call). Org Brain's own rule "a judgment is not a decision" needs exactly this row. And §7 quietly uses a *different* six (Operate replaces Supposed); "five acts under four forces" only counts if Operate is a force, which §5 does not list.

Repair: three orthogonal axes, not one list.
1. Act type, performed by an actor: assert, request, commit, decline, declare, retract, pronounce (verdict).
2. Evidential basis of a content: witnessed by instrument X on run R with declared reach; written by the instrument's binding, never selectable by the actor. Actors may only *cite* it.
3. Reasoning mode (supposed, hypothesised): outside the record of acts altogether.

### F2. "Established" is circular and collapses truth into acceptance — SERIOUS

Passage: "So 'established' can only mean: accepted, by an oracle or a person entitled to accept. Truth and authority meet at the root."

- **Regress.** Entitled ← charter ← declaration ← power ← must itself be established. Foundation 7 says only "Authority starts with people". It never names the founding act: one record whose validity is *not* computed by the authorizer (Hart's rule of recognition; Searle's status-function declaration). With a second organisation (§12) there are two roots and no rule between them.
- **Second regress, unmentioned.** "Accepted by an oracle" needs the oracle established as reliable. Karant bottoms this out with the planted-defect witness and a Calibrate loop. The report quotes that in §2 and drops it in §5.
- **Collapse.** R9 records Searle's brute / institutional distinction (line 109). The report erases it. "The pull request is merged" is a brute fact, established by an instrument. "The merge is approved" is an institutional fact, established by declaration. Under the report's definition an entitled person can accept a false brute fact and it is "established"; an accepted falsehood cannot even be stated.
- **Contradiction with the source.** Karant's criterion (§2: a command that could fail, an instrument seen failing, reach declared first) is procedural reliability. It is not acceptance by authority.

Repair: two routes to established, evidential and constitutive; both defeasible and time-indexed; authority attaches to who certifies the *instrument*, not to who accepts the fact. State the genesis record explicitly as an axiom.

### F3. §4 table "one abstraction": which rows hold

| Row | Verdict | What separates the things lumped |
|---|---|---|
| Unit defined by acceptance (Check slot / PALAD unit / Gate) | Half | PALAD unit and gate hold. The Check slot is a self-assessed predicate with no second party; it is not acceptance. A gate also fuses acceptance (retrospective, discharges a commitment) with authorisation (prospective, grants a permission). §10 says "separate judgment from decision from authorisation" and three lines earlier says "gates as acceptance". |
| Gate approval = grader verdict = PALAD acceptance (implied by F2's definition) | **False** | Verdict: truth-apt, can be wrong, needs calibration and independence, needs no authority. Acceptance: a declaration by the counterparty of a transaction. Authorisation: a declaration by a power-holder about a future act. Three types. |
| Reconciliation loop = grade-refine loop | **Stretched** | See F5. |
| Substrate algebra = command registry | **False** | See F4. |
| Amanuensis = acted-for record | **Type error** | A role versus a record. Even read charitably: the amanuensis has drafting judgment and *no ruling judgment* (CONTEXT 485–508); the acted-for record has `authority: own_right / grant / none`, so it also covers a delegate exercising ruling judgment under a grant, and refusals where no act occurred. Hand, delegate and own-right are three legal relations; liability differs across them. Foundation 7's "it acts as a hand" universalises the weakest one. |
| Authorizer = `mayDecide` | Holds | Both compute permission at use from stored inputs. |
| Projection law | Holds | — |
| Resource-algebra certificate = grader calibration | Partial | One certifies a substitution, the other an instrument. Same only when the substitution is a cheaper grader. |
| Principle 35 / enforcement grade / decision records | Loose | A mechanism claim, a scale, and a record carrying the scale. |

**Evidential claim false on its face** — SERIOUS. "Three independent designs separating meaning from mechanism, and three reaching 'state is a projection', is the strongest evidence in this report that those abstractions are real." The table directly above shows two entries in each of those rows, not three. And the designs are not independent: same author, same class of model collaborator, and event sourcing is common knowledge. Agreement of one mind with itself is weak evidence.

### F4. "Can" and "may" are conflated — SERIOUS

Passage: foundation 4, "What can be done is a closed set of operations"; §4 row "The closed set of things that can be done".

Substrate algebra (CONTEXT 585) is what a medium *permits and refuses*, including what it "eats silently". It is discovered, and it bounds expressibility. A command registry is a *chosen offer* of operations. The registry can name something the substrate refuses; the substrate can permit what the registry omits (R8: `agentctl`, about 48 verbs, "no permission step, no acted-for record"). The structural grade is precisely the condition that the two coincide. Calling them one abstraction hides the bypass, which is the one question that matters. Also: no closure and no laws are stated, so "algebra" here is a signature.

Repair: keep both; define structural as "no path in the substrate outside the registry", and make that an audited property.

### F5. Foundation 6 names two different loops with one word, against the report's own rule — SERIOUS

- Karant's entry: "the genus of every *standing* loop … level-triggered", one invariant, no terminal state. A grade-refine loop is bounded (cap of 3, best round restored), attempt-triggered, and ends. One *maintains*, one *achieves*. That is the report's own "invariant: stay true versus become true" distinction from the second §4 table, violated in the foundation.
- §9 "A loop ends in exactly one of four ways" is false for every standing loop.
- The January gradient loop had no oracle (19 of 32 runs "converged" by self-report). By Karant's definition it was never closed. It should not be in the row.
- **Omitted from the source:** "Their relation is GOVERNANCE, not nesting", and Learn is "the one loop licensed to rewrite the others' setpoints". Karant models double-loop as a *separate peer loop with its own invariant*. The report cites Karant as recovered support for a five-rung ladder inside one loop. That is a five-setpoint mega-loop, which the same entry forbids ("one loop per invariant, never a mega-loop").

Repair: genus = feedback loop with oracle; species = maintain and achieve; escalation = a different loop with its own invariant, oracle and authority.

### F6. The levels table is not a ladder, and its authority column is ad hoc — SERIOUS

- **Not well-founded.** Premises are epistemic, goals conative. You can re-target with no premise revised and revise a premise with the goal untouched. It is a partial order (two axes), not a chain. The report excludes "synchronise" because it "is belief revision, and it can be needed at any level"; "revise premises" is belief revision too, so by the report's own argument it is not a rung.
- **Level 4 hides two things.** "The goal, or how success is measured". Changing the measure with the goal fixed is the classic goalpost move and belongs to whoever owns the oracle.
- **"The one who asked, or the one who accepts" is incoherent.** Foundation 5 says two parties, so they are the same and the "or" is empty. §7 lets a request name a separate accepter, so they can differ, and then either may move the goal unilaterally. Neither case includes the performer, whose commitment was to the *old* goal; and neither checks that an asker who is itself a performer stays inside its parent contract.
- **The loophole stays open.** Who classifies a change as "branch" rather than "re-target"? If the performer, the column stops nothing. Interpretive premises ("I took 'done' to mean compiled") are goal changes filed at level 3.
- Minor: Re-target's "held fixed" is "—" although the rules are held fixed until Re-rule.

Repair: one principle instead of a column — *a fixed element may be changed only with the consent of whoever set it and whoever was promised it*. Re-target is renegotiation: new request, new commit, conformance to the parent. The level of a change is pronounced by a non-performer.

### F7. Safety and liveness: one imprecision, one non sequitur, one slide — SERIOUS

- "A goal with no deadline cannot be checked on any finite run." Imprecise. It cannot be *refuted* on a finite run; it can be confirmed the moment it holds. What is unobservable is failure. That is the actual reason for the tripwire.
- "Give it a deadline and it becomes checkable like a guard." Bounded liveness is a safety property: correct. "Like a guard": misleading. A guard is a state predicate enforced by refusing a transition. A deadline is a history property needing a clock, and it is *detected* at T, never prevented. R9 line 149 (liveness needs fairness: scheduling and attention guarantees) was dropped; §6 then files the scheduler as "a binding choice".
- "A prohibition can be made impossible." Only for prohibitions over the platform's own operations with a decidable guard. Not for semantic prohibitions ("never claim without evidence") or for states of the outside world.
- "Commitments can reach only a deadline with a tripwire." Does not follow. Three structural handles exist: (a) convert the duty into a precondition of something the debtor wants (Org Brain's own "duty owed before a gate" is exactly this, already structural); (b) default action executed by the platform at the deadline; (c) structural consequence of breach (R8: bus sweep returns lost items to pending). Only *free performance* cannot be forced.
- **Slide:** guard/goal (temporal properties of a run), prohibition/obligation (deontic, directed at an agent) and commitment (a directed relation with debtor and creditor) are mapped onto each other. An obligation to keep a service up is a safety-shaped obligation. The pairs are not aligned.

### F8. Continuant / occurrent: correctly attributed, wrongly widened, and idle — SERIOUS

- The report keeps Karant's correction (classify what a row is *about*). Good.
- But it widens the left side. Karant: "a standing *commitment* (vocabulary, law, a role, a clearance)". Report: "things that persist". The four-property bundle holds for normative standings. It fails for ordinary continuants: a pull request, a work unit, a commitment in flight persist and keep identity, yet change often, are reported by many, and are read as projections of events. Karant's own clause ("find an artifact whose four properties split … and the term is wrong") is triggered by the report's generalisation.
- Karant's right side is a "*completed* happening". A run in progress is neither.
- Dropped: participation and fluent (recommended at R9 line 28), and the generically dependent continuant, which CONTEXT.md uses and which is the category of every record, spec and content in foundations 2 and 3. So "content" has no home in the ontology.
- **Does it do work?** No downstream foundation depends on it. §7's "standing and occurring applied to verbs" is analogy. Its one operative consequence (lifetime: projection versus history) duplicates foundation 2. As written it is a table-design heuristic presented as metaphysics.

Repair: either demote it to a discipline, or make it earn its place by listing the kinds of standing individual (chartered actor, unit, artifact, licence, commitment) with an identity criterion for each.

### F9. Speech-act theory: the rescue is legitimate; the report is not consistent about which theory it holds — SERIOUS

- "Defined by what it publicly changes in the record" is Singh's move against mentalist semantics (also Brandom's and Lewis's scorekeeping). It is the right reading for actors whose inner states cannot be checked, and it keeps what made the theory a theory: the essential ("counts as") condition and felicity conditions on power. It discards sincerity conditions, which is fine.
- But the same paragraph grounds forces in direction of fit ("*meant* to fit the world"), which is Searle's intentional apparatus. Two theories in four sentences.
- Under Singh, "Claimed … Establishes nothing" is wrong. An assertion puts the claimant on the hook for p. That liability is the actual remedy for false "done", and it is what Karant's agenthood ("bearing liability") is for. The report throws away the one thing the commitment reading gives it.
- Under Singh every force is an operation on commitments; "Committed" is the genus, not one row of six.
- Missing moves: decline, retract, cancel, release, delegate, assign (R9 line 89 lists Singh's six). Without **decline**, "commit" is assignment. A model that never declines makes the commit step vacuous.
- Misfires: what is recorded when someone without the power "declares"? Org Brain records refusals; the foundation does not say.
- Omitted caution: R9 lines 99–100 (taxonomies blur; The Coordinator's forced labelling was felt as coercive). The foundation leans on Winograd and Flores and leaves their best-known failure out.

### F10. What a foundation needs and this one lacks

| Missing | Why it bites | Severity |
|---|---|---|
| **Individuals and identity** | The report faults January for "no individuals" and supplies no identity criteria itself. Who is the debtor of a commitment: a session, a named role, a model version, the principal? "Meaning apart from mechanism" lets the body change, so the liable party must be something else, and it is unnamed. Is a re-targeted unit the same unit? When are two contents "the same content" (foundation 3's central example needs this; "is live" is time-indexed)? | Near-fatal for foundations 3 and 5 |
| **Time** | ADR-011 line 90 excludes time as "covered by Event.timestamp". The report criticises that, then gives time as one field of a change record: the same move. Needed: occurrence time versus record time (foundation 2 implies both), whose clock, and as-of evaluation for "computed when used" and "expiring". | Serious |
| **Negation and absence** | "Unknown is a value" is recovered in §2 and absent from the seven. Is a missing record unknown or false? Deadlines need "no claim by T", which is only sound if the log is known complete up to T. "Silence is not acceptance" is one instance of a rule that is never stated. The owner's "absent and zero stay different facts" (verified, CONTEXT 297 and 652) has no place. | Serious |
| **Conflict** | Two declarations that contradict; two observations that disagree. Append-only keeps both, so the fold needs a precedence rule or the projection is not a function. Three databases with no shared identifiers have no total order, so "every surface is project(record)" is undefined across them. | Serious |
| **Composition** | How a performer becomes requester of a sub-transaction; what child acceptances imply for the parent (nothing, but say so); atomicity of "accept and merge"; cyclic waits. "One small state machine … which is why orchestration can be deterministic" is a non sequitur for a network of them. The only composition law stated is "lent but never enlarged". | Serious |
| **Causation** | "The observation that proves it happened" and liability both need attribution of an effect to an act. No account. | Minor to serious |
| **A semantics for content** | "The claim stays within the evidence's span" needs an entailment relation. The worked sentence is a conditional commitment ("merge it if it passes") and is handled procedurally. | Minor |

### F11. Seven is not an honest count — SERIOUS (as a claim), harmless (as a list)

- **3 collapses into 4.** If a force is "who may" plus "what it changes in the record", it is a class of declared operations whose subject is the normative record. The real residue of 3 is the factoring rule: store content separately from the act.
- **5 is derived.** A particular state machine (4) whose transitions are acts (3). It is the first construct, not a primitive.
- **1 overlaps 2** (F8).
- **6 hides three:** loop-with-oracle; maintain versus achieve; the escalation doctrine, which is 7 applied to 6.
- **4 hides two:** the operation set, and the typing of conditions.
- **3 hides two:** epistemic status of a content, and deontic acts.
- **First discipline versus F2/F9:** "meaning apart from mechanism" while force is defined by record effect and truth by acceptance. No semantic domain is named. Say plainly: meaning = effect on abstract record state; binding = implementation.
- "Twenty-one rows become seven … Nothing is lost" is a mapping table, not a reduction. §9 reintroduces what §6 claimed to have absorbed.

### F12. Smaller points — MINOR

- The header says three critics' findings "are in section 13". Section 13 is an empty placeholder. A provenance statement asserted before the thing happened: a claim presented as an observation, in a report about that error.
- The report is dated 22 Dec 2026; reviewed 21 Dec.
- "The 16 false 'done' incidents are one error" is a redescription, not shown. Stale observation, wrong reach and instrument false positive are observation failures, not claim/observation confusions. Classify the 16 before saying one.
- "All three fail on the same sentence" rests on one sentence chosen by the author. R8 shows Org Brain obligations with a claimant and a separate discharger. Test it before calling it the finding.

---

## Three changes required before calling this a foundation

1. **Rebuild foundation 3 and define "established" without circularity.** Act type, evidential basis and reasoning mode as separate axes; instrument-written observation that no actor can self-label; verdict, acceptance and authorisation as three types; two routes to established (evidential, constitutive), both defeasible; a named genesis record as the root of authority and a planted-defect witness as the root of instruments.
2. **Supply the missing ground: individuals, time, absence, conflict.** Identity criteria for actor (chartered agent, not session or model), unit, artifact and content; two times and a clock; an explicit open-world rule with the conditions under which absence licenses a conclusion; a precedence rule inside the projection.
3. **Split foundation 6 and state composition.** Maintain versus achieve; escalation as separate governing loops, one invariant each; change by consent of whoever set and whoever was promised; level pronounced by a non-performer; corrected safety/liveness claims including the three structural handles for obligations; nesting rules for transactions.

## The one genuinely strong idea

Tying "what a loop may change" to "whose it is to change". It is the only place where the control strand and the institutional strand are joined by a rule that can be made structural and tested, and it is not in any of the sources. The column is wrong in detail (F6); the coupling is right. Runner-up: §11 item 4, that a rule for agents "holds only at its grade", which is the report's own best test and should be applied to the report.

## Does it commit the error it warns against?

Yes, in identifiable places, though less than most documents of this kind. It labels proposals as proposed and §11 items 3 and 4 are self-aware. But: (a) convergence of non-independent designs is called "the strongest evidence … those abstractions are real", with a miscount; (b) "Established" labels attach to the cited source and are read as covering the report's use of it (foundation 3, foundation 6) while the sources' recorded failures are left out; (c) "nothing is lost", "none of this needs a rewrite", "truth and authority meet at the root" and "one error" are tidy sentences doing the work of demonstrations. The collapse from twenty-one to seven is elegance. No rule moved grade because of it.
