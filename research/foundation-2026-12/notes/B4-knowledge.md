# B4 — Knowledge, evidence and decisions

Builder B4, 21 Dec 2026. Read-only; this file is the only output. Abbreviations: **K** = Karant `CONTEXT.md` (line); **GL** = Org Brain `GLOSSARY.md`; **PS** = `lib/platform-schema.mjs`; **EXP** = `experiments/schema.sql`; **KR** = `knowledge/README.md`; **SS** = ss-automation `.claude/CLAUDE.md`. Every quotation was opened in its source unless marked "via".

The owner's four categories, in this family's words. *Shared information* = NOTES. *Verified knowledge* = statements whose rung is `verified`, and accepted COMPILED ENTRIES. *Authoritative organisational state* = what holds by declaration (decisions, standards, glossary entries, acceptances), read as a projection of their versions. *Coordination messages* belong to the signals and messaging family: a message is addressed, settles and expires; here it can only be cited as a raw source with basis `told`.

## 1. Concept entries

#### STATEMENT  (family: knowledge)
Definition: A record that a named actor said one proposition, with its act, basis and mode. CLAIM is merged: a claim is a statement whose act is `claim`; it makes its author answerable and establishes nothing.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved; neither route yet
In Karant: no headword — "An out-of-band arrival enters as a **claim, never a fact**" (K:1055)
In SS Automation: `fact` — a free string with `confidence: float = 1.0` (scripts/blackboard.py:79)
In Org Brain: absent as a type; propositions sit in `hypotheses.statement` (EXP:125), `goal_evidence.statement` (PS:840) and free-text result fields
Conflict: different words, same meaning (fact, claim, post); "claim" also names taking work (`claim_work`)
Resolution: STATEMENT is the genus. Basis (observed, told, assumed) is written by the platform from how the row arrived, never by the author (D2). Taking work is "take" (work family).
Identity and relations: id. A Statement HAS exactly one author (Actor) and one Acted-for record; IS ABOUT one or more Concepts; MAY RETRACT one Statement.
Invariants: append-only; the author's credential cannot write `basis`; a retraction is a new row.
Open question for the owner: none

#### NOTE  (family: knowledge)
Definition: A statement posted on a subject for everyone working on that subject to read: the unit of shared information.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved; neither
In Karant: Working note — "A passage made untrue by the branch merging. Lives on the branch's issue or pull request" (K:2986-2987)
In SS Automation: blackboard fact — "Concurrent fact sharing"; "Does NOT duplicate … Conclusions" (scripts/blackboard.py:7, 10-14)
In Org Brain: absent; platform agents used GitHub comments instead
Conflict: "note" is an Avoid word for a knowledge record (GL:277) and for a Record (K:2966). No clash: a note is neither.
Resolution: keep NOTE, Karant's working note widened from branch to subject. Basis required; no confidence number; read by subject, not delivered per recipient.
Identity and relations: id. A Note IS A Statement; IS ON exactly one subject (Unit of work, Goal or Concept).
Invariants: nothing reads a note as a finding, decision or evidence; a promotion cites it by id; a cited note is never purged.
Open question for the owner: none

#### OBSERVATION  (family: knowledge)
Definition: A statement written by an instrument recording what it read, where and when. FACT is merged and retired as a stored type: "fact" is ordinary speech for a verified statement.
Kind (D1): record of a happening      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved; evidence
In Karant: Held — "a conformity observation, never a promise" (K:1030-1031)
In SS Automation: "Layer 4 (Ground truth): Actual state changes (strongest)" (SS:89)
In Org Brain: Event — "An immutable fact, one row in `events`" (docs/agent-bus/README.md:13); `experiment_findings.kind = 'observation'` (EXP:96)
Conflict: same word, different meanings: the blackboard's fact (an unchecked post); Notion's `Epistemic status: Fact` (self-assigned); "One fact that shows progress" (GL:269)
Resolution: OBSERVATION for the record; "fact" is never a value an actor can set.
Identity and relations: id. An Observation IS PRODUCED BY exactly one Instrument version; HAS a reach and an as-of time.
Invariants: basis is `observed` only when the writer is an instrument.
Open question for the owner: none

#### ASSUMPTION  (family: knowledge)
Definition: A statement relied on without evidence, of a named type, that carries evidence to a wider claim. WARRANT is merged: Karant's warrant is the written assumption.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved; neither
In Karant: Warrant — "when a claim's span exceeds the evidence's span, the warrant is WRITTEN" (K:2168); register — "One row per type: the tacit claim, the check that exposes it, and the dated instances that earned it" (docs/agents/assumption-types.md:8-9)
In SS Automation: "Explicit assumptions (stated in hypothesis)"; "Implicit assumptions (unstated but necessary…)" (.claude/commands/hypothesis.md:537-538)
In Org Brain: absent; an Avoid word for Hypothesis (GL:155)
Conflict: none of meaning; SS types by visibility, Karant by kind of failure
Resolution: Karant's register wins: twelve types, each with its check.
Identity and relations: id. An Assumption IS A Statement (mode `supposed`); IS OF exactly one Assumption type; SUPPORTS one or more Statements.
Invariants: a type exists only with a dated instance.
Open question for the owner: none

