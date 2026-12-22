# Org Brain foundations: recovery and synthesis

Research report, 22 Dec 2026. Nothing in it has been built or changed. It is written to be discussed, not executed.

**How it was made.** Nine readers each studied one body of source material in depth: four on ss-automation, three on Karant, one on Org Brain, one on the established literature. I read the core of Karant's shared language myself. I wrote the synthesis; three independent critics then attacked it, and their findings are in section 13. Every reader's full notes, with file paths and line numbers, are listed in section 14.

**Three labels are used throughout.** *Recovered* means it is in your repositories, with a path. *Established* means it comes from published work by others. *Proposed* means it is my synthesis and has no evidence behind it yet.

## 1. The short version

**You already wrote most of this foundation, in Karant, in September.** It is more precise than the version ChatGPT reconstructed from memory. The work now is to name its small core, add the one piece all three projects lack, and decide what holds it in place.

**The three projects are three halves of one thing.**

| Project | What it has | What it lacks |
|---|---|---|
| ss-automation (Jan 2026) | An object model for what can be talked about, and a loop of goal, action, check, revision | Individuals, time, actors, authority. Nothing executed it: no code ever read the schema. |
| Karant (Aug–Sep 2026) | The epistemics (what makes a statement established), the institution (who may act), and working instruments built from dated incidents | Typed objects for claim, evidence and verdict. Plural authority. By its own audit most rules are still prose. |
| Org Brain (Nov–Dec 2026) | The enforcement machinery: append-only records, a record of who acted for whom, a database rule that a claimant cannot settle its own claim | Any statement of what it is built on. And it does not yet govern the platform agents who build it. |

**The one piece none of them has is commitment.** None can express a promise that one actor makes and another accepts. Karant's organisation layer is a theory of control and accountability. Org Brain's glossary lists "commitment" under words to avoid. Published work settled this decades ago (section 5, foundation 5), and it is what turns a queue of tasks into an organisation.

**My candidate core is seven commitments, not twenty-one components.** Section 5 states them. Section 6 shows which rows of your table collapse into which.

**Where I disagree with you** is section 11. Briefly: I would not stack five ontologies; the eleven primitives are not a foundation; and "adopt without experiment" is right for distinctions and wrong for mechanisms.

## 2. What was recovered, project by project

### ss-automation

*Documents and prompts, last changed 1 Feb 2026. Notes: R1 to R4.*

**The eleven primitives** (`docs/adr/011-eleven-primitive-ontology.md`). The record asserts they are irreducible and never tests it. Tested:
- **Irreducible:** entity, relation, function, one of state or event, and the role of context.
- **Reducible:** property (a relation to a value), process (ordered actions), identity (an equivalence computed by a function), modality (a context plus assumptions).
- **Mis-specified:** "entity" is a kind, not an individual; it has no identifier. "Property" and "state" have no subject. "Identity" there means similarity, from the "is this the same button?" case.
- **Missing:** individuals, time, an actor with a principal, goal, authority, commitment, resource, claim, cause.

So it describes one agent reasoning about kinds of things. It has no place for a particular task or a particular actor.

**The Thinking Tuple.** Three versions coexist, with five or six slots. The slot called "Invariant" is defined in your glossary as the success criterion, a goal that must *become* true (`.claude/kernel/glossary.yaml:440-453`). The same schema elsewhere uses "invariant" for something that must hold throughout. The tuple mixes world facts with the agent's working beliefs, unmarked.

**DSLP.** Five layers from a sentence to an artifact; every transformation is done by a model reading a document. Its strongest ideas:
- **Language, spec, operation** (`.claude/domain_packs/registry.yaml:3-12`): a language defines vocabulary; a spec is one statement of desired state written in it; a command operates on a spec.
- **A verification file per domain** (`web-motion/verification.yaml`): weighted checks, tolerances, how to capture the evidence.

**The feedback-loop taxonomy** (`docs/FEEDBACK_LOOP_TAXONOMY.md`). Its strongest idea, and the strongest in the repository: a loop is defined by what it changes and what it holds fixed. Escalating means releasing the next fixed thing. It cites Argyris and Schön.

