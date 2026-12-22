# Org Brain foundations: recovery and synthesis

Research report, 22 Dec 2026, version 2 (after independent critique). Nothing in it has been built or changed. It is written to be discussed.

**How it was made.** Nine readers each studied one body of source material: four on ss-automation, three on Karant, one on Org Brain, one on the published literature. I read the core of Karant's shared language myself and wrote a synthesis. Three independent critics then attacked that synthesis against the sources and the code. All three reached the same verdict, stated in section 1, and this version is rewritten around it. Every reader's and critic's notes are listed in section 15.

**Three labels are used throughout.** *Recovered*: it is in your repositories, with a path. *Established*: it comes from published work by others. *Proposed*: my synthesis, with no evidence behind it yet.

## 1. The short version

**The recovery is solid.** You wrote far more of this foundation than you remember, mostly in Karant's shared-language file in September, and it is more precise than the version ChatGPT reconstructed.

**My first synthesis was not solid.** I proposed "seven commitments" as one coherent foundation. Three critics, working separately, each called it "a good map of the sources, a weak foundation":
- Several of my "these are one abstraction" claims were false or stretched.
- A classification I proposed for commands fits half of your real commands.
- "One state machine for every kind of work" is the happy path only.
- A governance rule I recommended can be forged by the agents it governs.
- By its own test, every one of the seven is still prose.

**So the honest answer to your main question is narrower than either of us hoped.** There is no single abstraction from which the Thinking Toolbox, System 2, the loop taxonomy, Jev circuits, the ontology and state transitions all derive. There is real convergence in a few places, and it is worth having. What survives the critique is in three tiers (section 5):

1. **Six distinctions to adopt.** They are conventions, cost nothing, and stop the category errors that caused the 16 false "done" incidents.
2. **Six rules worth making structural.** Each names its check. Three are already enforced for phase agents and not for the platform agents who build the platform.
3. **Six hypotheses to test.** These are the mechanisms. None has evidence yet.

**What this changes in the plan you approved last night: little.** The first two weeks stand. This research adds three concrete things (section 12).

**The one idea the critics called new and strong:** tie what a loop may change to whose it is to change. It is the only rule that joins the reasoning side to the authority side, and it is in none of your sources.

## 2. What was recovered

### ss-automation

*Documents and prompts, last changed 1 Feb 2026. Notes: R1 to R4.*

**The eleven primitives** (`docs/adr/011-eleven-primitive-ontology.md`). The record asserts they are irreducible and never tests it. Tested:
- **Irreducible:** entity, relation, function, one of state or event, and the role of context.
- **Reducible:** property (a relation to a value), process (ordered actions), identity (an equivalence computed by a function), modality (a context plus assumptions).
- **Mis-specified:** "entity" is a kind, not an individual; it has no identifier. "Property" and "state" have no subject. "Identity" there means similarity.
- **Missing:** individuals, time, an actor with a principal, goal, authority, commitment, resource, claim, cause.

It describes one agent reasoning about kinds of things.

**The Thinking Tuple.** Three versions coexist. The slot called "Invariant" is defined in your glossary as the success criterion, a goal that must *become* true (`.claude/kernel/glossary.yaml:440-453`). The same schema elsewhere uses "invariant" for something that must hold throughout.

**DSLP.** Five layers from a sentence to an artifact, each transformation done by a model reading a document. The pattern-scoring "algorithm" is implemented nowhere. Its strongest ideas:
- **Language, spec, operation** (`.claude/domain_packs/registry.yaml:3-12`): a language defines vocabulary; a spec is one statement of desired state written in it; a command operates on a spec.
- **A verification file per domain** (`web-motion/verification.yaml`): weighted checks, tolerances, how to capture the evidence.

**The feedback-loop taxonomy** (`docs/FEEDBACK_LOOP_TAXONOMY.md`). The strongest idea in the repository: a loop is defined by what it changes and what it holds fixed, and escalating means releasing the next fixed thing. It cites Argyris and Schön.

**Two generations never joined.** The taxonomy and thinking commands (December) and the tuple, `/run` and gradient (late January) share no vocabulary. When `/run` is stuck it stops; it never escalates.

**Execution.** No code ever read the schema. The stop rule was four yes/no answers the model gave about itself. In 32 recorded runs the check slot was empty in 24.

**Skills absorbing principles.** You stated the mechanism as Principle 35: "Abstract Principle → GAP → Domain-Specific Check". Three rules really became self-verifying procedures. But the three skills usually cited were imported from an earlier project, their metadata was added to 31 skills in one commit, and the one worked chain was deleted in February.

### Karant