#### HYPOTHESIS  (family: knowledge)
Definition: A claim registered before any test, with its scope, its prediction, the result that would refute it and its acceptance rule.
Kind (D1): record; its status is a projection      Stored or derived: statement stored, status derived
Maintained or achieved (D4), evidence or declaration (D5): maintained; evidence
In Karant: Falsifiable condition — "expressed as a command that can return false, so it is RUN rather than recalled" (K:1512-1513)
In SS Automation: a `/hypothesis` command; no stored type
In Org Brain: "A claim about karant.ai that an experiment can refute… Its status… is computed" (GL:154); `hypotheses`, view `hypothesis_status` (EXP:123, 356)
Conflict: none
Resolution: Org Brain's definition wins, without "about karant.ai".
Identity and relations: id. A Hypothesis IS A Statement; HAS many scope events; IS BORNE ON BY many Findings through stance links.
Invariants: prediction and refuted-if exist before the first evidence link; status is never written; a new scope is a new row.
Open question for the owner: none

#### FINDING  (family: knowledge)
Definition: A record of what one examination showed, with the evidence behind it, never changed afterwards.
Kind (D1): record      Stored or derived: stored; its current disposition derived from events
Maintained or achieved (D4), evidence or declaration (D5): achieved; evidence
In Karant: "**Finding**: a defect or gap the walk exposed — a nonconformity"; "**Held**: … worked as designed when exercised" (K:1029-1032)
In SS Automation: bug-hunt and abstraction files; no type
In Org Brain: workflow finding — "what happened, where it was found and where it should have been caught. Never changed" (PS:1908-1910); experiment finding — "an observation, conclusion, limitation or follow-up, with the evidence behind it" (EXP:90-91)
Conflict: same word, different meanings: Karant narrows to nonconformity; Org Brain has three stores, and one workflow-finding kind is `decision`
Resolution: one concept with a closed kind: nonconformity, conformity (Karant's Held), observation, conclusion, limitation, follow-up. The kind `decision` becomes "decision needed". A finding is a raw source.
Identity and relations: id. A Finding CITES one or more Evidence; HAS many disposition events.
Invariants: append-only; a conclusion cites evidence; a fixed finding names what fixed it.
Open question for the owner: the broad kind set, or Karant's two words only?

#### PRINCIPLE  (family: knowledge)
Definition: A general norm with its reason and the lessons or incidents it came from. It advises; it binds nobody.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; evidence
In Karant: no headword; the "law" in "The vocabulary, law and procedure a body must hold" (K:3575)
In SS Automation: "Axioms: Self-evident truths… Derived… Instantiated: Domain-specific applications" (.claude/kernel/principles.yaml:13-15)
In Org Brain: cited by number only, "principles F6… and F7" (KR:69)
Conflict: different words, same meaning (law, principle)
Resolution: keep PRINCIPLE, as rows with origin links.
Identity and relations: id. A Principle DERIVES FROM one or more Lessons or Findings; IS ADOPTED AS zero or more Standards.
Invariants: at least one origin; no enforcement grade.
Open question for the owner: none

#### STANDARD  (family: knowledge)
Definition: A norm declared binding on a stated scope by someone holding the power. A DEFAULT is a standard a project may override on record.
Kind (D1): record      Stored or derived: stored, versioned
Maintained or achieved (D4), evidence or declaration (D5): maintained; declaration
In Karant: Standing rule — "A passage the product can silently make untrue by moving underneath it" (K:2969)
In SS Automation: Tier-0 principles, "Apply to EVERY task" (SS:14)
In Org Brain: "A rule every project and agent follows" (KR:11); a lesson "binds only once a decision promotes it into a standard or a default" (KR:14)
Conflict: different words, same meaning
Resolution: Org Brain's word and definition win.
Identity and relations: id. A Standard IS ADOPTED BY exactly one Decision; HAS one or more Rules.
Invariants: no standard without its adopting decision; the adopter did not propose it (R1).
Open question for the owner: may a standard be adopted from a lesson not yet verified? Lean: yes, and shown as such.

#### RULE  (family: knowledge)
Definition: One requirement of a standard written so that a breach can be detected, with its named check and a condition for retiring it.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; declaration, through its standard
In Karant: "Lives beside the check that would notice; a standing rule with no check is a record wearing a rule's clothes" (K:2970-2971)
In SS Automation: `domain_rule` with `instantiates: P1_defensive_programming` (.claude/kernel/principles.yaml:426-428)
In Org Brain: Mechanism — "The code, tests or instructions that make a knowledge record's rule hold" (GL:286); `retireWhen` (GL:301)
Conflict: bare "rule" is taken by Karant's acceptance rule (K:2972) and Org Brain's all-or-any rule (GL:95)
Resolution: RULE means this only; the others are always "acceptance rule".
Identity and relations: id. A Rule BELONGS TO exactly one Standard; NAMES zero or more Instruments; CITES its origin incident; IS IMPLEMENTED BY zero or more Skills (roles family).
Invariants: retirement condition required.
Open question for the owner: none

#### ENFORCEMENT GRADE  (family: knowledge)
Definition: What happens when a rule is broken, in four words: `prose` (nothing, and no actor was given the text), `habitual` (nothing, but the actor was given the text or an easier correct path), `checked` (a check records the breach), `enforced` (the act is refused).
Kind (D1): projection      Stored or derived: derived from the rule's mechanism and its check's calibration runs
Maintained or achieved (D4), evidence or declaration (D5): maintained; evidence
In Karant: "**structural** … refused by code…; **gradient** … UPHILL…; **evidential** … leaves a row…; **habitual** — only convention holds it" (K:2068-2072)
In SS Automation: absent as a term (escalation levels via R3, not opened)
In Org Brain: Grade — "tested… coded… prompted… or debt" (GL:291)
Conflict: different words, overlapping meanings; Org Brain's set mixes what holds a rule with whether that is proven
Resolution: the four words above. debt → prose; prompted, habitual, gradient → habitual; evidential → checked; structural → enforced. `checked` and `enforced` are earned only by a recorded run in which the named check failed on the origin incident or a planted breach: "A check never seen failing is not a check" (K:1469). Org Brain's `coded` shows as habitual until that run exists. Karant's Maturity ladder (K:1216) ranks implementations, not rules, and stays separate.
Identity and relations: one per Rule, computed from Rule, Instrument, Calibration run and Context receipt.
Invariants: never written by hand.
Open question for the owner: accept these four words in place of both older sets?

#### EVIDENCE  (family: knowledge)
Definition: A record anyone can open again, produced by an instrument, linked with a stance to the statement or criterion it bears on. SUPPORT is merged: the computed standing of a statement from its evidence links. It replaces CONFIDENCE, refused as a stored self-rating.
Kind (D1): record      Stored or derived: stored; its state derived
Maintained or achieved (D4), evidence or declaration (D5): achieved; evidence
In Karant: no headword — "what supports a CLAIM to others" (K:1648); Durable evidence — "Evidence someone who was not present could later find" (K:4085); qualifier — "CONFIRMED, PLAUSIBLE, undecidable" (K:1080)
In SS Automation: "Layer 1 (Surface)… Layer 4 (Ground truth)" (SS:86-89); `confidence_gradient` — "Change in certainty about claims" (.claude/kernel/schema.yaml:1839)
In Org Brain: "something anyone can open again to check a result" (EXP:60); "One fact that shows progress toward a goal… produced (not yet checked), verified or rejected" (GL:269)
Elsewhere: Infinitary grades each fact "as checked by the app, stated by the first mate, or unread when the app could not read it" (docs/task-record.md:665).
Conflict: same word, different meanings: GL means the item a goal expects; EXP means the thing produced
Resolution: EXP's definition wins; a goal's expected item is a criterion (work family). Evidence grade: `checked`, `stated`, `unread`. Stance: supports, contradicts, qualifies, refutes. No confidence field: a self-rating is set by the actor being judged, and the blackboard's default of 1.0 shows it carries no information.
Identity and relations: id. Evidence IS PRODUCED BY exactly one Instrument version, FOR one Actor; BEARS ON one or more Statements or criteria.
Invariants: its producer is never the author of the statement it supports; `stated` and `unread` never count towards `verified`; support is computed, never stored.
Open question for the owner: none

#### INSTRUMENT  (family: knowledge)
Definition: Anything that produces an observation or a verdict and could have produced a different one. Its kinds: CHECK (code; pass or fail), GRADER (a model or person judging against a scoring sheet), PROBE (reads state, applies no criterion). A version is trusted only once seen to fail on a case with a known answer.
Kind (D1): record (the version); a run is a happening      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; evidence
In Karant: Canary — "A check trusted only after being watched rejecting a planted defect" (K:1468); "a condition can be false; a verdict must be calibrated" (K:1524-1525)
In SS Automation: Check slot — "Did we satisfy invariant?" (SS:154), self-assessed
In Org Brain: Calibrated grader — "newest calibration, for its current version, passed. Its version is its fingerprint" (GL:119); grader prompt "named by its own sha256" (EXP:265)
Conflict: none; three words for kinds of one thing
Resolution: INSTRUMENT is the genus; the fingerprint and the canary are one rule.
Identity and relations: version fingerprint. An Instrument version HAS many Calibration runs; PRODUCES many Observations and Verdicts.
Invariants: output of an uncalibrated version is graded `stated`; a change of text, model or effort is a new version.
Open question for the owner: none

#### ORACLE  (family: knowledge)
Definition: The instrument or named person designated to pronounce on one criterion, so that a loop on it can end.
Kind (D1): record (a designation)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; declaration
In Karant: "What pronounces an output right or wrong — the thing a loop needs before it can CLOSE" (K:1700-1701)
In SS Automation: absent
In Org Brain: absent as a word; `checked_by` on `goal_evidence` (PS:843)
Conflict: same word, different meanings (Section 2)
Resolution: Karant's meaning, unchanged.
Identity and relations: a criterion HAS exactly one Oracle; an Oracle IS an Instrument or an Actor.
Invariants: the oracle is not the performer of the work judged.
Open question for the owner: confirm the ruling in Section 2.

#### VERDICT  (family: knowledge)
Definition: The recorded outcome of judging one subject against one criterion, by an instrument that is not the subject's author. It can be wrong and carries no authority. JUDGMENT is the happening a verdict records.
Kind (D1): record (judgment: happening)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved; evidence
In Karant: "The four-way classification every intake item lands in" (K:1254)
In SS Automation: absent
In Org Brain: `judgment` — "A non-claimant's verdict on evidence" (lib/vocabulary.mjs:75); five verdict columns (via R8)
Conflict: same word, different meanings
Resolution: Org Brain's sense wins; Karant's becomes "intake class". Each verdict set keeps its closed values plus `unknown`.
Identity and relations: id. A Verdict IS GIVEN BY one Instrument version; IS ON one subject and one criterion; CITES Evidence.
Invariants: giver ≠ author of the subject; append-only; the latest valid verdict holds.
Open question for the owner: none

#### DECISION  (family: knowledge)
Definition: The record of a choice among options, by an actor holding the power to make it, that changes what happens next. DECLARATION is its genus: the act by which something becomes so because that actor says it (D5's second route). An APPROVAL is a decision whose outcome is yes on a proposal put to a named approver. REVISION AND SUPERSESSION are merged: a revision is a new version row of the same decision; a supersession replaces it by a different one.
Kind (D1): record of a happening      Stored or derived: versions stored; "current" derived
Maintained or achieved (D4), evidence or declaration (D5): achieved; declaration
In Karant: Decider — "A named person whose decision the unit's acceptance rule counts" (K:4062); Confirm gate — "an itemised human OK, per item" (K:1264)
In SS Automation: absent
In Org Brain: "A recorded choice that changes what happens next in an organization" (GL:264); Decision record — "a dated owner decision that creates or changes a rule" (GL:281); "`revise` corrects a decision's record without changing its rule; a changed rule is `supersede`" (KR:104)
Conflict: the same word in six Org Brain stores (via R8)
Resolution: one concept with a kind: rule-making (the decision record), gate, authority, recovery, people, product answer. Approval is not a separate type.
Identity and relations: id. A Decision HAS many versions; IS MADE BY one Actor under one Acted-for record; MAY SUPERSEDE Decisions.
Invariants: versions append-only; a superseded decision and its successor name each other; no actor decides on its own proposal.
Open question for the owner: none

#### PROMOTION  (family: knowledge)
Definition: An act that raises a statement's standing by adding a row that cites the statement.
Kind (D1): happening, recorded      Stored or derived: stored; a statement's rung is derived
Maintained or achieved (D4), evidence or declaration (D5): achieved; either
In Karant: Maturity ladder — "Every climb records its ratio (`earned_by`)" (K:1239)
In SS Automation: conclusions go to `.claude/consolidate/` (scripts/blackboard.py:14), unrecorded
In Org Brain: a proposal "is not a finding until the owner or a platform agent records it" (PS:1982-1983)
Conflict: none
Resolution: three acts, named in Section 5a: cite, verify, adopt.
Identity and relations: a Promotion CITES one source row; CREATES one destination row.
Invariants: never edits its source; rung is never a stored column.
Open question for the owner: none

#### COMPILED ENTRY  (family: knowledge)
Definition: A maintained synthesis about one subject, held as an identity plus revisions, in which every sentence cites the raw sources it rests on. LESSON is merged: a lesson is a compiled entry of kind lesson. COMPILATION is the act of writing a new revision when sources change. RAW SOURCE is merged as a role: any record kept exactly as first written that a revision cites (findings, evidence, decision versions, run records, an owner's words, outside snapshots).
Kind (D1): record; `stale` and `current` are projections      Stored or derived: revisions stored
Maintained or achieved (D4), evidence or declaration (D5): maintained; evidence
In Karant: Briefing book — "RENDERED FROM THE LEDGERS… so `facts dirty` flags the Book itself when a support is superseded" (K:1657-1659); Record — "A passage nothing can make untrue… corrected by adding, never by editing" (K:2964-2965)
In SS Automation: absent
In Org Brain: Lesson — "Advice distilled from workflow findings" (KR:14); written once
Elsewhere: LLM Wiki — raw sources "are immutable — the LLM reads from them but never modifies them"; the wiki is "a directory of LLM-generated markdown files" (llm-wiki.md:29, 31).
Conflict: different words, same meaning
Resolution: COMPILED ENTRY; rows in Section 5d.
Identity and relations: (subject Concept, kind). An Entry HAS many Revisions; a Revision CITES one or more Raw sources per sentence; IS COMPILED BY one Actor; IS ACCEPTED BY a different Actor.
Invariants: no sentence without a source; a raw source is immutable and never purged while cited; an entry supported only by other entries is flagged.
Open question for the owner: none

#### PROVENANCE  (family: knowledge)
Definition: For any derived record: what it was derived from, the activity that generated it, and who and which model performed it. Karant's JUSTIFICATION is merged: it is the derived-from link.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved
In Karant: "The recorded support a belief stands on… so that when a supporting fact is superseded the beliefs standing on it are TRACEABLE rather than remembered" (K:1627-1629)
In SS Automation: `instantiates:` (principles.yaml:426)
In Org Brain: `sources` (KR:60); a rater's "model, reasoning effort and harness fingerprint" (GL:139)
Conflict: none
Resolution: keep PROVENANCE, with W3C PROV's relation names (wasDerivedFrom, wasGeneratedBy).
Identity and relations: a derived record WAS DERIVED FROM one or more records; WAS GENERATED BY one activity naming Actor, model and instruction hash.
Invariants: derived-from links are keys, never free text.
Open question for the owner: none

#### CONCEPT  (family: knowledge)
Definition: One unit of meaning the organisation has agreed to name. It has exactly one preferred TERM, any number of alternative and avoided terms, and broader, narrower and related concepts. Its GLOSSARY ENTRY is its current approved definition. A VOCABULARY is one organisation's set of concepts.
Kind (D1): record      Stored or derived: stored; entries versioned
Maintained or achieved (D4), evidence or declaration (D5): maintained; declaration
In Karant: "**the glossary** is this artifact — the file and its entries" (K:4-5); "never borrow a word and redefine it" (K:14-15)
In SS Automation: domain packs "define WHAT, not HOW" (.claude/AGENT-KERNEL.md:233)
In Org Brain: "A term gets an entry the first time it is understood two ways" (GL:3)
Elsewhere: Fortémi approves by count: "WHEN status = 'candidate' AND note_count + 1 >= 3 THEN 'approved'" (skos_tags.sql:629). Refused.
Conflict: none of meaning; the projects use different entry markers
Resolution: SKOS shape. Karant's markers (Provenance, Where we depart, Realization, Collision) and Org Brain's (Avoid, In code) become fields.
Identity and relations: id. A Concept HAS one preferred Term per language; HAS many Glossary-entry revisions; IS BROADER THAN zero or more Concepts.
Invariants: a term is preferred for at most one concept; an entry is approved by a named actor who did not draft it, never by usage.
Open question for the owner: is the owner the only approver of a term, or may that power be licensed?

#### CONTEXT  (family: knowledge)
Definition: The set of records given to one actor for one operation. Its CONTEXT RECEIPT is the record of exactly which versions were given.
Kind (D1): projection; the receipt is a record      Stored or derived: context derived, receipt stored
Maintained or achieved (D4), evidence or declaration (D5): achieved per operation
In Karant: the knowledge base is "identified per act by `record_events.ctx_version`" (K:3597)
In SS Automation: kernel type `Context` (.claude/kernel/schema.yaml:413; body not read)
In Org Brain: `step_run_decisions` — "which version of each it was given is kept here" (PS:2093)
Conflict: none
Resolution: CONTEXT and CONTEXT RECEIPT; rows in Section 5g.
Identity and relations: a Context receipt IS FOR one operation and one Actor; LISTS many (record, version).
Invariants: an operation that cannot read its context does not start; receipts append-only.
Open question for the owner: none

#### CONTEXT SELECTION  (family: knowledge)
Definition: The operation that chooses a context from standing records by declared properties of the work, under a versioned CONTEXT RULE. RETRIEVAL is merged: it is selection at question time and creates no knowledge record.
Kind (D1): happening; the rule is a record      Stored or derived: rule stored
Maintained or achieved (D4), evidence or declaration (D5): maintained (the rule); declaration
In Karant: absent
In SS Automation: Aspects — "Populated via Frame detection → bundles {principles, skills, strategy_bias}" (SS:156)
In Org Brain: the owner — "set a query at the beginning before agent run to pull in the data that it needs" (knowledge/decisions/CD-071.md)
Conflict: the owner called this "Oracle" (Section 2)
Resolution: CONTEXT SELECTION, from the owner's own verbs: "select relevant portions of this knowledge and construct context" (handoff/BRIEF-2-workgraph-roles-signals-knowledge.md:103).
Identity and relations: a Context rule IS FOR one work type; each receipt names the rule version.
Invariants: the rule is a declared, hashed query; no selection without a receipt.
Open question for the owner: confirm the name.

#### MEMORY  (family: knowledge)
Definition: One actor's own carried-over notes. Not organisational knowledge until captured as a raw source.
Kind (D1): record, private      Stored or derived: stored outside the canonical store
Maintained or achieved (D4), evidence or declaration (D5): maintained; neither
In Karant: Common ground — "reaching no one else except by an explicit act (a relay, a record row)" (K:1840-1841)
In SS Automation: "Episodic (Blackboard…), Semantic (Graphiti…), Procedural (Agent Kernel…)" (SS:390)
In Org Brain: "a Claude session's memory is a different thing" (GL:277)
Conflict: SS calls the shared store memory
Resolution: Org Brain's line wins.
Identity and relations: a Memory BELONGS TO exactly one Actor.
Invariants: never cited by a promotion; captured content enters with basis `told`.
Open question for the owner: none

#### KNOWLEDGE CUSTODIAN  (family: knowledge)
Definition: The standing duty to keep every compiled entry current and supported: ingest sources, compile revisions, run lint. Carried by code where a query suffices and by a model only for compiling.
Kind (D1): record (a role)      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): maintained
In Karant: Read-time validation — "The custodian of transitions in a pull world" (K:1482)
In SS Automation: absent
In Org Brain: "Domain custodian agents… **Discard as agents.** `ob` already is the database custodian, as code" (plan3/REPORT.md:53)
Elsewhere: Grokbot's Knowledge Curator "may only add rows" (Notion, "Handoff contract").
Conflict: none
Resolution: keep the word for the duty; it requires no new identity.
Identity and relations: the Custodian COMPILES Revisions; never ACCEPTS them.
Invariants: compiler ≠ acceptor.
Open question for the owner: none

#### LINT CONDITION  (family: knowledge)
Definition: A defect of the knowledge store found by query. STALE: a cited source was superseded, restated or expired. CONTRADICTED: two current records assert opposites. ORPHAN: nothing links to it and no context ever held it. UNSUPPORTED: a sentence with no source.
Kind (D1): projection      Stored or derived: derived; a contradiction a model confirms is stored as a finding
Maintained or achieved (D4), evidence or declaration (D5): maintained; evidence
In Karant: Stale — "A view whose as-of predates the latest transition — cured by render, never by distrust" (K:1299-1300)
In SS Automation: absent
In Org Brain: status `stale` — "it had evidence, but its scope changed since" (EXP:351)
Elsewhere: LLM Wiki — "contradictions between pages, stale claims that newer sources have superseded, orphan pages" (llm-wiki.md:41).
Conflict: none
Resolution: STALE covers views and compiled entries alike.
Identity and relations: computed over Revision, Provenance and Context receipt.
Invariants: never a flag an actor sets.
Open question for the owner: none

#### UNKNOWN AND ABSENT  (family: knowledge)
Definition: Two values every closed set carries. UNKNOWN: the platform was not told or could not read. ABSENT: a look with a declared reach finished and found nothing.
Kind (D1): values      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): not applicable
In Karant: "A criterion that could not run reports ABSENT, never a silent pass; absent and zero stay different facts" (K:650-652); "a reach not taken is UNKNOWN, never clean" (docs/agents/assumption-types.md, row 5)
In SS Automation: absent
In Org Brain: Unknown — "never replaced by a guess such as approved, running, ok or 0" (GL:232)
Conflict: Karant's ABSENT covers "could not run", which Org Brain calls unknown
Resolution: UNKNOWN for not-told and could-not-run; ABSENT only for a completed look with a stated reach.
Identity and relations: values of every closed set.
Invariants: no default that reads as success; ABSENT requires a reach.
Open question for the owner: none

#### RENDERED VIEW  (family: knowledge)
Definition: A page for people, generated from canonical rows and never edited by hand. The CANONICAL STORE is the rows.
Kind (D1): projection      Stored or derived: derived
Maintained or achieved (D4), evidence or declaration (D5): maintained
In Karant: "Every live surface is `project(record)`… never a peer of it" (K:2039-2040); "a fact may never be CONCLUDED from a projection" (K:2225)
In SS Automation: absent
In Org Brain: decision files written from the version row "so the file and the database stay byte for byte equal" (lib/commands/decisions.mjs:11-12)
Conflict: none
Resolution: Karant's law. Notion pages and Markdown files are views.
Identity and relations: a View RENDERS one or more records at an as-of.
Invariants: no promotion cites a view; hand edits are refused.
Open question for the owner: none

#### HANDOFF RECORD  (family: knowledge, shared with work)
Definition: The record of responsibility for one unit passing from one actor to another, stating input, output, who is responsible, completion criteria, failure conditions, and retry or escalation.
Kind (D1): record      Stored or derived: stored
Maintained or achieved (D4), evidence or declaration (D5): achieved
In Karant: absent
In SS Automation: absent
In Org Brain: `handoffs` — "a session hands its agent to a replacement session" (docs/agent-bus/schema.sql:247)
Elsewhere: Grokbot — "Input contract… Output contract… Responsible… Completion criteria… Failure conditions… Retry / escalation"; "Never report a save that did not happen" (Notion, "Handoff contract").
Conflict: same word: Org Brain's is one identity changing session; Grokbot's is work changing actor
Resolution: HANDOFF RECORD is Grokbot's; the bus's becomes "session handover".
Identity and relations: a Handoff IS OF one Unit of work, FROM one Actor TO one Actor.
Invariants: all six fields required; the receiver's acceptance is a separate row.
Open question for the owner: none

## 2. Collision list

- **Oracle.** Karant: what pronounces right or wrong (K:1700). The owner, recently: the thing that selects context. Ruling: Karant's meaning keeps the word. It was ratified, it is borrowed (Weyuker 1982), and Karant's own rule forbids redefining a borrowed word. The second thing is CONTEXT SELECTION, under a CONTEXT RULE, producing a CONTEXT with a CONTEXT RECEIPT.
- **Fact.** Blackboard: an unchecked post. Notion: a label the structuring actor assigns. Org Brain bus: an event row. Ruling: not a stored type and not a settable value.
- **Claim.** An assertion; taking work. Ruling: assertion only.
- **Verified.** PALAD: "evidence in hand, red or green" (.claude/skills/palad/SKILL.md:48). Org Brain Goals page: the owner accepted it (PS:849). Ruling: `verified` means a checker other than the author confirmed it; PALAD's state is "evidenced"; the owner's is "accepted".
- **Verdict.** Karant's intake classification becomes "intake class".
- **Finding, Decision, Evidence.** Three to six Org Brain stores each; one concept each, with a kind.
- **Grade.** A rule's grade, Karant's fact grades, evidence grades, a grader's score. Ruling: always qualified.
- **Rule.** Ruling: bare RULE is the knowledge concept.
- **Policy.** On three Avoid lists (GL:75, GL:95, K:2972). Ruling: not used in this family.
- **Handoff.** Section 1.
- **Knowledge base** (K:3574-3575). Ruling: Karant's word stays for the per-actor set that is always given; it is one context.
- **Record.** Karant: a passage nothing can make untrue. D1: any stored row. Ruling: D1's sense; Karant's is "raw source".
- **Acceptance, authorisation.** Not this family's (work; authority). Defined in Section 5b only to keep them apart from verdict.

## 3. Relations inside the family

- Every relation below that names Actor, Acted-for record, Unit of work, Goal, Key result, Obligation, Operation, Skill or Message crosses into another family.
- Statement HAS one author (Actor, roles family) and one Acted-for record (authority family).
- Note, Observation, Assumption, Hypothesis ARE Statements.
- Note IS ON one subject (Unit of work or Goal, work family; or Concept).
- Evidence IS PRODUCED BY one Instrument version; BEARS ON many Statements or criteria (Key result, Obligation condition, Acceptance criterion: work family), each link with a stance.
- Instrument version HAS many Calibration runs; PRODUCES many Observations and Verdicts.
- Criterion HAS one Oracle; an Oracle IS an Instrument or an Actor.
- Verdict IS ON one subject and one criterion; CITES many Evidence.
- Finding CITES many Evidence; HAS many disposition events; BEARS ON many Hypotheses.
- Promotion CITES one source row; CREATES one destination row.
- Compiled entry IS ABOUT one Concept; HAS many Revisions; a Revision CITES many Raw sources; IS ACCEPTED BY one Actor other than its compiler.
- Principle DERIVES FROM many Lessons or Findings. Standard IS ADOPTED BY one Decision, FROM zero or one Principle. Standard HAS many Rules. Rule NAMES many Instruments. Skill (roles family) IMPLEMENTS many Rules.
- Every versioned record (Decision, Standard, Compiled entry, Glossary entry, Context rule, Instrument) HAS many Revisions and at most one current one; a Supersession LINKS two records and names both ends.
- Concept HAS one preferred Term per language, many other Terms, many Glossary-entry revisions; IS BROADER THAN many Concepts.
- Context rule IS FOR one work type (Operation, command family). Context receipt IS FOR one operation and one Actor; LISTS many (record, version).
- Handoff record IS OF one Unit of work, FROM and TO one Actor each.
- Message (signals family) MAY BE CITED as a Raw source, basis `told`.

## 4. What this family cannot yet express

- **Individuals.** "Author" does not say whether the session, the identity or the model answers. Addition: the author is the identity; the acted-for record names session and model.
- **Time.** A statement has only its recording time. Addition: an as-of on observations, and an optional `until` with its re-check (Karant's `volatile: {check, until}`, K:1690).
- **Absence.** Addition: a required reach on any observation used to conclude ABSENT.
- **Conflict.** Two current decisions can contradict without naming each other. Addition: lint raises a "decision needed" finding; neither is silently preferred.
- **Composition.** An entry built from entries hides its sources. Addition: an entry may cite an entry only with basis `told`.
- **Causation.** A finding can say what it was derived from, not what caused it. Nothing proposed.
- **Plural authority.** A vocabulary and its approver are per organisation. Addition: mapping links between two organisations' concepts, nothing more.
- **Scope of a claim.** "Holds for the module path only" has no field. Addition: a scope on statements, as hypotheses have.
- **Use.** A receipt proves a record was given, not that it was read.

## 5. Disagreements, and the seven answers

**(a) The ladder and the two routes.** I disagree with one four-rung ladder (the assignment's framing, and W5's three steps ending in "authoritative"). The evidence route has three rungs: **posted** → **supported** → **verified**. *Authoritative* is not a fourth rung. It is the end of the declaration route and can be reached from any rung.

| Act | From → to | Who, on what basis | Row added |
|---|---|---|---|
| **Cite** | posted → supported | Any actor, the author included; the basis is evidence an instrument produced | An evidence link with a stance |
| **Verify** | supported → verified | A calibrated instrument, or a person who is not the author, after reopening the evidence | A verdict citing statement and evidence |
| **Adopt** | any rung → authoritative | An actor holding the power, not the proposer, through an acted-for record | A decision, standard or glossary revision citing the statement |

Invariant: a promotion adds a row that cites its source and never edits it; a statement's rung is computed from those rows. A statement therefore has two derived properties: its evidential rung (also refuted, stale) and its standing (none, proposed, adopted, superseded). R1 applies at verify and adopt; at cite the party who is not the author is the instrument. The usual path, verified then adopted, looks like one ladder. Adoption below `verified` is allowed and shown ("adopted on a posted basis"), which keeps truth and approval apart (D5). The routes meet in one place: an instrument's calibration rests on known verdicts that a permitted rater confirmed (GL:134), which is C1's repair.

**(b)** *Judgment*: the happening of answering where the inputs do not settle it; no record type. *Verdict*: its record, by an instrument that is not the author. *Acceptance*: the record, by the deciders an acceptance rule names and never the performer, that finished work met criteria agreed beforehand ("Silence never counts", K:4070); it looks back. *Authorisation*: the platform's computed answer that an actor may perform one future act, from dated authority records (GL:94); recorded on each use. *Approval*: a yes-decision on a proposal, by the named approver or a licensed delegate. *Decision*: a recorded choice by whoever holds the power. REPORT section 4 stands; I add that approval is an outcome, not a sixth type, and that the Goals page's "verified" is an acceptance.

**(c) The chain.**

| Arrow | Act | Fails silently when | Second party |
|---|---|---|---|
| Observation → finding | Record | The happening is never recorded | Yes, for a phase agent's proposal |
| Finding → lesson | Compile | The finding changes and the lesson does not (W8's case: L-101) | Yes: acceptor ≠ compiler |
| Lesson → principle | Generalise | One incident is read as a class | Yes, the same |
| Principle → standard | Adopt | Never adopted; it stays advice | Yes: the owner |
| Standard → rule | Instantiate, naming a check | The named file does not enforce the sentence | No; the check's failing run stands in |
| Rule → skill | Operationalise | The skill drifts from the rule, or is deleted while still cited (R3's n8n case) | No |
| Skill → capability → evidence | Give in context; run | The actor does not read it | The instrument |
| Evidence → knowledge | Mark stale, recompile | Nothing marks the lesson stale | Yes, on recompiling |

Definitions: Section 1; a skill is a packaged procedure that makes following rules the easiest path, and can never carry authority.

**(d) Compiled entry as rows.** Entry: (subject concept, kind). Revision: entry, number, body, summary, compile-instruction hash, compiler (actor and model), time; append-only. Revision source: revision, sentence, source record and version, stance. Acceptance: a row by another actor. *Stale* is derived when a cited source is superseded, gains a new disposition, expires or stops counting, or when a newer raw source about the same concept exists. A finding differs: one examination, never revised, a source. A decision differs: it holds by power, changes only by supersession, and is never stale. **A glossary entry is not a compiled entry about a concept.** Both have revisions, but a definition is stipulated and approved by declaration, while a compiled entry reports and is accepted on evidence. I disagree with W8, which keys both to one mechanism.

**(e) Evidence** is evidence of a statement or a criterion, never of a goal or a unit directly. An instrument produces it, never the actor whose claim it supports. Grades: checked, stated, unread. It stops counting when a newer production exists (`if (produced && (!judgment || new Date(produced.at) > new Date(judgment.at))) return "produced"`, lib/web-goals.mjs:33), when its instrument version loses calibration, when the scope changes (EXP:146-149), when its experiment is ruled invalid (EXP:176-183), or when its `until` passes.

**(f)** Section 2.

**(g) Context** is a projection of: current decision versions, standards and rules, accepted compiled-entry revisions, glossary entries for the concepts named, skills, and the unit's own notes, open findings and obligations. It is selected by work type, the operation's verb and object, the entities and concepts named, the actor's part (a judge is not given the producer's reasoning) and the unit's state. Recorded: the receipt, with the rule version, every record and version given, and the time.

**Other disagreements.**
1. W5's "notes as bus events, no new table". The bus purges: "Retention: events are kept 30 days" (docs/agent-bus/schema.sql:246). A note cited by a promotion would vanish. By my reading of `evidenceState` (not run), produced evidence older than 30 days would also revert to "nothing yet". Notes and productions need a store that is not purged.
2. REPORT section 8 treats "gradient" as a rung. Karant says a gradient "DECAYS" into "habitual wearing a slope" (K:2100-2101). I record it as a kind of mechanism, graded habitual. The other option is five grades. Lean: four.
3. Org Brain writes `grade` by hand. R6 and C3 B6 are right that it must be computed; here it is a projection.

## 6. Not read

Karant: CONTEXT.md outside the entries cited; the PALAD skill beyond its state table; `docs/record/` except one line of `conclusions.jsonl`; all code. SS Automation: skill bodies, `axioms.yaml`, most of `principles.yaml` and `schema.yaml`, `docs/`. Org Brain: `lib/commands/*.mjs` beyond their header comments; `lib/decisions.mjs`; `experiments/PROTOCOL.md`; all decision records except CD-070 and CD-071; all lessons except L-101; standards and skills files; `lib/authority.mjs`; the live databases. Fortémi: two passages of one migration. LLM Wiki: four passages. Notion: the "Handoff contract" page only. Reader notes: W8 and the cited parts of W5, W7, R3, R5, R8 in full; R9, C1 and C3 one section each. Nothing was run.
