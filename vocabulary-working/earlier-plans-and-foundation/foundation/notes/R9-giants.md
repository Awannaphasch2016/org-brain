# R9 — Standing on the shoulders of giants: established work behind ten intuitions

Scope and method: written from well-established knowledge, without web lookup. Dates are publication dates of the works named. Where I am not sure of a detail it is marked **[unsure]**; a consolidated list is at the end. No citation here is invented, but page-level details and exact axiom wordings should be checked against the sources before being quoted in a design document.

Reading guide: for each intuition (a) to (j) — frameworks, core definitions, what it settles, where it stops, known failure mode. Then three syntheses.

---

## (a) Objects and change are complementary views

**Frameworks**

1. **Continuant / occurrent in formal ontology.**
   - *BFO* (Basic Formal Ontology; Barry Smith and Pierre Grenon, "SNAP and SPAN", 2004; BFO 2.0 c. 2015; ISO/IEC 21838-2:2021). A *continuant* persists through time while keeping its identity, is wholly present whenever it exists, and has no temporal parts. An *occurrent* unfolds in time and has temporal parts (processes, process boundaries, temporal regions). A process depends on at least one material entity that participates in it.
   - *DOLCE* (Masolo, Borgo, Gangemi, Guarino, Oltramari; WonderWeb Deliverable D18, 2003). Top split: *endurants*, *perdurants*, *qualities*, *abstracts*. Endurants and perdurants are linked by *participation*. DOLCE is avowedly "descriptive": it aims to capture the categories behind human language and common sense, not to assert what ultimately exists.
   - *UFO* (Unified Foundational Ontology; Giancarlo Guizzardi, PhD thesis 2005; events added in Guizzardi, Wagner and colleagues 2013). UFO-A covers endurants (kinds, roles, phases, relators, qualities), UFO-B covers events (perdurants): events are changes from one situation to another, and they are *manifestations of dispositions* of the objects taking part.
2. **Logics of action and change.**
   - *Situation calculus* (McCarthy 1963; McCarthy and Hayes 1969; Reiter's successor-state axioms 1991, book *Knowledge in Action* 2001). A *fluent* is a property whose truth value varies from situation to situation; a *situation* is (in Reiter's version) a history of actions; actions have precondition axioms and effect axioms.
   - *Event calculus* (Kowalski and Sergot 1986; later Shanahan). Primitive predicates: an event *Happens* at a time, it *Initiates* or *Terminates* a fluent, and a fluent *HoldsAt* a time. State is inferred from the event narrative.
   - *STRIPS* (Fikes and Nilsson 1971) and *PDDL* (McDermott and others 1998): an action is a name with parameters, a precondition, an add list and a delete list (effects).
3. **Event philosophy and four-dimensionalism.**
   - *Whitehead*, *Process and Reality* (1929): the basic units of reality are "actual occasions" (events of experience); enduring objects are derivative, stable patterns across occasions.
   - *Davidson*, "The Logical Form of Action Sentences" (1967): events are particulars that we quantify over ("there was a buttering, by Jones, of the toast, at midnight"). In "The Individuation of Events" (1969) he proposed that events are identical when they have the same causes and effects; he later gave that up in favour of Quine's spatiotemporal criterion.
   - *Four-dimensionalism* (Quine; Lewis 1986; Sider, *Four-Dimensionalism*, 2001): objects are extended in time as they are in space and have temporal parts; there is no deep object/process divide. Engineering descendants: BORO (Chris Partridge, 1996) and ISO 15926 (process plant data).
