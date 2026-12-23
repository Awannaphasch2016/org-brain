<!-- vocab-lint: ignore-file (reading notes that quote outside sources) -->

# Ivy's own reading notes, phase 1 (23 Dec 2026, 21:30 to 22:20 ICT)

Written before I opened any dossier, and before reading Zoe's or Hugo's position. Each source was fetched from its own site and read by me, not through a summary. Where I read only some sections, the note says which.

## Which sources, and why these

The owner's sections 3.4 to 3.7 and 3.10 list about twenty sources. I chose the seven that a foundation of the kind we are asked for would lean on hardest. These are the ones whose claims, if we got them wrong, would break the rest:

| # | Source | Why this one |
|---|---|---|
| 1 | Hoare, "An Axiomatic Basis for Computer Programming" (CACM 12(10), 1969), from the scan at cs.cmu.edu/~crary; all 6 pages | The origin of "a check relates a program to the intention stated as assertions". Every gate, invariant and verification obligation we have descends from it. |
| 2 | Dijkstra, EWD 418, "Guarded commands, non-determinacy and a calculus for the derivation of programs" (1974/75), cs.utexas.edu; whole | Guards, weakest preconditions and non-determinism. Our gates and decision circuits are guarded commands, and our phase agents are non-deterministic. |
| 3 | Lamport, "The Temporal Logic of Actions" (TOPLAS 1994; 1993 report), lamport.azurewebsites.net; sections 1, 5.1 to 5.3, 7.4, 8.3, 9.2 and 9.5 read, the rest skimmed | Workflows and loops as behaviours, safety against liveness, and refinement as implication: the only account I know of how a property survives a change of abstraction level, which the owner asks for in 3.7. |
| 4 | SEP, "Speech Acts" (Green); sections 2.1 to 2.2, 3.1 to 3.3, 6 and 7 | Our records are acts: approvals, verdicts, rulings, questions. Whether "force" is primitive is already a disagreement between us (Zoe's D1). |
| 5 | SEP, "Confirmation" (Crupi); sections 1.2, 2.1, 2.3, 3.3 and 3.5 | The owner's 3.10 question, "a procedure correct by its own rules against it establishing what was asked", is the question of when evidence confirms. And our independence rule needs a formal footing. |
| 6 | SEP, "Identity" (Noonan and Curtis); sections 2, 4, 5 and 10 | Identity of agents, cases, entries and versions recurs everywhere in our records, and the earlier projects treat identity as a property to verify. |
| 7 | SEP, "Propositions" (McGrath and Frank); sections 1 and 8, on identity conditions and structure | I was about to take "a proposition is a set of states". This is the source that says whether that is safe. |

**Not read, and a gap until someone does:**
- From 3.4: Properties, Metaphysics, Correspondence Truth and Epistemology.
- From 3.5: Peirce's Semiotics, Pragmatics and Implicature.
- From 3.6: Classical Logic, Computability, Type Theory, Lambda Calculus, Category Theory, Software Foundations and PFPL.
- From 3.10: no source is given for construct validity, validity, causal inference, value of information, or double-loop learning. These need sources chosen, not only read.

## 1. Hoare 1969

**Establishes.**
- The triple P{Q}R: "if the assertion P is true before initiation of a program Q, then the assertion R will be true on its completion".
- An axiom schema for assignment (D0), and rules of consequence (D1), composition (D2) and iteration (D3).
- A worked proof (Table III) of a division routine.
- Two remarks that matter more to us than the rules:
  - **Partial correctness, stated as such.** P{Q}R means "provided that the program successfully terminates"; termination is not proved.
  - **Machine-dependent axioms must be named.** The axioms of arithmetic hold only on an implementation that satisfies them (A10, A11 and their variants). "The axiom must be explicitly quoted as one of the preconditions of successful use of the program", and "presence of a machine-dependent feature will always be revealed in advance by the failure of an attempt to prove the program from machine-independent axioms."

**Does not establish.**
- That the assertions capture the intention. Hoare says so himself: "The most important property of a program is whether it accomplishes the intentions of its user. If these intentions can be described rigorously by making assertions …" The whole method is conditional on that "if".
- Anything about non-termination, side effects, procedures or concurrency. He lists these as not covered.

**What it gives our problems.**
- Every check we run is a triple whose middle term is a phase agent, a grader or a gate. The useful habit is Hoare's naming of supplementary axioms: an assumption a proof leans on, quoted as a precondition of use.
- Our "scope" of a hypothesis is exactly his supplementary axioms: the model, the prompt version, the harness. Moving a result to another model is moving a program to a machine where A11 differs.

**Objection it raises against us.** We call things "verified" when a check passed. Hoare's own bar is lower than we think: a proof shows the program meets the assertions, and the assertions meet the intention only if someone shows that separately. The owner's 3.10 question is Hoare's "if". Nothing in our protocol checks the step from intention to assertion; the say-back of section 11 is the first attempt at it.

## 2. Dijkstra, EWD 418

**Establishes.**
- Guarded commands (`if … fi`, `do … od`), and their semantics given by the weakest precondition wp(S, R): the weakest initial condition guaranteeing "a properly terminating activity leaving the system in a final state satisfying R".
- Its laws: wp(S, F) = F, the "Law of the Excluded Miracle"; monotonicity; conjunctivity; and disjunction one way only, the equality failing because of non-determinism.
- **His position on semantics:** "we know the semantics of a mechanism S sufficiently well if we know its predicate transformer". Followed at once by a note that for non-deterministic S this does not describe everything: where termination is not guaranteed, wp says nothing about the final states that might occur.
- Theorems 1 to 4: the invariant P and the variant t. Derivation (section 4) is choosing guards weak enough to avoid abortion, while keeping P and "not BB" strong enough to give R.
- **His closing judgement:** the alternative construct is "reasonably straightforward", but a loop needs "the invention of an invariant relation and a variant function", which "strengthened my skepticism about some of the claims or goals of 'automatic programming'".

**Does not establish.**
- How to find the invariant. That step is invention, by his own account.
- Probabilistic choice. His non-determinism is demonic: every enabled choice must lead to R. It is not "the right act 80% of the time".

**What it gives our problems.**
- A gate is a guarded command, and a decision circuit is an `if … fi` whose guards are our yes-or-no decisions. Two of his results transfer directly:
  - **If no guard holds, `if fi` aborts.** A circuit with no applicable branch must stop, not choose a default. Our rule that a missing value is "Unknown", never a guess, is this law.
  - **The disjunction of the guards (BB) must be weak enough.** In his max example, the program is done when BB = T. For a decision circuit, "every case falls under some branch" is a checkable obligation, and our circuits never state it.
- The loop theorem is our grade-refine loop: an invariant (the work still satisfies what it satisfied) and a variant (open findings decrease) give termination with the property.

**Objection it raises against us.**
1. A phase agent or a model is not a demonic non-deterministic program: its choices have frequencies. wp asks "for every possible run", and no phase agent meets that. So wp-style verification does not apply to the phase agent itself, only to the deterministic shell around it. That is where our proofs can live. Inside the shell we have calibration, which is a different kind of support (the README's point 8).
2. His remark on automatic programming bears on the Obrain Compiler. If inventing the invariant is where the work is, then a compiler from intention to behaviour needs the invariant supplied by a person or by a model. It is a check-and-say-back problem, not a compilation problem.

## 3. Lamport, The Temporal Logic of Actions

**Establishes.**
- **One logic for system and property.** "Correctness of the algorithm means that the formula specifying the algorithm implies the formula specifying the property, where implies is ordinary logical implication."
- A behaviour is an infinite sequence of states; an action is a formula over a state and its successor (primed variables).
- **Stuttering.** A specification must be invariant under stuttering, steps that change none of its variables. That is "the key to refining the grain of atomicity": the hours-and-minutes clock example.
- **Safety and liveness.** Safety: "something may never happen". Liveness: "something eventually does happen". Fairness (weak and strong) states liveness.
- **Hiding and refinement.** Hiding is existential quantification over variables (∃ x : F). Implementation of a specification with hidden state is shown through a refinement mapping.
- **"Refinement is the same as implementation."**
- **What it leaves open, by its own statement (9.5):**
  - Open systems ("Any real system is open"), treated elsewhere (Abadi and Lamport 1993).
  - No real concurrent algorithm "was systematically derived".
  - Interleaving is defended as practical, not as philosophically correct.

**Does not establish.**
- Anything about a component whose steps are chosen by a model, or by a person, outside the specification. In Lamport's terms those are the environment. The paper defers that to work I have not read.

**What it gives our problems.**
1. **One notion for "preserve a property across abstraction layers"** (the owner's 3.7): the low-level spec implies the high-level one under a refinement mapping. For us, a workflow step's implementation (a harness run with retries, tools and internal turns) refines the step's specification ("a document is produced and judged") only if every internal step is a stutter at the level of the step's variables.
   - That gives an exact test for when a mechanism changes the meaning of a step. For example, does a retry that re-posts a Slack message stutter at the step level, or does it change a visible variable?
2. **Our gates are safety properties; our obligations and due points are liveness properties.** Stating them as such would show at once which liveness properties we assume and never ensure. For example: a gate eventually gets decided. Which fairness assumption on people does that need?

**Objection it raises against us.** Our system is open in Lamport's sense: people and models act in it from outside any specification we hold. Most of what we call "the workflow" is environment, not system. A foundation that treats the phase agent as part of the system to be verified will claim more than it can prove. It should state the environment's assumptions (assume–guarantee), and verify the shell against them. My own position page skipped this, and it is a real gap in it.

## 4. SEP, Speech Acts

**Establishes.**
- **Force and content are independent.** One proposition can be asserted, questioned or commanded.
- **Saying can make it so,** but only with standing: "Only an appropriate authority, speaking at the appropriate time and place, can … appoint someone to an administrative post".
- **Two kinds of felicity failure (Austin):**
  - **Misfire**, where no act is performed at all, as when one lacks the authority, or a bet is never accepted (no uptake).
  - **Abuse**, where the act is performed but defective, as with an insincere promise.
- **Acts can be retracted** without changing the past (Sbisà).
- **Direction of fit:** word-to-world (assertion) against world-to-word (command). Its limit: assertion and conjecture share direction of fit and conditions of satisfaction, yet differ in norm ("How do you know?" fits one, not the other).
- **Searle and Vanderveken's seven components of force.**
- **Conversation as scorekeeping:** a common ground of accepted propositions, and Roberts's partially ordered "questions under discussion".
- **Davidson against force indicators:** no device can guarantee the force of an act ("every joker, storyteller, and actor will immediately take advantage"). Green's reply: an indicator can show which act is performed, given that one is performed.

**Does not establish.**
- A closed list of forces that computation could rely on. Searle and Vanderveken assume a definite set; the entry does not endorse it.

**What it gives our problems.**
1. **Misfire against abuse is exactly our distinction** between an approval by someone not allowed to decide that gate (no decision happened: a misfire) and an allowed person's careless approval (a decision, defective: an abuse). Our code already treats the first as "not a decision". The word gives the rule a name and a test.
2. **Assertion against conjecture** is our verdict against a proposed verdict. Same content, different norm: only the first invites "how do you know?" That is why a rater's verdict is not a known verdict. And direction of fit cannot tell them apart, so force needs more than direction of fit.
3. **Retraction without rewriting the past** is our "superseded, never rewritten".
4. **The question under discussion** is the purpose part of a hypothesis that Zoe's section 11 adds. A conversation, and by extension an experiment, is aimed at a question. A hypothesis that answers no question under discussion serves no purpose. The QUD literature has a formal account (questions as partitions; one question entails another), which may be the formal footing for "serves its purpose".

**Objection it raises against us.** Davidson's point hits any typed record of force. A structured output with `"force": "verdict"`, or a gate card's "approved", cannot guarantee that the act happened. Only the conditions behind it can: authority, uptake, sincerity. So force alone, as a field, is not a primitive that does work. What does work is force together with the felicity conditions a check can verify. This bears on Zoe's D1 and on my own primitive 3: I now hold that the primitive is the act with its felicity conditions, and that force without them computes nothing.

## 5. SEP, Confirmation

**Establishes.**
- **Hempel's qualitative confirmation, and its two paradoxes.**
  - Ravens: a non-black non-raven confirms "all ravens are black", by logical equivalence.
  - Goodman's "blite": the same evidence confirms incompatible hypotheses.
- **Hypothetico-deductive confirmation.** Evidence confirms h relative to background k if h ∧ k entails e, and k alone does not.
- **The Underdetermination Theorem:** for any consistent contingent h and e, some k makes e HD-confirm h, namely k = h → e. Duhem's point is that real hypotheses meet evidence only through auxiliary assumptions.
- **Probabilistic relevance confirmation:** e confirms h given k if and only if P(h | e ∧ k) > P(h | k).
- **The Surprising Prediction theorem:** if h ∧ k entails e and k does not, then e confirms h exactly when P(e | k) < 1, and more strongly the less expected e was without h. Under total evidence this gives the old-evidence problem: evidence already known confirms nothing.

**Does not establish.**
- A measure everyone accepts. The entry lists several (difference, ratio, partial entailment) that disagree on the size of confirmation.

**What it gives our problems.**
1. **A formal footing for the independence rule I proposed this afternoon.** The Underdetermination Theorem is the N2 failure in one line: if the background used to build a test contains h → e (the definition, or its consequences), then the test confirms h whatever h is. So a test confirms a definition only relative to a background that does not already contain the definition's consequences.
   - That is stronger than "the case author must not see the draft", and it is checkable on the case. Ask: can the case's answer be derived from the background without the definition? Ask also: can it be derived from the definition alone? If the second, it confirms nothing.
2. **The Surprising Prediction theorem is why the unchanged repeat arm matters.** An outcome that would have happened without the glossary (P(e | k) near 1) confirms nothing about the glossary. A case every arm passes is exactly a case with P(e | k) = 1: the protocol's "floor or ceiling" check, now with its reason.
3. **The ravens paradox is a warning about controls and pooled sets.** A hypothesis can be "confirmed" by instances irrelevant to it. Counting "cases passed" across a set that includes cases the hypothesis does not bear on inflates confirmation. That is the formal reason to report controls apart.

**Objection it raises against us.** Our acceptance rule counts experiments ("all" or "majority"), as if each passed experiment confirms equally. By relevance confirmation, an experiment whose result was likely anyway confirms little, and a surprising one confirms much. Counting passes is the Hempelian picture, with its paradoxes. Unless each experiment's result is given its own expectedness under the background, the count does not measure confirmation.

## 6. SEP, Identity

**Establishes.**
- Identity is the equivalence relation satisfying Leibniz's Law. Every definition of it is circular.
- **"No condition can be stated in a first-order language for a predicate to express identity, rather than mere indiscernibility by the resources of the language"**: identity is second-order definable only.
- **Criteria of identity (Frege, Geach)** are not a unitary notion. For abstract objects they are an equivalence on other things (directions by parallel lines). For concrete objects they are a relation among the things themselves, synchronic or diachronic.
- **Identity over time:** endurance against perdurance (temporal parts).
- **Lewis's deflation:** "Identity is utterly simple and unproblematic". Problems that seem to be about identity are about something else, such as which criterion applies, or what counts as the same F.

**Does not establish.** Which criterion of identity is right for any kind of thing we deal with. That stays a choice.

**What it gives our problems.**
1. **In any record system, "same" is indiscernibility relative to the record's vocabulary,** the key or fingerprint we store, never identity itself. That is not a flaw; it is the most a first-order system can have.
   - So the question "is this the same agent, case or grader?" is answered by a declared criterion of identity for that kind. For an agent, the bus's identity across sessions. For a grader, the fingerprint: change any input and it is a different grader.
   - The criterion is a declaration in the sense of point 4. The thing to verify is that the criterion is applied consistently, not "identity" itself.
2. **Our versioning choices are diachronic criteria.**
   - "A verdict is superseded, never rewritten" treats a verdict as a series of stages: perdurance.
   - "A grader's version is its fingerprint" makes each change a new object.
   - Both are fine; what matters is that each kind states which it uses.

**Objection it raises against us.** Treating "identity" as one property that can be verified across all our objects, as the earlier projects' "universal property verification" lists it, assumes a unitary notion that this entry says is not unitary. With Lewis, I expect each "identity problem" in our records to dissolve into a criterion to declare for one kind of thing. I would test that on the earlier projects' examples before keeping identity as a primitive.

## 7. SEP, Propositions

**Establishes.**
- Propositions are the usual candidates for the contents of acts and attitudes and the bearers of truth.
- If a proposition is the set of worlds in which it is true (Stalnaker), then necessarily equivalent propositions are identical. That is "too coarse, arguably, to handle propositional attitudes": one can believe that x is triangular without believing that x is trilateral.
- Structured propositions are finer, but face the unity problem: why a structured whole is true or false while a list of its parts is not.
- Alternatives: identity through attitudes, through property identity (Zalta), or through free generation from individuals and properties by algebraic operations (Bealer, Menzel, Zalta).

**Does not establish.** A settled account. The entry is a map of positions.

**What it gives our problems.** Direct evidence against the move I made in my position page ("the content of an act is a proposition: a set of states or behaviours").
- Our own test of use shows that two wordings with the same extension do not have the same effect on a reader: the glossary changes decisions, or so we hope to measure. Whatever carries meaning for our readers is finer than a set of states.
- So the foundation needs two levels:
  - **the structured expression:** syntax, which our checks and readers actually see, and which a model is sensitive to;
  - **its extension:** the set of states, against which truth is assessed and on which Hoare and Lamport work.
- A definition is then a structured expression together with a claim about its extension. Two definitions can agree in extension and differ in what a reader does with them. That difference is exactly what the test of use measures.

**Objection it raises against us.** Any part of our design that identifies two definitions, two prompts or two checks because they "mean the same", that is, have the same extension, is unsafe for anything a model reads. Our grader fingerprint already does the right thing (any change in text is a new grader); the glossary does not yet.

## What I change in my own position after reading (kept apart from the page written before)

1. **Primitive 3** becomes the act with its felicity conditions (authority, uptake, sincerity, and the norm of its force), not force alone. From Davidson, and Austin's misfire against abuse.
2. **Content is two-level:** a structured expression, and its extension. From Propositions.
3. **Openness must be stated.** People and models are environment, in Lamport's sense. The foundation verifies the deterministic shell against stated assumptions about them, and calibrates the rest. From TLA 9.5.3 and EWD 418's demonic choice.
4. **The independence rule gets its formal statement:** a test confirms h only relative to a background k that does not contain h → e, and only to the degree that e was unexpected given k. From Confirmation.
5. **Identity leaves the list of primitives.** It becomes a declared criterion per kind, verified for consistent use. From Identity.
6. **New candidate: question under discussion,** as the formal home of "purpose". Partitions of states, ordered by entailment. To test whether it computes anything our purpose part does not.