**Two generations never joined.** The taxonomy and thinking commands (December) and the tuple, `/run` and gradient (late January) share no vocabulary. When `/run` is stuck it stops; it never escalates. "Gradient" means two different things in the two.

**Execution.** What ran was five string lists, a routing table, and a stop rule made of four yes/no answers the model gives about itself. In 32 recorded runs the check slot was empty in 24, and 19 ended "converged", meaning the model said it had stopped learning.

**Skills absorbing principles.** You stated the mechanism as Principle 35: "Abstract Principle → GAP → Domain-Specific Check". Three rules really became self-verifying procedures. But the three skills usually cited as examples were imported from an earlier project, their metadata was added to 31 skills in one commit, and the one worked chain of principle to rule was deleted in February.

### Karant

*Last commit 27 Sep 2026. Notes: R5 to R7. There is one Karant repository on your account; "empire", "court" and "committee" appear in no branch of it.*

**The shared language** (`CONTEXT.md`, 4,298 lines, about 250 terms). Each entry carries its definition, its provenance (borrowed from a named field, or coined), where it departs from the borrowed meaning, where it is realised in code, and what words to avoid. The governing rule: "never borrow a word and redefine it". Some entries state how they could fail: "Find an artifact whose four properties split… and the term is wrong, not merely inconvenient."

**Its model of change is three strata that are never merged:**
- **Occurrence:** "Something that happened. Most are never recorded."
- **Event, or record:** "an event is the record, not the happening"; "corrected by adding, never by editing".
- **Projection:** "Every live surface is `project(record)`"; "a fact may never be CONCLUDED from a projection".

**Standing and occurring** (line 3512), borrowed from formal ontology's continuant and occurrent, with your own correction: classify what a stored row is *about*. A row persists even when it records a happening. Which kind it is decides four things at once: who may write it, how often it changes, how it is read, and how long it lives.

**Its model of truth.** A statement is established when it came from a command that could fail; the instrument has been seen failing on a planted defect ("A check never seen failing is not a check"); the reach was declared before looking; and the claim stays within the evidence's span or the warrant is written. Unknown is never rounded to yes or no.

**Its loops.** The **reconciliation loop** is "the genus of every standing loop": observe actual against desired for one named invariant, one loop per invariant. The **oracle** is "what pronounces an output right or wrong — the thing a loop needs before it can close", with the rule: mechanise every oracle that can be mechanised; route the rest to the cheapest sufficient human.

**Its algebras.**
- **Substrate algebra:** the operations a substrate permits and refuses define what can be expressed on it. "Append-only is an algebra with subtraction removed on purpose."
- **Resource algebra:** a cheaper substitution (premium model to cheap, model to code) is legal only if a certificate says the quality invariant survives it.

**Its institution** is incorporation under one sovereign. **Agenthood** is an earned status: granted by charter, requiring registration to have standing, holding licences that are scoped and expiring, bearing liability, ending in dissolution. The test: a thing earns it only if it needs autonomy, longevity or concurrency; "otherwise it stays a function". The **authorizer** computes what an actor may do at the point of use and never stores it on the actor. The **amanuensis** is the hand that executes an act in a principal's name. Five **authority patterns** say who decides; movement between them is "only on recorded evidence that the person changed nothing".

**PALAD**, the acceptance loop. A unit is "the span of work that one acceptance ranges over". Eight states, each needing named durable evidence. "Waiting is not a state, and silence is never approval." Protocol files never name tooling; a separate binding does.

**Enforcement grade:** structural (code refuses the wrong path), gradient (the wrong path is uphill), evidential (the act leaves an auditable row), habitual (only convention). "A rule with no grade recorded is at habitual."

**Its own audit of itself.** One session recorded "eleven confirmed violations across nine distinct pre-existing rules", eight of them held only by habit. "Prose describing determinism is not determinism." "Habitual is not a status, it is debt." About 100 glossary entries carry no grade. The tripwire evaluator was never built. A builder can write a verdict under the verifier's name, because the field is a free string.

### Org Brain

*Notes: R8.*