*Last commit 27 Sep 2026. Notes: R5 to R7. There is one Karant repository on your account. "Empire", "court" and "committee" appear in no branch of it. The "three-layer metaphysics" and the "business DSL" as ChatGPT described them were not found either.*

**The shared language** (`CONTEXT.md`, 4,298 lines, about 250 terms). Each entry carries its definition, its provenance (borrowed from a named field, or coined), where it departs from the borrowed meaning, where it is realised in code, and what to avoid. The rule: "never borrow a word and redefine it". Some entries say how they could fail: "Find an artifact whose four properties split… and the term is wrong, not merely inconvenient."

**Change, in three strata that are never merged:**
- **Occurrence:** "Something that happened. Most are never recorded."
- **Event, or record:** "an event is the record, not the happening"; "corrected by adding, never by editing".
- **Projection:** "Every live surface is `project(record)`"; "a fact may never be CONCLUDED from a projection".

**Standing and occurring** (line 3512). What a stored row is *about*: "a standing commitment (vocabulary, law, a role, a clearance) or a completed happening". Which it is decides who may write it, how often it changes, how it is read and how long it lives. Borrowed from formal ontology, with your correction that a row persists even when it records a happening.

**Truth.** A statement is established when it came from a command that could fail, the instrument has been seen failing on a planted defect ("A check never seen failing is not a check"), the reach was declared before looking, and the claim stays inside the evidence's span or the warrant is written. Unknown is never rounded: "absent and zero stay different facts".

**Loops.** The **reconciliation loop** is "the genus of every standing loop": observe actual against desired "for ONE NAMED INVARIANT". "One loop per invariant, never a mega-loop." Six kinds, typed by what they defend: heal, fix, acquire, calibrate, learn, dispatch. "Their relation is GOVERNANCE, not nesting." *Calibrate* "underwrites every oracle the others trust". *Learn* is "the one loop licensed to rewrite the others' setpoints", and its oracle is you.

**Oracle:** "What pronounces an output right or wrong — the thing a loop needs before it can CLOSE." The rule: mechanise every oracle that can be mechanised; route the rest to the cheapest sufficient human.

**Two algebras.** *Substrate algebra*: the operations a substrate permits and refuses define what can be expressed on it. *Resource algebra*: a cheaper substitution (premium model to cheap, model to code) is legal only if a certificate says the quality invariant survives it.

**The institution** is incorporation under one sovereign. **Agenthood** is earned: granted by charter, requiring registration to have standing, holding licences that are scoped and expiring, bearing liability, ending in dissolution. A thing earns it only if it needs autonomy, longevity or concurrency; "otherwise it stays a function". The **authorizer** computes what an actor may do at the point of use. The **amanuensis** is the hand that executes an act in a principal's name and has no ruling judgment of its own. Five **authority patterns** say who decides.

**PALAD.** A unit is "the span of work that one acceptance ranges over". Eight states, each needing named durable evidence. A partial refusal splits the unit. "Silence is never approval." Protocol files never name tooling; a separate binding does.

**The assumption register** (`docs/agents/assumption-types.md`): twelve typed tacit assumptions, each with a one-line check and the incidents it came from (section 9).

**Enforcement grade:** structural (code refuses the wrong path), gradient (the wrong path is uphill), evidential (the act leaves an auditable row), habitual (only convention).

**Its own audit.** One session recorded "eleven confirmed violations across nine distinct pre-existing rules", eight held only by habit. "Prose describing determinism is not determinism." "Habitual is not a status, it is debt." A builder can write a verdict under the verifier's name, because the field is free text. The tripwire evaluator was never built.

### Org Brain

*Notes: R8.*

No ontology is declared, but code written between 19 and 21 December enforces a consistent one:
1. Author and judge are different parties in a bounded loop.
2. A judgment is not a decision.
3. Authority originates in people, is a dated record, can be lent but never enlarged.
4. A controlled action has a type and occurrences; its effect is confirmed separately.
5. The claimant never settles its own claim (a database constraint).
6. Unknown is a value.
7. Records are appended; state is a projection.

**What it cannot express:** claims in general (they are free text); a promise an actor accepts; mandates by subject matter; reasoning state; signals. There are five verdict vocabularies and three databases with no shared identifiers. System 2, Thinking Toolbox, signal layer, tripwire and BYOS exist only in conversation. Jev is a named kind of judge with no client code.

**Its sharpest gap:** the principled layer stops where the phase agents' work stops. A platform agent's acts on the bus are unrecorded, and closing a work item is a self-claim.

## 3. The three perspectives compared