4. **Event sourcing** (Greg Young, Martin Fowler's write-up 2005; Kreps, "The Log", 2013; Helland, "Immutability Changes Everything", 2015). Current state is a left fold over an append-only log of events; a table is a snapshot of a stream and a stream is the change history of a table.

**What it settles**
- The two views are not rivals. Adopt: *continuant* (the thing that persists and bears identity), *occurrent* (the thing that happens), *participation* (the link between them), *fluent* (a time-varying property of a continuant).
- State and event are inter-derivable in one direction only without loss: state = fold(events). The reverse (inferring events from two states) loses cause, order and actor. So if both are wanted, events are the record and state is the view.
- The event calculus vocabulary (Happens / Initiates / Terminates / HoldsAt) is a complete, tiny schema for "what happened, what it changed, what is true now".

**Where it stops**
- None of this tells him the *identity criteria* of his own objects (when is a revised task the same task?) or the right *granularity* of events (one "approved" event or five?). Those are domain decisions. UFO's sortals (kind, role, phase) help phrase the question; they do not answer it.
- Causation. The logics record effects of actions, not why something happened in the explanatory sense.

**Failure mode**
- *The frame problem*: declaring effects forces you to say what does not change (see (i)). Solved for closed, deterministic settings (Reiter); not solved for open worlds.
- Event sourcing costs: event schema evolution, replays, eventual consistency, and "events" that are really just CRUD deltas with no business meaning.
- Engineers argue about endurant versus perdurant classification of borderline things (is a "project" an object or a process? a "meeting"?). The dispute consumes time and rarely changes the code.

---

## (b) What happened, what is believed or reported, what is intended

**Frameworks**

1. **Direction of fit** (Anscombe, *Intention*, 1957, the shopping-list example; Searle 1975 and *Intentionality* 1983). A belief or report has *mind-to-world* fit: if it does not match, the belief is wrong. An intention, order or promise has *world-to-mind* fit: if it does not match, the world (the performance) is wrong. This is the cleanest single statement of his three-way distinction: the world; a representation answerable to the world; a representation the world is to be made to answer to.
2. **BDI** (Bratman, *Intention, Plans, and Practical Reason*, 1987; Cohen and Levesque, "Intention is choice with commitment", 1990; Rao and Georgeff 1991 and 1995). *Beliefs* are the agent's information, *desires* its motivational states, *intentions* the desires it has committed to. Bratman's point: intention is not reducible to belief plus desire. Intentions are stable, resist reconsideration, constrain what else can be planned, and drive means-end reasoning.
3. **Epistemic logic** (Hintikka, *Knowledge and Belief*, 1962; Fagin, Halpern, Moses and Vardi, *Reasoning About Knowledge*, 1995). Knowledge and belief are modal operators indexed by agent; "p" and "agent a believes p" are different formulas and neither implies the other (knowledge implies truth, belief does not).
4. **Provenance: W3C PROV** (Recommendation, April 2013; predecessor: Open Provenance Model). Three classes: *Entity*, *Activity*, *Agent*. Core relations: wasGeneratedBy, used, wasAssociatedWith, wasAttributedTo, wasDerivedFrom, actedOnBehalfOf. PROV statements are themselves descriptions that can have provenance (bundles).
5. **Claim versus evidence.**
   - *Toulmin*, *The Uses of Argument* (1958): claim, data (grounds), warrant (the rule licensing the step from data to claim), backing, qualifier, rebuttal.
   - *ICD 203*, Analytic Standards (US Office of the Director of National Intelligence, 2007, revised 2015): analysis must describe the quality and credibility of sources, express and explain uncertainty, and *distinguish underlying intelligence information from analysts' assumptions and judgments*. Forerunner: Sherman Kent, "Words of Estimative Probability" (1964).
6. **Map and territory** (Korzybski, *Science and Sanity*, 1933).
7. Engineering embodiment: **bitemporal data** (Snodgrass; SQL:2011). *Valid time* (when it was true in the world) is separate from *transaction time* (when the system recorded it).

**What it settles**
- Three record types with different truth conditions and different failure semantics: an *occurrence*; an *assertion about* an occurrence (with author, time, basis); an *intention / commitment* (with holder and satisfaction condition). A mismatch between assertion and world is an error in the assertion; a mismatch between commitment and world is a failure of performance.
- Every assertion carries who, when, and derived-from-what (PROV), and every stored fact has two clocks (bitemporal).
- Toulmin's *warrant* is the piece usually missing from "evidence" schemas: evidence does not support a claim by itself, only via a stated rule.

**Where it stops**
- A software system never holds "what actually happened". It holds records. So his first category is unreachable in pure form; in practice "fact" means *an assertion accepted under some authority's procedure*. Dietz makes this explicit (a fact comes into being when the result is *accepted*, see (c)). The acceptance policy — who may promote a claim to a fact, on what evidence — is his design problem and is where (b) meets (d).
- BDI says nothing about the truth of an LLM agent's self-reports. For LLM agents "belief" and "intention" are not inspectable states; only their *expressed* claims and commitments are. This pushes the design towards public commitments (c) and away from mentalistic state.

**Failure mode**
- BDI: a long-standing gap between the logics and the running systems (PRS, dMARS, AgentSpeak/Jason); logical omniscience; the "intention reconsideration" problem has no general answer.
- PROV: verbose, collected and never queried; it records *that* something was derived, not whether the derivation is sound.
- Estimative-language standards get ritualised (confidence labels applied without calibration).

---

## (c) Saying as doing: utterances that change obligations

**Frameworks**

1. **Speech act theory.**
   - *Austin*, *How to Do Things with Words* (lectures 1955, published 1962): performative versus constative utterances; locutionary, illocutionary and perlocutionary acts; *felicity conditions* (a performative is not false, it misfires when the speaker lacks standing or the procedure is wrong).
   - *Searle*, *Speech Acts* (1969) and "A Taxonomy of Illocutionary Acts" (1975). Five classes: *assertives* (commit the speaker to a proposition being true), *directives* (try to get the hearer to do something), *commissives* (commit the speaker to a course of action), *expressives* (express a psychological state), *declarations* (bring about the state of affairs they name, given the right institutional standing).
2. **Language/Action Perspective** (Flores's dissertation c. 1981 **[unsure of exact year]**; Winograd and Flores, *Understanding Computers and Cognition*, 1986). Organisations are networks of commitments made in conversation. The *conversation for action* is a state machine: A requests; B promises (or declines, or counter-offers); B reports completion; A declares satisfaction (or rejects). Either party can withdraw or renege, and each such move is itself a defined transition. Later the ActionWorkflow loop (Medina-Mora, Winograd, Flores and Flores, 1992): preparation, negotiation, performance, acceptance.
3. **DEMO / Enterprise Ontology** (Jan Dietz, *Enterprise Ontology: Theory and Methodology*, 2006). The *transaction* has an initiator and an executor and the basic pattern *request, promise, [execute], state, accept*, with *decline* and *reject* as the dissent moves and four revocations. Coordination acts produce coordination facts; the production act produces a production fact, which comes into existence only on *acceptance*. Three layers of an organisation: *ontological* (performa: deciding, judging, creating original facts), *infological* (informa: reasoning, computing, deriving), *datalogical* (forma: storing, copying, transmitting).
4. **Agent communication and commitments.**
   - *KQML* (Finin and colleagues, 1993–94) and *FIPA ACL* (1997; standard 2002): message "performatives" such as inform, request, agree, refuse, propose, call-for-proposals; FIPA gave them a semantics in terms of the sender's beliefs and intentions.
   - *Singh*, "Agent Communication Languages: Rethinking the Principles" (1998) and later work on commitment protocols (Yolum and Singh 2002): mental-state semantics cannot be verified from outside, so define meaning by the *social commitments* a message creates. A commitment is C(debtor, creditor, antecedent, consequent) with operations create, discharge, cancel, release, delegate, assign.
5. **REA** (William E. McCarthy, "The REA Accounting Model", *The Accounting Review*, 1982; extended by Geerts and McCarthy). *Economic Resources*, *Economic Events*, *Economic Agents*; *duality* pairs each giving event with a taking event; later extended with *commitments* (promised future events), contracts, and a type/policy layer.

**What it settles**
- Adopt Dietz's or Winograd–Flores's transaction as the unit of coordinated work. It gives, ready-made: two roles, a small closed set of moves, defined dissent paths, and the rule that work is not done when the performer says so but when the requester accepts.
- Adopt Singh's commitment as the data structure (debtor, creditor, condition, state) and his six operations as the lifecycle. Note that *delegate* and *assign* are already in it.
- Declarations are the only class whose success depends on the speaker's standing. That is the formal hook from (c) to (d): an approval by someone without the power to approve is a misfire, not a false statement.
- Dietz's three layers give a principled answer to "which work is essential": only performa acts change the commitments and original facts of the organisation.

**Where it stops**
- Content. These theories fix the *form* of coordination, not what is being requested or how quality is judged; acceptance criteria are his problem.
- Multi-party and long-running situations (a request with three approvers, a standing delegation) need composition rules the basic loop does not supply.
- The mapping from free text to act type. With LLM agents this classification is done by a model, which reintroduces the ambiguity the taxonomy was meant to remove, unless acts are issued through typed operations instead of inferred from prose.

**Failure mode**
- Taxonomies blur: real utterances are multi-functional and indirect ("can you look at this?"). Searle's classes are not exclusive in practice.
- *The Coordinator* (Winograd and Flores's product) is the standard cautionary tale: forcing users to label every message as request / promise / decline was felt as coercive. See Suchman, "Do Categories Have Politics?" (1994) and Winograd's reply. For software agents the objection is weaker (agents do not resent typing their messages), but it returns at the human interface.
- FIPA ACL: standardised, rarely used with its formal semantics; implementations treated performatives as message tags.

---

## (d) Institutions: authority, responsibility, jurisdiction, mandate

**Frameworks**

1. **Searle's social ontology** (*The Construction of Social Reality*, 1995; *Making the Social World*, 2010). *Brute facts* exist independently of us; *institutional facts* exist by collective acceptance. Constitutive rule: "*X counts as Y in context C*". Y is a *status function* — a function the thing performs only because it is collectively recognised as having that status. Status functions carry *deontic powers*: rights, duties, permissions, authorisations, requirements. In the 2010 book all institutional facts are created by (explicit or implicit) Status Function Declarations.
2. **Hohfeld's jural relations** (Yale Law Journal, 1913 and 1917). Eight positions in four correlative pairs: *claim ↔ duty*; *privilege (liberty) ↔ no-claim*; *power ↔ liability*; *immunity ↔ disability*. The first two pairs are first-order (about conduct). The second two are second-order: a *power* is the ability to change someone's jural relations; an *immunity* is protection against having them changed. Each relation holds between exactly two parties about one thing.
3. **Deontic logic** (von Wright, "Deontic Logic", 1951): obligation, permission, prohibition as modal operators. Jones and Sergot (1996) formalised "counts as" and institutionalised power.
4. **Normative multi-agent systems and electronic institutions** (Noriega 1997; Esteva and colleagues; OperA, Dignum 2004; MOISE+, Hübner and colleagues). Roles, scenes or interaction protocols, and norms are specified separately from the agents that fill the roles. A central design distinction in that literature: *regimentation* (make violation impossible) versus *enforcement* (allow violation, detect it, sanction it).
5. **Ostrom** (*Governing the Commons*, 1990; *Understanding Institutional Diversity*, 2005). *Rules-in-use* (what participants actually follow and enforce) versus *rules-in-form* (what is written). Seven rule types: position, boundary, choice (authority), aggregation, information, payoff, scope. The ADICO grammar (Crawford and Ostrom 1995): Attributes, Deontic, aIm, Conditions, Or-else.
6. **Security and organisation theory.** Separation of duty (Saltzer and Schroeder 1975; Clark and Wilson 1987). RBAC (Ferraiolo and Kuhn 1992; Sandhu and colleagues 1996; ANSI standard 2004): permissions attach to roles, users are assigned roles. Capabilities (Dennis and Van Horn 1966; Mark Miller's object-capability work, 2006): authority is an unforgeable reference; holding it is the right to use it; delegation is passing it. The *confused deputy* (Hardy 1988). Principal–agent theory (Ross 1973; Jensen and Meckling 1976; Eisenhardt's review 1989): delegation creates agency costs — monitoring, bonding and residual loss — because the agent's information and interests differ from the principal's.

**What it settles**
- Hohfeld's *power* is the precise meaning of "authority": the ability to change others' duties and permissions by a declaration. It is distinct from *permission* to act (privilege) and from being owed something (claim). Most informal talk of "authority" conflates these three.
- Searle's *counts-as* is the schema for every status in the system: "this act by this role-holder in this context counts as an approval". Roles are status functions, not properties of the agent.
- ADICO is a ready-made sentence form for a rule; Ostrom's seven rule types are a usable checklist for "what must a governed arena specify".
- Regimentation versus enforcement is the choice he must make for each rule; it should be made deliberately per rule, not globally.
- Principal–agent theory names what delegation to AI agents costs: the human must either monitor, constrain in advance, or accept residual loss. "Accountability does not transfer with delegation" is the organisational commonplace that follows.

**Where it stops**
- *Jurisdiction* and *mandate* have no single canonical formalisation. Jurisdiction is roughly the scope condition (Searle's C, Ostrom's scope rules); mandate is roughly a bounded delegated power with a purpose. He will have to define both.
- Responsibility for outcomes of AI agents is not settled by any of this; the legal literature is unsettled.
- Conflict resolution between norms (which rule wins) is specified by none of the frameworks in general.

**Failure mode**
- Deontic logic's paradoxes (Ross's; Chisholm's contrary-to-duty, 1963) mean naive formalisations give absurd inferences. Engineers should use deontic *vocabulary*, not deontic *theorem proving*.
- RBAC role explosion; roles drift from actual duties.
- Electronic institutions were too rigid for open settings and saw little use outside research.
- Searle is criticised for overstating declaration and collective acceptance: many institutions are emergent or sustained by enforcement and habit (Ostrom's rules-in-use are the empirical counterweight).

---

## (e) Declared actions with preconditions, effects and legal transitions

**Frameworks**

1. **Contracts.** Floyd (1967) and Hoare, "An Axiomatic Basis for Computer Programming" (1969): the triple {P} C {Q} — if P holds before C runs and C terminates, Q holds after. Dijkstra's weakest preconditions (1975). Meyer's *Design by Contract* (Eiffel, 1986–88; "Applying Design by Contract", 1992): precondition (the caller's obligation), postcondition (the supplier's obligation), class invariant (true before and after every public operation). Meyer also gives *command–query separation*: an operation either changes state or returns a value, not both.
2. **State-transition formalisms.** Finite-state machines (Mealy 1955, Moore 1956). *Statecharts* (Harel 1987): add hierarchy, orthogonal (concurrent) regions and history to state machines. *Petri nets* (Petri 1962); *workflow nets* and the *soundness* property (van der Aalst, 1997–98); the *workflow patterns* (van der Aalst, ter Hofstede, Kiepuszewski and Barros, 2003). BPMN (2004; version 2.0, 2011). *Typestate* (Strom and Yemini 1986): the set of operations legal on an object depends on its current state, checked statically.
3. **Safety and liveness.** Lamport (1977) introduced the distinction; Alpern and Schneider, "Defining Liveness" (1985) made it exact and proved that *every property is the intersection of a safety property and a liveness property*. *Safety*: nothing bad ever happens — a violation is visible in a finite prefix of the run. *Liveness*: something good eventually happens — no finite prefix can violate it. TLA (Lamport 1994) and TLA+ (*Specifying Systems*, 2002) specify a system as an initial condition, a next-state relation and fairness conditions.
4. **Planning actions**: STRIPS and PDDL (see (a)). **Command / CQRS**: the Command pattern (Gamma and colleagues, 1994); CQRS (Greg Young, Udi Dahan, c. 2010).

**What it settles**
- His "safety invariant differs from a goal condition" is exactly safety versus liveness, and the theory adds three things he can take as they are:
  1. They are checked differently. Safety can be checked on every step (an invariant or a guard). Liveness cannot be checked on any finite run; it can only be *argued* (a progress measure, see (g)) or *bounded*.
  2. A goal with a deadline ("done within N steps or by time T") is a *safety* property. Bounding turns an uncheckable goal into a checkable one. This is the standard engineering move.
  3. Liveness needs *fairness* assumptions (enabled actions are eventually taken). In an agent system that corresponds to scheduling and attention guarantees.
- An action declaration = name, parameters, precondition, effect, plus the invariants it must preserve. The set of actions whose preconditions hold in the current state is the *enabled set*; "select, do not invent" means choosing within it.
- Typestate is the name for "the legal operations depend on the object's lifecycle state".
- Commands (may be refused, change state) versus queries (no effect) versus events (already happened, cannot be refused) are three different message kinds.

**Where it stops**
- The formalisms define the valid set, not the *choice* within it. Selection policy is outside them (that is planning, or judgement).
- McCarthy's *qualification problem* (1977): the real preconditions of a real-world action cannot be exhaustively listed. And a declared effect is a prediction; the actual effect must be observed, which returns to (b).
- Knowledge work is poorly served by fully specified control flow. Van der Aalst himself proposed *case handling* (2005) and declarative constraint models (Declare, Pesic and van der Aalst, c. 2006–07) for it: state what must not happen and leave the order free.

**Failure mode**
- State explosion; diagrams that grow until nobody reads them; BPMN models that describe the intended process while the real one runs elsewhere.
- Contracts that are documentation only and drift from behaviour.
- Over-regimentation: an agent that cannot take the unanticipated but correct action. The usual mitigation is an explicit, audited escape hatch, not a larger action catalogue.

---

## (f) Feedback loops differ by what they may change

**Frameworks**

1. **Levels of learning.**
   - *Argyris and Schön* (*Theory in Practice*, 1974; *Organizational Learning*, 1978). *Single-loop*: detect and correct error while holding goals, values and assumptions (the "governing variables") fixed. *Double-loop*: question and change the governing variables. *Deutero-learning* (Bateson's term): learning about how the organisation learns. "Triple-loop learning" is a later coinage, not theirs.
   - *Bateson*, "The Logical Categories of Learning and Communication" (written 1964, in *Steps to an Ecology of Mind*, 1972). Learning 0: a fixed response. Learning I: change of response within a fixed set of alternatives. Learning II: change in the set of alternatives or in how situations are classified. Learning III: change in the system of such sets (rare). Built on Russell's logical types: each level is *about* the one below.
2. **Cybernetics and control.**
   - *Ashby*, *Design for a Brain* (1952): an *ultrastable* system has two loops — a fast one that keeps essential variables in bounds by ordinary regulation, and a slow one that, when the essential variables leave their bounds, changes the parameters of the first. *An Introduction to Cybernetics* (1956): the *law of requisite variety* — a regulator can hold outcomes within a set only if it has at least as much variety of response as there is variety of disturbance. Conant and Ashby (1970): every good regulator of a system must be a model of that system.
   - PDCA (Shewhart 1939; Deming, who preferred "Study" to "Check"). OODA (John Boyd, briefings from the 1970s; the full diagram only in "The Essence of Winning and Losing", mid-1990s): Observe, *Orient*, Decide, Act, where Orient (the model through which observations are read) is the centre and is itself revised.
   - MAPE-K (Kephart and Chess, "The Vision of Autonomic Computing", 2003): Monitor, Analyse, Plan, Execute over shared Knowledge — the standard software form.
3. **Which assumption to blame.**
   - *Duhem* (1906) and *Quine* ("Two Dogmas of Empiricism", 1951): a hypothesis is never tested alone but together with auxiliary assumptions; a failed prediction refutes the conjunction and logic does not say which conjunct. This is his "decompose the premise" question, stated a century ago, and it has **no general solution**.
   - *Popper* (*Logik der Forschung*, 1934): prefer bold, falsifiable conjectures; forbid ad hoc rescues. *Lakatos* (1970): a research programme has a *hard core* shielded by a *protective belt* of auxiliary hypotheses; revise the belt first; a programme is *progressive* if its revisions predict new facts and *degenerating* if they only patch.
   - *AGM belief revision* (Alchourrón, Gärdenfors and Makinson 1985): expansion, contraction, revision, governed by rationality postulates centred on *minimal change*; *epistemic entrenchment* orders beliefs by how reluctantly they are given up.
   - *Truth maintenance* (Doyle 1979; de Kleer's ATMS 1986): record each belief's justifications so that retracting a premise retracts what depended on it. *Model-based diagnosis* (Reiter, "A Theory of Diagnosis from First Principles", 1987): a diagnosis is a minimal set of components whose assumed faultiness is consistent with the observations.
   - *Delta debugging* (Zeller 1999; Zeller and Hildebrandt 2002): systematically narrow a failure-inducing difference by bisection-like testing. Spectrum-based fault localisation (Tarantula, Jones and Harrold 2002).
4. **Metacognition and dual process.**
   - *Flavell* (1979): metacognition is knowledge and regulation of one's own cognition. *Nelson and Narens* (1990): an *object level* and a *meta level*; *monitoring* is information flowing up, *control* is information flowing down; the meta level holds a model of the object level.
   - *Dual-process theory*: Wason and Evans (1975); Stanovich and West (2000) coined "System 1 / System 2"; Kahneman (2003; *Thinking, Fast and Slow*, 2011). Evans and Stanovich (2013) restate the defensible core: Type 2 processing is defined by use of working memory and cognitive decoupling, not by a list of correlated features.

**What it settles**
- The organising idea is common to Bateson, Ashby and Argyris: **a loop is identified by what it holds fixed and what it is permitted to vary**. That is his insight, and it is the established one.
- Nelson–Narens gives the minimum architecture for any of it: two levels, a monitoring channel up, a control channel down, a model at the meta level.
- For blame assignment, adopt the *mechanisms* not the philosophy: keep dependency records (truth maintenance) so that each conclusion knows its premises; rank premises by entrenchment; search for minimal sets of suspect premises (Reiter); test by controlled variation (delta debugging). Lakatos adds the audit question: did this revision predict anything new, or only explain away the failure?
- Requisite variety is a hard constraint on governance: a human overseer with fewer distinguishable responses than the agents have ways to go wrong cannot regulate them, except by reducing the agents' variety (constraints) or amplifying their own (automation).

**Where it stops**
- His five kinds (retry execution; question assumptions; change strategy; reconcile representations; change the way of reasoning) are a *finer* carving than any source gives. The literature has two to four levels. Rough mapping: retry = Learning 0/I, single-loop; change strategy = single-loop at the plan level; question assumptions = double-loop, Duhem–Quine; change the way of reasoning = deutero / Learning II. "Reconcile representations" is not a level in that hierarchy at all — it is belief revision or data reconciliation, an operation on the model, orthogonal to the ladder. His list is probably two dimensions flattened into one (what is revised: action, plan, model, method; and whether the trigger is a failure or an inconsistency).
- **Escalation criteria** — when to move from a lower loop to a higher one — are given by none of them beyond Ashby's "when essential variables leave their bounds" and Lakatos's "when the programme degenerates". This is the real design problem.

**Failure mode**
- Double-loop learning is far rarer in practice than in the books; Argyris's own later work is largely about why (organisational defensive routines).
- Bateson's levels are suggestive and have never been operationalised cleanly.
- PDCA and OODA get drawn as simple cycles and become ritual.
- *Dual-process criticism* is serious: Keren and Schul (2009) and Melnikoff and Bargh (2018, "The Mythical Number Two") argue the feature clusters do not reliably co-occur and that two discrete systems are not established; Kruglanski and Gigerenzer (2011) offer a single-system account. Kahneman himself called the systems "fictitious characters", and several priming studies cited in his book did not replicate. Using "System 2" as an architectural component borrows the name, not a validated mechanism. Nelson–Narens is the sounder base.

---

## (g) Progress as a gradient that decides whether to continue

**Frameworks**

1. **Termination and progress measures in program verification** (Floyd 1967; Dijkstra's loop *variant*): a loop terminates if some quantity drawn from a well-founded order strictly decreases on every iteration. This is the rigorous form of "we are making progress", and the bridge from liveness (e) to something checkable.
2. **Numerical optimisation**: a gradient exists only for a differentiable scalar objective; convergence criteria are tolerances on gradient norm, step size or objective change.
3. **Rational metareasoning.** Anytime algorithms (Dean and Boddy 1988; Zilberstein 1996): quality improves with time and the algorithm can be stopped at any point; a *performance profile* predicts quality as a function of time. Russell and Wefald (*Do the Right Thing*, 1991; "Principles of Metareasoning", 1991): the *value of computation* is the expected improvement in the eventual decision minus the cost of the time spent; continue while it is positive. Antecedents: I. J. Good's "type II rationality"; Howard's value of information (1966).
4. **Optimal stopping**: Wald's sequential analysis (1940s); the secretary problem and its 1/e rule (see Ferguson, "Who Solved the Secretary Problem?", 1989); Weitzman's "Pandora's rule" for costly search (1979).
5. **Satisficing** (Herbert Simon, 1955–56): stop at the first option that meets an aspiration level; the aspiration level adjusts with experience.
6. Cautions on proxies: Goodhart's law (1975); Campbell's law; potential-based reward shaping (Ng, Harada and Russell 1999) — a shaping signal preserves the optimal policy only if it is the difference of a potential function over states. Escalation of commitment (Staw 1976).

**What it settles**
- "Gradient" is a metaphor unless there is a scalar objective over comparable states. The accurate concepts are: a **progress measure** (variant) for "are we getting closer, provably"; **value of computation** for "is another step worth its cost"; **aspiration level** for "is this good enough".
- Continue/stop is a decision with three inputs, not one: expected improvement, cost of continuing, and the cost of being wrong. A "progress signal" alone gives only the first.
- The shaping result is a usable test: a progress signal that is not a potential difference can be gamed by looping.

**Where it stops**
- Estimating expected improvement for an LLM agent's next step. There is no established performance profile for open-ended agent work; this must be measured empirically per task class.
- Choosing the measure. For most knowledge work no well-founded variant exists; only heuristic proxies (open sub-goals, failing checks, unresolved questions).

**Failure mode**
- Plateaus and local optima: a heuristic signal that stalls is not evidence that the goal is unreachable, and one that rises is not evidence of approach.
- Metareasoning regress (deciding whether to think about whether to think); in practice it is cut off with a fixed cheap rule.
- Goodhart: agents optimise the progress signal. Sunk-cost continuation.

---

## (h) Skills as principles turned into procedure

**Frameworks**

1. **Knowing-how versus knowing-that** (Ryle, 1945–46 lecture; *The Concept of Mind*, 1949): practical ability is not the possession of propositions; if acting intelligently required first consulting a rule, applying the rule would require another, without end. Counter-position: Stanley and Williamson (2001), knowing-how is a kind of knowing-that.
2. **Tacit knowledge** (Polanyi, *Personal Knowledge*, 1958; *The Tacit Dimension*, 1966): "we can know more than we can tell". Collins (2010) separates relational, somatic and collective tacit knowledge; only the first is readily made explicit.
3. **Cognitive architectures.** *ACT* (Anderson, *The Architecture of Cognition*, 1983; ACT-R, 1993): declarative memory (facts as chunks) and procedural memory (condition–action productions); *knowledge compilation* turns interpreted declarative instructions into productions by proceduralisation and composition. *Soar* (Laird, Newell and Rosenbloom 1987): on an impasse the system sub-goals, solves by deliberate search, and *chunking* caches the result as a new rule. Fitts and Posner (1967): cognitive, associative, autonomous stages. Rasmussen (1983): skill-, rule- and knowledge-based behaviour, with fallback to the knowledge level when rules do not fit.
4. **Externalised procedure.** Checklists (Gawande, *The Checklist Manifesto*, 2009; WHO Surgical Safety Checklist, Haynes and colleagues, NEJM 2009; Pronovost and colleagues, NEJM 2006). Patterns (Christopher Alexander, *A Pattern Language*, 1977: a pattern is a recurring *problem* in a *context* with its conflicting *forces* and a *solution*; Gamma, Helm, Johnson and Vlissides, 1994). Poka-yoke (Shigeo Shingo, Toyota, 1960s): design the work so the mistake cannot be made.

**What it settles**
- Anderson's knowledge compilation is the established account of "principle becomes procedure", and its known side effect is the thing to design against: **compiled procedure loses its rationale**. So a skill should carry a link back to the principle it compiles, so that when the procedure fails the system can fall back to the principle (Rasmussen's fallback; Soar's impasse).
- Alexander's form (context, forces, solution, consequences) is the right schema for a skill because it states *applicability*. A procedure without a context clause will be applied where it does not fit.
- Gawande's two checklist types (read-do, do-confirm) and Shingo's ordering — make the error impossible before you ask anyone to remember not to commit it — are directly usable. Poka-yoke is (e)'s precondition enforcement by another name.

**Where it stops**
- Deciding that a situation is *outside* a skill's context. No source gives a detector.
- Whether everything worth knowing can be proceduralised. Polanyi and Dreyfus say no.

**Failure mode**
- Suchman, *Plans and Situated Actions* (1987): plans are resources consulted during action, not programs that determine it; systems that treat them as programs fail at the edges. Dreyfus and Dreyfus (1986): experts do not follow rules; rule-following marks the novice.
- Checklist effects depend on culture and implementation: a large mandated roll-out in Ontario (Urbach and colleagues, NEJM 2014) found no significant improvement.
- Pattern catalogues grow, overlap and get applied for their own sake.

---

## (i) Building context by selecting what is relevant

**Frameworks**

1. **Frames** (Minsky, "A Framework for Representing Knowledge", 1974): a frame is a data structure for a stereotyped situation, with slots, default fillers and attached expectations. Scripts (Schank and Abelson 1977) are the event-sequence version.
2. **The frame problem** (McCarthy and Hayes 1969). *Narrow*: how to represent an action's non-effects without an axiom for every unchanged fact. *Broad* (Dennett, "Cognitive Wheels", 1984; Fodor): how a reasoner decides what is relevant without examining everything to rule it out. The narrow problem has accepted solutions for closed domains; the broad one does not.
3. **Relevance theory** (Sperber and Wilson, *Relevance*, 1986; 2nd ed. 1995): an input is relevant to the degree that it yields *positive cognitive effects* (new implications, strengthening or revising existing assumptions) and to the degree that the *processing effort* is small. Relevance is a ratio and is relative to the processor's current context. Predecessor: Grice's maxims (1975).
4. **Situated and distributed cognition** (Suchman 1987; Hutchins, *Cognition in the Wild*, 1995; Brooks 1991): much of what looks like internal context is held in the environment and the work setting. Attention as a limited resource (Broadbent 1958; Simon 1971, "a wealth of information creates a poverty of attention"). Engineering names: information hiding (Parnas 1972); retrieval-augmented generation (Lewis and colleagues 2020).

**What it settles**
- A definition of relevance he can adopt: *effect on the task's conclusions per unit of processing cost, relative to the current goal*. It follows that relevance is not a property of a document and cannot be computed without the goal.
- More context is not better: every item has a processing cost (in LLM terms: token budget and degraded attention to the rest).
- Frames are the precedent for typed context templates: a task type declares its slots and defaults.
- The honest lesson of the frame problem: general relevance determination is unsolved, so the design should make context selection explicit, inspectable and testable instead of assuming it works.

**Where it stops**
- Computing relevance. Similarity search retrieves what resembles the query, not what would change the answer. Closing that gap is his problem, and the only established method is empirical evaluation.

**Failure mode**
- Relevance theory is criticised as hard to measure or falsify (effects and effort have no agreed metric).
- Frames and scripts were brittle outside their stereotypes.
- Retrieval pipelines silently omit the one decisive item; missing context produces no error.

---

## (j) A hierarchy of ontologies

**Frameworks**

1. **UFO's layers** (Guizzardi 2005; Guizzardi and Wagner; Guizzardi, Falbo and Guizzardi 2008). *UFO-A*: endurants. *UFO-B*: events. *UFO-C*: social and intentional entities — agents, mental moments (beliefs, desires, intentions), goals, actions, commitments and claims, social relators, normative descriptions. Extensions: UFO-S for services (Nardi and colleagues, c. 2013–15) and UFO-L for legal relations built on Hohfeld (Griffo, Almeida and Guizzardi) **[unsure of exact years]**.
2. **Upper / mid / domain stacking** (Guarino, "Formal Ontology in Information Systems", 1998: top-level, domain, task and application ontologies). Example stack: BFO → Common Core Ontologies → domain ontologies; BFO's Information Artifact Ontology treats an information entity as a dependent thing that *is about* something else.
3. **Semiotic ladder** (Ronald Stamper, from *Information in Business and Administrative Systems*, 1973, developed through the 1990s; extends Morris's 1938 syntactics / semantics / pragmatics): *physical, empirics, syntactics, semantics, pragmatics, social world*. Each rung presupposes those below; the top three are the human information functions.
4. **Dietz's forma / informa / performa** (see (c)). **Zachman** (1987): a grid of stakeholder perspectives against interrogatives (what, how, where, who, when, why). **ArchiMate** (Lankhorst and colleagues; Open Group standard 2009): business, application, technology layers crossed with *active structure, behaviour, passive structure* — which is actor / change / object, i.e. (a) and (b) again. Also relevant: Newell's "knowledge level" (1982); Dennett's physical, design and intentional stances.

**What it settles**
- UFO-A/B/C is the closest published match to his hierarchy and can be used as a checklist of what each layer must contain.
- Stamper and Dietz agree on the direction of dependence: social/pragmatic facts are *carried by* semantic content, which is carried by syntax and data. A commitment is not a row in a table; the row is its datalogical trace.

**Where it stops, and one correction**
- His list (metaphysical, information, agency, business, institutional) mixes **two different orderings**:
  1. *Dependence / constitution*: physical → intentional agency → social-institutional. Each presupposes the one before.
  2. *Generality*: upper → mid → domain. "Business" is a *domain* specialisation, not a rung in the dependence ordering. Institutional concepts (role, power, commitment) are more general than business ones (invoice, customer) and should sit *below* them as their foundation, not above.
  - And *information* is not a layer between metaphysics and agency. It is an orthogonal "aboutness" relation: an information object can be about anything at any level.
  - Suggested re-reading: metaphysical (objects and events) → agency (intentional) → institutional (social) → business (domain), with information/representation as a cross-cutting dimension.
- No framework says how many layers are worth building. That is a cost question.

**Failure mode**
- Layer purity debates; classification of borderline entities; frameworks adopted as filing systems (Zachman is a taxonomy, not a method, and has thin empirical support).
- Upper layers get built first and tested last.

---

# Synthesis 1 — the smallest covering set of established distinctions

Nine distinctions cover (a)–(j). Each is stated so that it can be turned into a check the system performs.

| # | Distinction | Source | Covers |
|---|---|---|---|
| 1 | **Continuant / occurrent**, linked by participation; state is a fold of events | BFO, DOLCE, UFO; Kowalski–Sergot; event sourcing | a, j |
| 2 | **Direction of fit**: the world / a representation answerable to the world (report, belief) / a representation the world must answer to (intention, order, commitment) — plus provenance on every representation | Anscombe 1957; Searle 1975; W3C PROV; Toulmin for the warrant | b, c |
| 3 | **Commitment** as a first-class directed relation (debtor, creditor, condition, lifecycle), created and discharged by a closed set of conversational moves; done means *accepted* | Winograd–Flores 1986; Dietz 2006; Singh 1998; REA | c, b |
| 4 | **Brute / institutional fact** via "X counts as Y in C"; and **power** (to change others' positions) as distinct from privilege and claim | Searle 1995; Hohfeld 1913 | d, c |
| 5 | **Action as contract**: precondition, effect, preserved invariant; command / query / event | Hoare 1969; Meyer; STRIPS | e, a |
| 6 | **Safety / liveness**; a bounded goal is a safety property; liveness needs a progress measure | Lamport 1977; Alpern–Schneider 1985; Floyd's variants | e, g |
| 7 | **Object level / meta level** with monitoring up and control down; loops are distinguished by what they hold fixed | Nelson–Narens 1990; Ashby 1952; Bateson; Argyris–Schön | f |
| 8 | **Bounded rationality**: continue while expected improvement exceeds cost; otherwise satisfice | Simon 1955; Russell–Wefald 1991 | g, i |
| 9 | **Specification / execution** (type / instance; declarative / procedural): a skill, plan, rule or action type versus its particular performance, with the rationale kept attached | Ryle; Anderson; Alexander; REA's policy layer; PROV's plan | h, e, j |

Relevance (i) is covered by 8 (relevance is effect per cost relative to a goal) plus the frame problem as a standing warning. The hierarchy (j) is the composition order of 1 → 2 → 3/4, with 9 running across.

Two observations on the set:
- Distinctions 2, 3 and 4 form one chain: a declaration (2) by a party holding a power (4) creates or changes a commitment (3). That chain is the centre of the design; the other six support it.
- Distinction 6 plus 7 plus 8 form the second chain: safety checks run at the object level on every step; liveness is watched from the meta level through a progress measure; the meta level decides to continue, escalate or stop by value of computation.

# Synthesis 2 — where the giants conflict and a choice is forced

1. **Realist versus descriptive upper ontology (BFO versus DOLCE / UFO).** BFO admits only what exists; intended-but-unrealised outcomes, failed plans and putative entities must be modelled indirectly (as information entities and realisable dispositions). DOLCE and UFO are descriptive and accept social, mental and intentional entities directly. *For a platform whose core subject matter is intentions, commitments and institutional status, the descriptive stance fits and BFO fights the design.* Note on the prompt's example: on whether processes depend on objects, BFO and DOLCE are closer than often said — both require participants (as I recall DOLCE has mutual dependence axioms: every perdurant has an endurant participant and every endurant participates in some perdurant **[unsure of exact axioms]**). The sharp conflict is with the next item.
2. **Three-dimensional versus four-dimensional (BFO/DOLCE/UFO versus Whitehead, Sider, BORO, ISO 15926).** Are objects primary with events happening to them, or are events primary with objects as patterns across them? Engineering form: state store with audit log, or event log with derived state. *No metaphysical choice is needed: keep continuants as identity anchors and events as the record of truth.* But the storage choice is real and should be made once.
3. **How to classify communicative acts.** Searle: by the illocutionary point of the single utterance. Winograd–Flores and Dietz: by position in a conversation structure. FIPA: by the sender's mental states. Singh: by the effect on public commitments. *Choose Singh plus Dietz* (public commitments, typed moves in a transaction). Mental-state semantics is unverifiable for any agent and meaningless for an LLM. Searle's five classes remain a useful coarse vocabulary, not a schema.
4. **Institutions as declared versus institutions as practised (Searle versus Ostrom).** Searle: institutional facts exist by declaration and acceptance. Ostrom: the operative institution is what is actually followed and enforced. *A software platform can collapse the gap by enforcing rules in code, at the price of rigidity.* He must decide per rule whether the system is the institution or records it.
5. **Regimentation versus enforcement** (normative MAS literature). Make violation impossible (preconditions, capabilities) or permit it, detect it and sanction or repair (monitored obligations). Prohibitions can be regimented; obligations to *do something by a time* cannot — they can only be monitored. *Both are needed; the choice is per norm.*
6. **Authority as role versus authority as held token (RBAC versus capabilities).** RBAC answers "who may do what" by lookup and is easy to audit; capabilities answer it by possession, make delegation and least privilege natural, and prevent confused-deputy errors, but are harder to review globally. *Agent delegation favours capabilities; human oversight favours role-based review; many systems use capabilities issued according to roles.*
7. **Control-flow first versus constraints first versus goals first** (BPMN/Petri nets versus Declare/case handling versus PDDL planning). Prescribe the order; or prescribe only what is forbidden and required; or prescribe the goal and let the order be found. *His "select from valid actions" intuition is the second or third, not the first.*
8. **Plans as programs versus plans as resources (Bratman, Anderson versus Suchman, Dreyfus, Polanyi).** Is expertise compiled rules, or something rules only approximate? *Treat skills as defaults with stated applicability and a fallback to principle, not as programs.*
9. **Coherence versus foundations in belief revision** (AGM versus truth maintenance; Gärdenfors 1990 and Doyle 1992 on this debate). Revise for minimal change to a coherent whole, or keep explicit justifications and retract what loses support. *For an auditable system choose foundations*: it costs storage and discipline and buys explanation.
10. **Falsify versus protect the core (Popper versus Lakatos; and Bayesian treatments of Duhem–Quine).** *Lakatos is the more usable*: name the hard core explicitly, revise the belt first, and track whether revisions are progressive.
11. **Two systems versus one continuum (Kahneman versus Kruglanski–Gigerenzer, Melnikoff–Bargh).** *Do not build on System 1 / System 2 as components.* Build on monitoring and control between levels.

# Synthesis 3 — when a foundational ontology has helped and when it has been dead weight

**Dead weight or disappointing**

- **Cyc** (Lenat, from 1984 at MCC; Cycorp from 1994). Four decades and millions of hand-entered assertions; no widely adopted application proportionate to the investment. The ontology was built ahead of, and largely apart from, applications that could reject bad choices. Its one durable lesson is negative-turned-positive: a single globally consistent theory was unattainable, so Cyc introduced *microtheories* (contexts).
- **The Semantic Web as envisioned** (Berners-Lee, Hendler and Lassila, 2001): agents reasoning over OWL ontologies across the open web did not arrive. What succeeded were the light parts with direct incentives: schema.org (2011, backed by the search engines), Wikidata (2012), knowledge graphs, simple vocabularies such as SKOS. Clay Shirky's "Ontology is Overrated" (2005) made the critique early.
- **HL7 version 3 and its Reference Information Model.** A top-down foundational model for all of healthcare (Act, Entity, Role, Participation, with "mood codes" distinguishing an act as event, intent, request, promise — exactly distinctions (b) and (c)). Widely regarded as too abstract and complex to implement; criticised by Smith and Ceusters ("HL7 RIM: An Incoherent Standard", 2006). It was displaced by FHIR (from 2011), which is pragmatic and resource-oriented. Instructive detail: FHIR *kept* the request/event distinction, as separate concrete resource types, and dropped the general machinery. **The distinction survived; the ontology did not.**
- **FIPA ACL**: full formal semantics, negligible use of it.
- **ISO 15926**: rigorous four-dimensional model for process plants; adoption slow and costly by most accounts.

**Mixed**

- **REA**. Intellectually influential, taught in accounting information systems, embedded in ISO/IEC 15944-4, and the basis of the ValueFlows vocabulary. Mainstream ERP products stayed with ledger-centred designs. I have seen claims that particular commercial systems were REA-inspired but cannot verify them **[unsure]**. Verdict: clarifying as a way of thinking; commercially marginal as an implemented foundation.
- **DEMO**. Real use in Dutch public and private organisations and a body of case studies reporting very compact "essential" models that help in requirements, mergers and reorganisations. Little adoption outside a mostly Dutch, Belgian, Czech and Portuguese community **[unsure of full extent]**; weak tooling; the modelling skill is hard to acquire. Verdict: the transaction pattern is the valuable export; the full method rarely is.
- **SNOMED CT** (formed 2002 from SNOMED RT and the UK Clinical Terms; international body from 2007). A genuine worldwide success as a controlled clinical terminology with a description-logic subsumption hierarchy. But its value comes mainly from shared codes and the hierarchy; ontologists (Ceusters, Smith and others) have documented many modelling errors, and the system works despite them. Success of a terminology more than of a foundational ontology.

**Helped**

- **Gene Ontology** (Ashburner and colleagues, 2000) and the **OBO Foundry with BFO** (Smith and colleagues, 2007). GO began pragmatically, without formal foundations, and succeeded because many independent laboratories needed to compare annotations. BFO was adopted afterwards as the common top for hundreds of biomedical ontologies and did improve their interoperability. Conditions: many independent parties, decades-long horizon, a stable subject matter, funded curators. The upper ontology was added to something already working.
- **W3C PROV**. Used in scientific workflow systems and data lineage; HL7 FHIR's Provenance resource is based on it. It succeeded because it is three classes and a handful of relations, commits its user to no worldview, and answers a question people are actually asked (where did this come from?).
- **Commercial "ontologies" that are operational models**, for example Palantir Foundry's Ontology (object types, link types, and *action types* as governed writes). These succeed and are not foundational ontologies at all: they are domain-level, built for one organisation, and tied to executable operations. Note the structure: objects, relations and declared actions — (a) and (e).
- **Domain-Driven Design** (Eric Evans, 2003) is the software tradition's considered answer to the whole question: a *ubiquitous language* within a *bounded context*, and explicit translation between contexts. It is a deliberate rejection of one enterprise-wide model, based on repeated failure of such models.

**The pattern**

A foundational ontology pays when (1) many independent parties must integrate data over a long period, (2) the core is small, (3) it was abstracted from working systems rather than laid down before them, and (4) its distinctions are enforced by something — a schema, a type, a rejected write — so that ignoring them causes a visible failure. It is dead weight when it is built first, aims at completeness, needs a reasoner to deliver value, serves a single team, and its categories change nothing about what the software does.

**Consequence for this design**

- Adopt **distinctions**, not **ontologies**. Each adopted distinction should name the check that enforces it; a distinction with no check is glossary, not foundation.
- One team building one platform meets none of conditions (1) to (3) today. The justified scope is the nine distinctions above as a small typed core, with domain vocabularies in bounded contexts.
- One consideration is new and not covered by the historical record: in a system of LLM agents, natural-language definitions are read by the agents and do influence behaviour. A glossary is therefore weakly executable. This is a reason to write definitions carefully; it is not evidence that a larger ontology will behave more reliably, since nothing verifies that an agent applied a definition correctly. The history above predicts that the unverified parts will drift.

---

## Details I am not certain of

- Exact year of Flores's dissertation (1981 or 1982).
- Exact DOLCE participation axioms (mutual dependence of endurants and perdurants), stated from recollection.
- Exact years and author lists for UFO-S and UFO-L.
- ISO/IEC 21838-3 as the DOLCE part of the top-level ontology standard, and its year; not relied on above.
- Extent of DEMO adoption outside the Netherlands, and specific named case organisations (omitted for that reason).
- Claims that specific commercial ERP products were designed on REA (omitted for that reason).
- Davidson's later abandonment of the causal criterion of event identity is as I recall it (in his reply to Quine, mid-1980s).
- The mapping of his five feedback kinds onto Bateson and Argyris–Schön is my interpretation, not something in the sources.
- The re-ordering of his hierarchy in (j) and the "two dimensions flattened" reading in (f) are my analysis.