No ontology is declared, but a consistent one is enforced by code written between 19 and 21 December, each piece after an incident:
1. Author and judge are different parties in a bounded loop.
2. A judgment is not a decision.
3. Authority originates in people, is a dated record, can be lent but never enlarged.
4. A controlled action has a type and occurrences; its effect is confirmed separately.
5. The claimant never settles its own claim.
6. Unknown is a value.
7. Records are appended; state is a projection.

Several are the same propositions as Karant's, reached independently.

**What it cannot express:** claims in general (they are free text); commitments; mandates by subject matter; reasoning state; signals. "Decision" has six stores; there are five verdict vocabularies; three databases share no identifiers. System 2, Thinking Toolbox, signal layer, tripwire and BYOS exist only in conversation. Jev is a named kind of judge with no client code.

**Its sharpest gap:** the principled layer stops where the phase agents' work stops. A platform agent's acts on the bus are unrecorded, and closing a work item is a self-claim.

## 3. The three perspectives compared

| | ss-automation | Karant | Org Brain |
|---|---|---|---|
| Asks | What kinds of thing is this reasoning about? | What happened, who says so, and may they? | What must the database refuse? |
| Unit | A reasoning cycle | A unit of work under one acceptance | A step ending at a gate |
| Truth | Evidence layers, self-assessed | Instruments that have been seen to fail | A verdict by a different party |
| Authority | Absent | One sovereign; charters and licences | People, dated records, lending |
| Held by | A model reading YAML | Mostly prose; a few hooks and scripts | Constraints, triggers, one command path |
| Easy to say | "This command affects the Check slot" | "That is a projection, not a witness" | "This identity may not decide this" |
| Hard to say | "Hugo owes Ivy a review by Friday" | The same sentence | The same sentence |

The last row is the finding. Three different foundations all fail on the same sentence, because all three model control and none models commitment.

## 4. Same thing, different names; same name, different things

### Mechanisms that are one abstraction

| The abstraction | ss-automation | Karant | Org Brain |
|---|---|---|---|
| A unit of work is defined by its acceptance | Check slot | PALAD unit, decider, refusal | Gate; obligation; Intelligent Unit |
| The loop that closes a gap between desired and observed | `/reconcile`; gradient loop | Reconciliation loop | Grade-refine loop; stop policy |
| What pronounces right or wrong | Check; evidence layers | Oracle | Judge ladder; graders |
| A cheaper mechanism is allowed only with proof | — | Resource algebra certificate | Grader calibration |
| Meaning is separate from the mechanism that executes it | DSLP pattern versus backend | PALAD protocol versus binding | — |
| The closed set of things that can be done | Command metadata | Substrate algebra | The `ob` command registry |
| State is derived from records | — | Projection law | "Records appended; state is a projection" |
| An act done in someone's name | — | Amanuensis | Acted-for record |
| Permission computed when used | — | Authorizer | `mayDecide` |
| A rule climbing from prose to code | Principle 35 | Enforcement grade | Decision records with mechanism and grade |
| Proof depends on the kind of claim | `verification.yaml` | Evidence grammar; assumption types | — |
| A loop named by what it may change | Loop taxonomy | Double-loop learning | — |

Three independent designs separating meaning from mechanism, and three reaching "state is a projection", is the strongest evidence in this report that those abstractions are real.

### Names that hide different things

| Word | Meanings that must stay apart |
|---|---|
| Invariant | A condition that must *stay* true, versus a goal that must *become* true. Published work calls these safety and liveness. |
| Identity | Sameness of one thing over time; similarity of two things; an actor's credentials |
| Event | The happening; the record of it; a message on a bus |
| Gradient | Sameness of outcome across attempts; change in reasoning state; a numeric derivative |
| Oracle | In Karant: what pronounces right or wrong. In your recent messages: the thing that builds context. These are different mechanisms. |
| Obligation | In Karant: what the prompt asked for, quoted. In Org Brain: a duty owed before a gate. In published work: an accepted promise. |
| Decision | Judgment, verdict, decision, approval, authorisation. Org Brain has six stores. |
| Check | "Can it be done?", "may this actor do it?", "did it achieve the goal?", "is this claim supported?", "is it progressing?", "does the guard still hold?" |
| Agent | Platform, phase, delegate, sub; and in ss-automation, "an activation pattern" |