| | ss-automation | Karant | Org Brain |
|---|---|---|---|
| Asks | What kinds of thing is this reasoning about? | What happened, who says so, and may they? | What must the database refuse? |
| Unit | A reasoning cycle | Work under one acceptance | A step ending at a gate |
| Truth | Evidence layers, self-assessed | Instruments seen to fail | A verdict by a different party |
| Authority | Absent | One sovereign; charters, licences | People, dated records, lending |
| Held by | A model reading YAML | Mostly prose; some hooks and scripts | Constraints, triggers, one command path |
| Has | An object model | Epistemics, institution, instruments | Enforcement |
| Lacks | Individuals, time, actors, any executor | Typed claim, evidence, verdict; plural authority | A statement of what it rests on |

They are complementary, as you suspected. They are also by one author, so their agreement is weaker evidence than three independent designs would be.

## 4. Same thing, different names; same name, different things

### Claimed equivalences, after critique

| Claim | Verdict | What separates them |
|---|---|---|
| State is derived from records (Karant's projection law; Org Brain's "state is a projection") | **Holds** | — |
| Permission is computed when used (authorizer; `mayDecide`) | **Holds** | — |
| Meaning is separate from the mechanism that executes it (DSLP pattern and backend; PALAD protocol and binding) | **Holds** | — |
| A rule climbs from prose to code (Principle 35; enforcement grade; Org Brain's decision records with a mechanism and grade) | **Holds** | — |
| The judge is not the doer (verifier; graders; Intelligent Unit) | **Holds** | — |
| A grader's verdict, an acceptance and an authorisation are one thing | **False** | A verdict can be wrong and needs no authority. An acceptance closes a transaction, looking back. An authorisation permits a future act. Org Brain's own rule 2 already says so. |
| The reconciliation loop and the grade-refine loop are one thing | **Stretched** | One maintains an invariant indefinitely. The other pursues a goal in bounded attempts. |
| Substrate algebra equals the command registry | **False** | What the substrate *can* do against what an actor *may* do. Bypass lives in the gap: one `agentctl` command marks items done by direct update. |
| The amanuensis equals the acted-for record | **Type error** | A role against a record. The record also covers a delegate deciding under a grant, and refusals. |
| The Thinking Tuple's check slot is acceptance | **False** | It is self-assessed, with no second party. |

### Names that hide different things

| Word | Meanings that must stay apart |
|---|---|
| Invariant | A condition that must *stay* true; a goal that must *become* true |
| Identity | Sameness of one thing over time; similarity of two things; an actor's credentials |
| Event | The happening; the record of it; a message on a bus |
| Gradient | Sameness of outcome across attempts; change in reasoning state; a numeric derivative |
| Oracle | In Karant: what pronounces right or wrong. In your recent messages: the thing that builds context. |
| Obligation | In Karant: what the prompt asked for, quoted. In Org Brain: a duty owed before a gate. |
| Decision | Judgment, verdict, decision, approval, authorisation |
| Check | Can it be done? May this actor do it? Did it achieve the goal? Is this claim supported? Is it progressing? Does the guard still hold? |
| Role | Three senses in Karant alone |
| Agent | Platform, phase, delegate, sub; and in ss-automation, "an activation pattern" |

## 5. What I propose: distinctions, rules, hypotheses

Published experience points one way. Foundational ontologies paid off where many independent parties shared a small core abstracted from systems that already worked. The useful advice: **adopt distinctions, not ontologies, and name the check that enforces each one.**

### Tier 1: six distinctions to adopt

These are conventions. No experiment could refute them, and adopting them costs only discipline.

| # | Distinction | Source | What it prevents |
|---|---|---|---|
| D1 | **Happening, record, projection.** Unknown and absent are values. | Recovered (Karant) | Concluding a fact from a view; treating "nothing found" as "nothing there" |
| D2 | **Act, basis, mode** are three separate things about any statement (below). | Established, repaired by a critic | A claim passing as an observation |
| D3 | **Can and may.** What the substrate permits against what an actor is authorised to do. | Recovered (substrate algebra, authorizer) | Gates that can be walked around |
| D4 | **Maintain and achieve.** A standing loop defends an invariant; a bounded loop pursues a goal. | Established (safety and liveness); recovered | "Invariant" meaning two things; a loop with no end |
| D5 | **Two routes to "established".** By evidence: an instrument that could fail and has been seen to. By declaration: an act by someone holding the power. | Recovered (Karant) and established | Truth collapsing into approval, or approval into truth |
| D6 | **Meaning and mechanism.** What an operation is, apart from whether code, a small model, a large model, a sub-agent or a person carries it out. | Recovered, twice | Rewriting the system when a cheaper mechanism appears |

**D2 in full.** My first draft put six "forces" in one list. A critic showed that mixes three axes:

| Axis | Values | Who sets it |
|---|---|---|
| Act | Claim, request, take, decline, retract, declare | The actor |
| Basis | Observed, told, assumed | **The instrument, never the actor** |
| Mode | Asserted, supposed | The actor |

A verdict, an acceptance and an authorisation are three further types, not acts on this list. The middle row is the point. If an actor may label its own statement "observed", the false-"done" failure returns. A claim is not nothing, either: it makes the claimant answerable.

**D5's root.** Authority cannot rest on something that itself needs establishing, so it must bottom out in a named founding record: your charter as owner. Evidence bottoms out in a planted defect the instrument was seen to catch.

### Tier 2: six rules worth making structural

| # | Rule | Its check | Today |
|---|---|---|---|
| R1 | The one who accepts is not the one who performs. A refusal carries a reason. Silence is not acceptance. | A database constraint | Enforced for obligations and gates. **Not for platform agents' work.** |
| R2 | Every state-changing verb is a declared operation: guard, effect, the observation that proves it. | Generated from the declaration; a test fails on drift | `ob` has most of it. `agentctl` has none. |
| R3 | Authority is computed at use, from scoped and expiring licences, through a recorded hand. | `mayDecide`; key scope | Computed for phase agents. Every platform agent's key carries your full reach. |
| R4 | Work that is taken carries a due date and an acceptance criterion. | Required fields at claim | A claim with a lease exists. No due date, no criterion. |
| R5 | **A loop's target is not the performer's to change.** Changing a goal or how success is measured needs whoever set it and whoever was promised it. | Refuse the change without both | Nothing. In January a loop could move its own goalposts. |
| R6 | Every rule records its grade, and a grade above habitual is earned by a check seen to fail on the original incident. | Grade computed from a red run | Decision records carry a grade. Nothing computes it. |

R1 to R3 are last night's plan stated as rules. R4 to R6 are new.

**Two limits from published work.** A prohibition can be made impossible. An obligation to act cannot; it can only be detected at its deadline. So R4 can never be as strong as R1 on its own. It can be strengthened three ways: turn the deadline into a gate, attach a default action, or attach a consequence. And a goal with no deadline can be confirmed but never refuted, so every goal carries a bound.

### Tier 3: six hypotheses to test

Each is a claim about behaviour. Both earlier projects recorded such claims staying prose.

| # | Hypothesis | Evidence so far |
|---|---|---|
| H1 | Commands can be classified by act, and the class tells you what a command must declare. | **Against.** Of 76 real verbs, half fit one class, a quarter are two at once, a quarter fit none (section 7). |
| H2 | One acceptance record fits every kind of work. | **Against as stated.** The "take" step is real for bus items only (section 7). A one-week test is in section 12. |
| H3 | A ledger of attempts plus typed assumptions lets code diagnose most repeated failures. | None. Design in section 9. |
| H4 | Reasoning operations can be held to typed boundaries by code. | None. January's attempt enforced nothing. |
| H5 | A small judgment model is reliable in seven specific slots. | None. No Jev call has been made. |
| H6 | Authority can loosen safely on recorded evidence. | **The rule as you wrote it is forgeable** (section 10). |

## 6. Your table, sorted

You listed twenty-one components and asked me to challenge the table. I first wrote that they collapse to seven with "nothing lost". A critic called that the sentence most likely to be wrong, and it was.

| Your rows | What they are |
|---|---|
| Ontology; semantic space | D1 and D2, plus the glossary's entry format. Not a type system. |
| Syntax and DSL; CLI; state-transition system | R2. One thing seen three ways. |
| Evidence | D1, D2 and D5 |
| Harness | Whatever makes a rule structural (R6). Not a component. |
| Institutional ontology | R3, plus charter and liability |
| Scheduler | A choice of mechanism (D6): which body runs it |
| Signals; event bus | Records plus rules. Designed in Karant; the evaluator was never built. |
| Principles; meta-skills; domain skills | R6: a rule climbing its grades |
| JEV | One mechanism for a judgment (D6), in the slots of section 10 |
| Thinking Tuple | The description of one unit of work as the performer sees it. Not a state machine. |
| Feedback-loop taxonomy; gradient and evaluation | D4 and R5, plus H3 |
| Thinking Toolbox; System 2 | H4. The least settled part. |
| Oracle, in your sense of context builder | A selection of standing records for one unit. It needs another name. |

**What is lost by sorting them this way:** the picture of one system in which everything derives from one root. The sources do not support that picture.

## 7. From meaning to execution

**Your idea.** A command is a verb and an object with declared meaning; the system lists the valid next actions; something selects among them.

**What holds.** R2. `ob` commands already declare sixteen fields and are run through one path. Adding the source state, the destination state and the event emitted is a small step. Start with state-changing `agentctl` verbs, which declare nothing.

**What does not hold yet: act classes (H1).** I proposed six classes that would settle what each command must declare. A critic classified all 76 verbs in `ob` and `agentctl`:

| Result | Share |
|---|---|
| Fit one class cleanly | 50% |
| Two classes at once (closing a work item is a claim and an operation) | 26% |
| Fit none (withdrawing something; heartbeats) | 24% |

The counts are approximate. A scheme that misses half is not a foundation. The repair to try: classify *acts*, let a command be a bundle of acts, and add the missing act of withdrawing.

**What does not hold yet: one transaction for all work (H2).** I claimed one small state machine (request, take, perform, claim, accept) fits every kind of work. Checked against seven real cases, the "take" step is a fiction in six: a gate decision, a step run, a grading loop, an obligation, a merge, an experiment. It is real for bus work items, where claiming with a lease already does it. The five steps also lose retries and caps, three parallel graders, "revise" as a third outcome, waived and expired states, and the receipt after a merge.

What survives is R1, which is three rules and not a state machine.

**DSLP generalises through its three levels.** A *language* describes one kind of subject: its states, its operations, its checks. A *spec* is one unit's statement of desired state. *Operations* act on it. The verification file is the part to reuse first: last night's table of eight kinds of claim, each with its minimum evidence, is that file under another name.

**"Hugo, review Ivy's pull request and merge it if it passes"** reads as one action. It is an observation (the review), a claim (it passes), a declaration (the merge is authorised), an operation (the merge) and a receipt (it is live). "Passes" is undefined until someone names the criterion, and whether Hugo may authorise the merge is a separate question from whether he can perform it.

## 8. From principle to capability

**The ladder is your enforcement grade.** A principle starts as prose. A skill makes the right path easier: the gradient grade. A check that leaves a row is evidential. An interlock is structural.

**What a skill may absorb.** How to do something well. Not authority, spending, irreversible acts or the independence of a checker, because a skill is text a model may ignore.

**The principle record (R6).** The incident it came from; its grade; its mechanism; a fixture that must fail when the rule is broken; a condition for retiring it. Org Brain's decision records carry three of these. Karant's evaluations build must-fail fixtures from dated incidents. Neither joins them.

**The weak point, from a critic.** If a skill writes the fixture, the fixture can stay prose too. So the grade is not declared. It is computed: the check is run against the commit where the incident happened, and it must go red.

**A meta-skill, honestly sized.** Given a principle and its incident, it produces the procedure, the fixture and the check. ss-automation's Skill Builder does none of this.

## 9. Reasoning and its loops

This is the part you care most about and the part with the least evidence. My first draft answered it with a slogan. This version is a design to test.

### Two kinds of loop, and their governance

*Recovered from your own text.* Loops are typed by what they defend, and they relate by governance, not nesting. Mapping your loop taxonomy onto that:

| Your loop | What it is | Whose it is |
|---|---|---|
| Retrying | A move inside one achieving loop: vary execution | The performer |
| Initial-sensitive | A move inside it: revise a premise | The performer, on record |
| Branching | A move inside it: change the plan | The performer, within what was agreed |
| Synchronise | A separate loop: *calibrate*, "instruments tell the truth" | Not the performer |
| Meta-loop | A separate loop: *learn*, the one "licensed to rewrite the others' setpoints" | You |

**The order is yours, not mine.** My draft put branching before revising premises. Your January order is better supported: a premise check is cheaper than a new plan, a false premise is carried into every branch, and Karant's incident history is mostly false premises. I had reordered it without saying so.

**It is not a strict ladder.** Premises and goals are separate axes, and published sources give two to four levels, never five.

### A monitoring channel (H3)

Two ordinary records per unit, written as work proceeds:
- **An attempt ledger:** what was tried, which check failed, the error in normalised form.
- **An assumption register:** each premise the unit rests on, tagged with its type and the observation that would falsify it.

### Diagnosis, mostly by code (H3)

*Proposed by a critic.*

| What the ledger shows | Diagnosis |
|---|---|
| Same check fails, same error, execution unchanged | Retry is spent; nothing was varied |
| Execution varied; same failing check and error | The problem is a premise |
| A registered assumption's falsifier has been observed | Revise that premise |
| All registered assumptions checked and holding; several plans failed | The goal needs its asker |
| The oracle fails its own canary, or two oracles disagree | The measure needs its owner |
| Budget spent | Stop |

### Premise decomposition

Published work names the problem: when a prediction fails, logic alone does not say which assumption to blame. There is no general solution, only mechanisms: record what each conclusion rested on, and test the cheapest suspect first.

You built the first half. Karant's register types twelve tacit assumptions:

| Type | The hidden assumption | Its check |
|---|---|---|
| Mechanism semantics | This primitive behaves as I believe | Quote the doc or run the probe; never recall |
| Span transfer | Evidence at boundary A holds at boundary B | Name both ends of what actually ran |
| Level transfer | What holds of the class holds of this member | Name the unit measured and the unit claimed |
| Projection as witness | The rendering reports the fact | Did I read the substrate, or a view of it? |
| Reach | I looked where I expected, so it is absent | A reach not taken is unknown, never clean |
| Instrument liveness | My check is capable of failing | Has it ever gone red? |
| Persistence | What I established is still true | What could have changed it since? |
| Default semantics | A blank means what I assume | Say what the blank does |
| Determinism | This selection returns the same row every run | Is there a tiebreak? |
| Authority | This control governs this action | Who actually decides, and what reads it? |
| Attribution | This work or failure is mine, or theirs | What evidence assigns it? |
| Subject drift | The set a check watches is the set it should watch | Is the set declared, or derived? |

**Two limits.** The register types the warrants behind a "done" claim, not the premises of a task, so it needs extending before it serves diagnosis. And in its own blind test it caught 2 of 5. A critic judges about eight of the twelve could have a mechanical falsifier.

### Typed boundaries for reasoning operations (H4)

*Proposed by a critic, replacing my five-row table.*

| Operation | Requires | Emits | Refused if | Judged by |
|---|---|---|---|---|
| Observe | An instrument and a declared reach | An observation with raw output | No output attached; instrument never seen red | Code |
| Trace | One or more failure observations | Supposed causal links, each citing observations | A link cites nothing | Code |
| Hypothesise | A failure or a trace | A supposition, its falsifier and the cost to check | Falsifier empty | Code |
| Validate | A supposition and its falsifier | A standing, citing an observation made afterwards | Evidence predates the hypothesis | Code, as the hypothesis ledger already does |
| Revise | A refuted assumption | A superseding assumption; dependants reopened | The old record was edited | Code |
| Decide | Two or more options with evidence | A choice with reason and reversal condition | Beyond the actor's licence | The authorizer |
| Reframe | A record of exhausted assumptions and plans | A new representation, and proof the acceptance criterion is unchanged | The criterion differs | The one who asked |

This types what goes in and what comes out, and leaves the thinking alone. Missing from it: choosing which operation comes next, which January also lacked. The diagnosis table is the first attempt at that.

### Who judges progress

My draft said "an independent signal says there is no progress" and named no one. That moves self-judgment; it does not remove it. Each unit names its progress judge when it is created. Where a real measure exists (grader scores, a count of open findings) the judge is code. Where none exists, it is a party other than the performer.

**"Gradient"** is a metaphor here unless there is a number. The accurate published ideas are a progress measure, the value of further computation, and an aspiration level. Nothing here is convex.

### How a loop ends

In exactly one of four ways: the oracle says the target is met; the named judge says there is no progress; a budget tripwire fires; the next move needs an authority the loop does not hold.

### On "System 1 and System 2"

The criticism of that framing in psychology is serious. The sounder base is the split between doing a task and monitoring and controlling the doing, which is what the two channels above are. One critic thought my objection partly unfair to you, since you use the phrase as shorthand, and that is a fair reading.

## 10. Coordination and governance

### Four routings

| Routing | Question | Mechanism |
|---|---|---|
| Semantic | What kind of act, on what kind of subject? | A lookup, once operations are declared (R2) |
| Reasoning | Which part of the loop must change? | The diagnosis table, with a judgment for the residue |
| Institutional | Who may decide or accept? | The authorizer (R3) |
| Computational | Which body runs it, at what cost? | Resource algebra and a scheduler |

Three of the four are lookups. An orchestrator that reasons about all four pays for three of them needlessly.

### Where a small judgment model actually fits (H5)

*Listed by a critic, who called my treatment of Jev "right about orchestration, lazy about everything else".* Seven slots where a judgment cannot be code, is cheap and frequent, and has a safe default:

| Judgment | Safe default |
|---|---|
| Is this free text an observation or a claim? | A claim |
| Does the claim stay inside its evidence's span? | No: a warrant is required |
| What act is an undeclared request? | The most restrictive |
| Does the claim address the stated acceptance criterion? | No: send to the one who accepts |
| Is this the same failure as the last attempt? | The same: escalate |
| Which assumption type does this failure contradict? | Unknown: cheapest check first |
| Did the person's edit change the substance? | It changed: do not loosen |

Each default errs toward caution, so a wrong or missing answer can only make the outcome safer. Karant already holds an unrun experiment for this (`exp006-jev-lanes.mjs`), blocked on a key.

### Signals

Designed in Karant, unbuilt. An occurrence is noticed by a watch, which is coupled (woken by the emitter) or uncoupled (on its own clock, kept on purpose as an audit). It becomes an event only if its kind is in a budgeted vocabulary. A rule folds events into a notification. A tripwire is such a rule, armed in advance. Org Brain's bus has the transport and free-text kinds; it lacks the rules.

### Authority: the rule that fails as written (H6)

Your rule: an authority pattern loosens "only on recorded evidence that the person changed nothing". A critic rates it the governance rule most likely to fail:
- A platform agent acts through your key, so the hand that proposes can write the approval.
- An approval you did not change cannot be told from one you did not read.
- Agents choose what reaches the gate, how units are split, and which kind of decision it is.

**What it needs before it is safe:** an approval channel no agent holds; the kind of each decision fixed by you, not by the agent; known-bad proposals planted to test the check; automatic tightening when an audit fails.

### Liability

Your sources say an agent "bears liability (blast radius traced to the charter)". My draft dropped it. It should stay, as three fields on a charter: the accountable person, a bound on what the agent can affect, and the trigger for revocation.

### Your attention

More acts now need a person entitled to declare. Without a measure, the bottleneck returns. The measure: your minutes per accepted unit, and the count of requests that reached you and blocked nothing.

### What Org Brain keeps, and what change costs

| | Mechanism |
|---|---|
| Keep | Control record, acted-for record and obligation; `mayDecide`; append-only with projection; the hypothesis ledger; the stop policy; the command registry; the glossary lint |
| Reinterpret | Platform agents' roles as charters; the judge ladder as oracle routing |
| Separate | Verdict from acceptance from authorisation; guard from goal; occurrence from event from message |

My draft said "none of this needs a rewrite". A critic priced it, as its own estimates:

| Change | As a mapping or view | Fully merged |
|---|---|---|
| Five verdict vocabularies | 1–2 agent-days | 5–8, and it invalidates grader calibration |
| The decision stores | 2–3 | 8–15 |
| Identifiers across three databases | — | 5–10; no mechanism designed |
| Free-text "done" | — | 8–12, plus 14 days record-only |

So: mappings are cheap; merging is 25 to 45 agent-days. "Account keys as licences" is also more than a rename: scoped grants exist today only for delegate agents.

## 11. Where I disagree with you, and where the critics disagree with me

### With you

1. **Five ontologies in a stack.** Business and institutional are not further ontologies; they are vocabulary and rules over the same distinctions. "Information" is not a layer: being *about* something cuts across all of them. Your hierarchy also mixes two orderings, what depends on what and what is more general.
2. **The eleven primitives as a foundation.** Four are reducible, the central one is mis-specified, and individuals, time and actors are absent. Keep the list as a checklist.
3. **"Not everything needs an experiment."** Right for distinctions (Tier 1). Wrong for mechanisms (Tier 3). I apply the same test to myself: everything in Tier 3 is unproven, and two items already have evidence against them.
4. **The Newton analogy.** A law of motion holds whether or not anyone enforces it. A rule for agents holds only at its grade. The test of this foundation is how many rules became structural.
5. **Jev as the orchestrator.** Three of the four routings are lookups. Jev belongs in the seven slots.
6. **Formalising the inside of thinking.** January did not fail from too much formality. It failed because nothing enforced the form: the check slot was empty in 24 of 32 runs. Type what can be enforced.
7. **"Oracle" for the context builder.** Karant ratified that word for something else.

### With me

- "A good map of the sources, a weak foundation": all three.
- "By its own second discipline all seven commitments are habitual."
- I presented the agreement of three designs by one author as if they were independent.
- I labelled ideas "established" when the source was established and my use of it was not.
- I wrote that commitment was "the one piece none of them has". The bus already has its mechanism; the gap is a due date and a criterion (R4). Org Brain's glossary bans the word only as a synonym for obligation.

## 12. What changes, and how to test it

### What this adds to last night's plan

The first two weeks stand: a finish check, record-only then enforced; clearing the dead queues; your attention capped by rule. Three additions:

1. **A due date and an acceptance criterion when work is taken** (R4).
2. **A rule on who may change a loop's target** (R5).
3. **A principle record whose grade is computed, not declared** (R6).

And one change of wording: the glossary gains entries, in Karant's entry format, for the six distinctions, and for charter, licence and oracle, which it does not have today.

### The one-week test

*Proposed by a critic.* Build one acceptance record with one constraint (R1), record-only, and attach it to two kinds of work: closing a bus work item, and confirming a merge. If the second kind needs states the first did not, "the same for every kind of work" is false, and H2 is settled in a week for the price of one table.

### Four ways to organise a foundation

| | Spine | Strong at | Weak at |
|---|---|---|---|
| A | An ontology stack with a type system | Expressiveness | Enforcement; this is January again |
| B | A state machine per kind of work, with a judgment choosing transitions | Determinism | Claims against facts; authority |
| C | One log of acts; all state projected | Audit, replay | Cost of change |
| D | A few enforced rules, with distinctions as glossary discipline | Small enough to enforce | Says little about the inside of the work |

I recommend D. It is the least exciting and the only one your own audit says would hold.

### Candidate goals

| Goal | Exercises | Weakness |
|---|---|---|
| **Earned autonomy.** The platform's own change process runs under R1 to R6, and each kind of decision loosens only under the safeguards of section 10. | Governance | Can be passed with easy work; tests no reasoning |
| **One hard build that must escalate.** A task chosen so the loop has to move from retry to premise to plan to asking. | Reasoning (H3, H4) | Narrow; tests no governance |
| **One client phase, truthfully finished.** | D1, D2, R1 | Little pressure on authority |
| **A second organisation.** | R3 | Forces plural authority, which none of the three projects has modelled |

A critic's advice, which I take: **merge the first two.** Run the platform's own changes under the rules, and include hard tasks seeded to force escalation, so the same stretch of work tests both halves. Measured by: false "done" among audited units, your minutes per accepted unit, and planted defects caught.

You said the goal should follow from the foundation. This is a recommendation to discuss.

## 13. Independent critique, in brief

| Critic | Verdict | Most important finding |
|---|---|---|
| Philosophy and formal semantics | "A good map of the sources, a weak foundation." Nothing fatal unless built as written. | The forces table mixed three axes, and "observed" must never be self-labelled |
| Architecture and engineering | "A good literature recovery, a weak engineering foundation. Three of the seven do work; four are vocabulary." | Act classes fit half the real verbs; "take" is a fiction in six of seven cases |
| Reasoning and governance | "The governance half is a real synthesis with two holes that matter. The reasoning half deflects." | The loosening rule is forgeable; diagnosis can be mostly code |

**The idea all three left standing:** judge is not doer, extended to platform agents.

**The idea one called new:** what a loop may change is tied to whose it is to change (R5).

## 14. Still missing

No version of this foundation yet supplies:
- **Individuals.** Who owes a commitment: the session, the role, or the model? Karant's *assignment* ("this BODY plays this ROLE under this contract, for this span") answers it and is recorded as unrealised.
- **Time.** When something happened against when it was recorded.
- **Absence.** The conditions under which "nothing found" licenses a conclusion.
- **Conflict.** Which of two contradicting declarations wins.
- **Composition.** How units nest. PALAD says how a unit splits and "deliberately says nothing about how one is first carved".
- **Causation.** Karant avoids "cause" in favour of "trigger".
- **Plural authority.** Everything recovered assumes one sovereign.

## 15. Sources and limits

**Notes**, in `/tmp/claude-0/s/394193438995/scratchpad/foundation/`: R1 (ss-automation ontology and kernel), R2 (semantic language), R3 (skills and principles), R4 (metacognition and loops), R5 and R6 (Karant's shared language), R7 (Karant's instruments), R8 (Org Brain's implicit ontology), R9 (published frameworks), C1 to C3 (the critiques). The folder can be cleared by a restart; say if you want them kept in the repository.

**Limits.**
- Each reader lists what it did not read. Unread: about half of the kernel schema; most command bodies; many Karant skill bodies; Karant's GitHub issues; many Org Brain tables beyond their names.
- The published literature was written from knowledge without web checks. Uncertain details are marked in R9.
- The verb classification, the seven-case check of the transaction and the cost estimates are one critic's work, approximate, and not re-verified.
- Corrections to earlier messages in this conversation: Karant does have a DSL in code (`src/lib/dsl/`, about 1,000 lines, barely used at run time); the "DR CLI" document describes a different repository; DSLP's guide cites figures (a 97% match, 40% saved) that come from an imported case study.
- Everything labelled proposed is untested.