### Derived, not primitive

State (records about a subject, folded), process (ordered transitions), property, context (a selection of standing records for one unit), skill, signal (a record plus a rule), task and goal (content held under a force).

## 5. The candidate foundation: seven commitments

### What there is

**1. Standing things and occurrences.** *Recovered (Karant), established (formal ontology).* The world holds things that persist and things that happen. A store holds records about them, and which kind a record is about decides who may write it, how often it changes, how it is read and how long it lives. This is your object-versus-change question, and your September answer to it is the right one: they are two kinds of referent, not two rival views.

**2. Occurrence, record, projection.** *Recovered.* What happened is not what was recorded, and what is displayed is derived from the record. Nothing is concluded from a projection. A change, stated fully, is a record with a subject, a before, an after, an operation, an actor, a time and the evidence for it.

### What is said

**3. Every statement has a force and a content.** *Established (speech-act theory; direction of fit); proposed as the unifying idea here.* A report is meant to fit the world. A request or a commitment is meant to make the world fit it. A declaration does both at once. A force is defined by what it publicly changes in the record, never by what the actor privately believes, which cannot be checked for a model. The same content, "pull request 731 is live", can be:

| Force | Who may | What it does |
|---|---|---|
| Observed | Anyone, by an instrument that could fail | Adds evidence |
| Claimed | Anyone | Adds a claim. Establishes nothing. |
| Requested | Someone entitled to ask | Opens a transaction |
| Committed | The one who will do it | Creates an obligation |
| Declared | Only someone with the power | Changes what is permitted or accepted |
| Supposed | Anyone | Nothing outside reasoning |

"Recommend, verify, authorise, execute" are four forces over one content. The 16 false "done" incidents are one error: a claim treated as an observation. Your "modality" primitive was reaching for this.

One consequence ties this to foundation 7. Software never holds what actually happened; it holds records. So "established" can only mean: accepted, by an oracle or a person entitled to accept. Truth and authority meet at the root.

### What is done

**4. Declared operations and transitions.** *Recovered (substrate algebra, the `ob` registry), established (contracts, state machines).* What can be done is a closed set of operations on kinds of subject. Each declares what must hold first, what it changes, and what observation proves it happened. Two kinds of condition stay separate: guards that must hold throughout, and goals that must come to hold. Published work calls them safety and liveness, and it brings two hard facts:
- A goal with no deadline cannot be checked on any finite run. Give it a deadline and it becomes checkable like a guard. So every goal carries a bound.
- A prohibition can be made impossible. An obligation to act can only be watched. So guards can reach the structural grade; commitments can reach only a deadline with a tripwire.

The glossary can be rich; this set stays small.

**5. The acceptance transaction.** *Established (Winograd and Flores; Dietz); recovered in part (PALAD; Org Brain's obligations); the commitment step is missing everywhere.* A unit of work is one loop between two parties:

request → **commit** → perform → claim → accept or refuse

The one who accepts is not the one who performs. A refusal carries its reason. Silence is not acceptance. This is one small state machine, the same for every kind of work, which is why orchestration can be deterministic while the work inside "perform" stays free.

### How it corrects itself

**6. The reconciliation loop, its oracle, and its levels.** *Recovered (Karant; the loop taxonomy), established (control theory; Argyris).* Every loop compares a target with an observation and acts on the difference. It needs an oracle to close. Loops differ by which part they may change, and changing a higher part needs a higher authority:

| Level | What changes | Held fixed | Who may |
|---|---|---|---|
| Retry | Execution | Plan, premises, goal | The performer |
| Branch | The plan | Premises, goal | The performer, within the contract |
| Revise premises | An assumption | The goal | The performer, on record |
| Re-target | The goal, or how success is measured | — | The one who asked, or the one who accepts |
| Re-rule | The loop's own rules | — | The owner |

The right-hand column is proposed, and it is what stops a loop moving its own goalposts, which your January loop could do.

Two cautions from published work. Its sources give two to four levels, so five is finer than anything established. And your fifth kind, "synchronise", is not a rung on this ladder: reconciling two records that should agree (a spec, a test, the behaviour) is belief revision, and it can be needed at any level.

### Who may

**7. Standing by charter.** *Recovered (Karant; Org Brain's authority records).* Authority starts with people. An actor has standing only by charter. What it may do is lent as scoped, expiring licences and computed when used. It acts as a hand in a principal's name, on record. Each kind of decision names its authority pattern, and a pattern loosens only on recorded evidence that the person changed nothing.

### Two disciplines that hold the seven in place

- **Meaning apart from mechanism.** Every operation is defined by what it means. Whether code, Jev, a model, a sub-agent or a person carries it out is a separate binding, changeable without changing the meaning.
- **Every rule has a grade.** Structural, gradient, evidential or habitual. A foundation here is real to the degree its rules are structural.

## 6. Your table, collapsed

| Your rows | Become |
|---|---|
| Ontology; semantic space | Foundations 1 and 2, plus the glossary's entry format |
| Syntax and DSL; CLI; state-transition system | Foundation 4 |
| Evidence | Foundations 2 and 3 |
| Thinking Tuple | The contract of one unit, seen by the performer (foundation 5) |
| Thinking Toolbox; System 2; feedback-loop taxonomy; gradient and evaluation | Foundation 6 |
| JEV | One binding for an oracle (foundation 6, first discipline) |
| Principles; meta-skills; domain skills | The second discipline: a rule climbing its grades |
| Oracle, in your sense of context builder | A selection of standing records for one unit. Derived, and it needs another name. |
| Signals; event bus | Foundation 2 plus rules |
| Scheduler | A binding choice: which body runs it |
| Harness | Whatever makes a rule structural |
| Institutional ontology | Foundation 7 |

Twenty-one rows become seven commitments and two disciplines. Nothing is lost; several rows were views of one thing.

## 7. From meaning to execution

*Proposed.*

**Act classes decide what a command must declare.** This is your "standing and occurring" move applied to verbs: the class settles the required fields.

| Class | Examples | Must declare |
|---|---|---|
| Observe | check, read, test | Instrument, where it looked, whether it could fail |
| Claim | report, submit | Content, evidence cited |
| Request | assign, ask | The acceptance criterion, who accepts |
| Commit | take, promise | Which request, by when |
| Operate | deploy, merge, write | Guards, effect, the observation that proves it, the licence needed |
| Declare | approve, authorise, accept, refuse, supersede | The power needed, what it makes true |

**DSLP generalises through its three levels, not its five layers.** A *language* describes one kind of subject: its states, its operations, its checks. A *spec* is one unit's contract. *Operations* act on it. A pack's four files become: states, operations, bindings, verification.

**The sentence "Hugo, review Ivy's pull request and merge it if it passes" becomes:**
1. **Meaning fixed:** which pull request; "passes" is undefined until an acceptance criterion is named; who may authorise the merge.
2. **Pattern:** a gated transition, review then merge.
3. **Binding:** Hugo's licence covers review; the merge needs an authorisation Hugo may or may not hold.
4. **Execution:** an observation (the review), a claim (it passes), a declaration (merge authorised), an operation (merge), a receipt (it is live).

The sentence reads as one action. It is five acts under four forces.

## 8. From principle to capability

**The ladder is your enforcement grade.** A principle starts as prose. A skill makes the right path easier, which is the gradient grade. A check that leaves a row is evidential. An interlock is structural.

**What a skill may absorb and what it may not.** How to do something well can live in a skill. Authority, spending, irreversible acts and independence of the checker cannot, because a skill is text a model may ignore.

**What a principle record needs** (*proposed*): the incident it came from; its current grade; its mechanism; a fixture that must fail when it is violated; a condition for retiring it. Org Brain's decision records already carry mechanism, grade and a retirement condition. Karant's evaluations already use must-fail fixtures from dated incidents. Neither joins them.

**A meta-skill, honestly sized.** Given a principle and its incident, produce the procedure, the must-fail fixture and the check. ss-automation's Skill Builder does none of this; it checks file structure.

## 9. Reasoning and its loops

**Two state spaces, joined at two points.** *Established.* What is the case, and what an actor believes, intends or supposes. They meet at two acts: an observation carries the world into reasoning, and a proposal that is authorised and operated carries reasoning into the world.

**Reasoning operations are operations whose subject is reasoning state.** Each is defined by what it may add and what it must not touch. ss-automation's best instinct was its tables with an explicit "none" for the slots a command must leave alone.

| Operation | Adds | Must not change |
|---|---|---|
| Observe | Observations | Interpretations |
| Trace | Causal links | The goal |
| Hypothesise | Suppositions | What is established |
| Validate | The standing of a claim | The claim's content |
| Reframe | A representation | The goal, without the asker |

**Type the boundary, not the thought.** January's attempt typed the inside of thinking and nothing enforced it. What can be enforced is what goes in, what comes out, what was left untouched, and who judged the result.

**Premise decomposition.** Published work names the problem: when a prediction fails, logic alone does not say which assumption to blame. It has no general solution, only mechanisms: keep a record of what each conclusion rested on; rank assumptions by how entrenched they are; test the cheapest suspect first.

You already built the first half. Karant's assumption register (`docs/agents/assumption-types.md`) types twelve tacit assumptions. Each has the claim it hides, a one-line check, a grade, and the dated incidents it came from:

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

Two of the twelve are structural, enforced by fixtures that are canaried. The register itself says ten are still sentences.

*Proposed.* This is what makes "revise premises" a real level and not a mood. A unit's claims are tagged with the assumption types they rest on. When it fails repeatedly, diagnosis is a walk through its tagged assumptions, cheapest check first, and each check is an observation that could fail. That turns your idea into a procedure, and it reuses a register earned from incidents. It also bounds the role of judgment: a model may be asked which type a failure looks like, but the answer is confirmed by running that type's check.

**Gradient.** Numeric only where a real measure exists, such as grader scores or a count of open findings. Otherwise it is a progress signal, and it must be judged by someone other than the performer. Nothing here is convex, and I would not use the word.

**Stopping.** A loop ends in exactly one of four ways: the oracle says the target is met; an independent signal says there is no progress; a budget tripwire fires; the next level needs an authority the loop does not have.

## 10. Coordination and governance

**Four routings, four mechanisms.**

| Routing | Question | Mechanism |
|---|---|---|
| Semantic | What kind of act on what kind of subject? | Lookup on the declared class and kind |
| Reasoning | Which level of the loop must change? | Diagnosis from evidence, a bounded judgment at most |
| Institutional | Who may decide or accept? | The authorizer, computed from charter, licences and the decision's pattern |
| Computational | Which body runs it, at what cost? | Resource algebra and a scheduler |

Only the second needs judgment as a rule. An orchestrator that reasons about all four is paying for three lookups.

**Signals** are already designed in Karant. An occurrence is noticed by a watch, which is coupled (woken by the emitter) or uncoupled (on its own clock, kept on purpose as an audit). It becomes an event only if its kind is in a budgeted vocabulary. A rule folds events into a notification. A tripwire is such a rule, armed in advance. Not every signal wakes anyone.

**What Org Brain keeps, and what changes meaning.**

| | Mechanism |
|---|---|
| Keep as it is | Control record, acted-for record and obligation; `mayDecide`; append-only with projection; the hypothesis ledger; the stop policy; the command registry; the glossary lint |
| Reinterpret | Gates as acceptance; account keys as licences; platform agents' roles as charters; the judge ladder as oracle routing |
| Generalise | Obligation into commitment; the hypothesis ledger into a claim; the stop policy into the four endings |
| Unify | Five verdict vocabularies; six decision stores; identifiers across three databases |
| Separate | Guard from goal; occurrence from event from message; judgment from decision from authorisation |
| Eventually replace | Free-text "done"; free-text bus kinds |

None of this needs a rewrite.

## 11. Where I disagree with you

1. **Five ontologies in a stack.** The business and institutional layers are not further ontologies. They are vocabulary and rules over the same core. "Information" is not a layer either: being *about* something cuts across all of them. The published record is frank. Complete upper ontologies have mostly been dead weight in software (Cyc, the Semantic Web as first envisioned). The ones that paid off shared a small core among many independent parties and were abstracted from systems that already worked. The useful rule: adopt distinctions, not ontologies, and name the check that enforces each one.
2. **The eleven primitives as a foundation.** Five are reducible, the central one is mis-specified, and individuals, time and actors are absent. Keep the list as a checklist for "have we modelled everything".
3. **"Not everything needs an experiment."** Right for *distinctions*: claim versus observation is a convention, and no experiment could refute it. Wrong for *mechanisms*: "a skill that absorbs a principle makes agents follow it" is a claim about behaviour, and both of your earlier projects recorded such claims staying prose.
4. **The Newton analogy.** A law of motion holds whether or not anyone enforces it. A rule for agents holds only at its grade. The test of this foundation is how many rules moved from habitual to structural, not how much can be derived from it.
5. **Jev as the orchestrator.** Three of the four routings are lookups. Jev is one possible oracle for bounded judgments, untested on your data.
6. **Formalising metacognition in depth.** January's record: the check slot empty in 24 of 32 runs. Type the boundary.
7. **"Oracle" for the context builder.** Karant ratified that word for something else.
8. **"System 1 and System 2" as a base.** The criticism of that framing in psychology is serious. The sounder published base is the split between doing a task and monitoring and controlling the doing, which is also what your loop levels describe.

## 12. Alternatives, and goals that would test the foundation

### Four ways to organise the foundation

| | Spine | Strong at | Weak at |
|---|---|---|---|
| A | An ontology stack with a type system | Expressiveness | Enforcement; this is January again |
| B | A state machine per domain, with Jev choosing transitions | Determinism | Claims versus facts; authority |
| C | One log of acts; all state projected | Audit; replay | Cost of change to today's tables |
| D | The acceptance transaction, with reconciliation loops around it | Accountability; small enough to enforce | Says little about the inside of the work |

I recommend D as the spine, B for the operations inside one transaction, C as the storage rule where it already holds, and A only as glossary discipline.

### Candidate goals

| Goal | Exercises | Risk |
|---|---|---|
| **Earned autonomy.** The platform's own change process runs as acceptance transactions, and each kind of decision loosens from Human Gate only on recorded evidence. The test: a stretch of unattended work, audited afterwards, with no false "done". | All seven | Slowest to show a visible product |
| **One client phase, truthfully finished.** A real delivery cycle in which every claim is evidenced. | 2 to 6 | Little pressure on authority |
| **A second organisation.** | 7 above all | It forces plural authority, which none of the three projects has modelled |
| **One hard build that must escalate.** A task chosen so the loop has to climb its levels. | 6 | Narrow |

I lean to the first: its users are the actors least governed today, and it makes your attention the measured quantity. You said the goal should follow from the foundation, so this is a recommendation to discuss.

## 13. Independent critique

*(Added after review.)*

## 14. Sources and limits

**Readers' notes**, in `/tmp/claude-0/s/394193438995/scratchpad/foundation/`: R1 (ss-automation ontology and kernel), R2 (semantic language), R3 (skills and principles), R4 (metacognition and loops), R5 and R6 (Karant's shared language), R7 (Karant's instruments), R8 (Org Brain's implicit ontology), R9 (established frameworks). That folder can be cleared by a restart.

**Limits.**
- Each reader lists what it did not read. Notably unread: about half of the kernel schema; most command bodies; the bodies of many Karant skills; Karant's GitHub issues; many Org Brain tables beyond their names.
- The "three-layer metaphysics" of 3 August and the "business DSL" of 12 August were not found in any repository. Karant's design space has eight dimensions, five of which match the remembered family names.
- Corrections to earlier messages: Karant does have a DSL in code (`src/lib/dsl/`, about 1,000 lines, barely used at run time); the "DR CLI" document describes a different repository.
- Everything labelled proposed is untested.
