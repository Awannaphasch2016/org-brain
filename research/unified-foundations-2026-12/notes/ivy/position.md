<!-- vocab-lint: ignore-file (reading notes that quote outside sources) -->

# Ivy's position, written apart (23 Dec 2026, 21:35 ICT)

Written before I read Zoe's or Hugo's position, any dossier, or the sources in my area. It rests on the week's work in Org Brain and on what I knew before. I mark it as a position, to be tested, not a result.

## Thesis

Org Brain does not need a theory of what exists. It needs a theory of **what may be relied on, by whom, and why**.

What it holds are records of acts: someone said, ruled, asked, checked or did something about a situation. Each record is worth exactly as much as the check that stands behind it. The foundation should therefore keep three layers apart:
- **what is the case**: states of the world, and the transitions between them;
- **what is said**: acts, each with a force and a content;
- **what is made so**: declarations made with authority, which create the norms and names we then live by.

It should then say precisely how one layer may support another: always through a **check**, named, with its kind of support.

The central formal relation is the one the owner points at in 3.10: the gap between a check passing and the thing it was meant to establish being true. Write C for a check and P for the proposition it is meant to establish:
- **C is sound for P** if C passing implies P.
- **C is complete for P** if P implies that C passes.
- **Construct validity** is whether P is the proposition the question was really about.

Almost none of our checks is provably sound. That is the normal case, not a defect. The honest answer is to estimate the error rates of a check against cases whose verdict someone allowed to give it has given. That is grader calibration, made general.

Most failures I saw this week are one layer passed off as another:
- **A rater's verdict taken as a known verdict:** an assertion treated as a declaration.
- **A grader's pass taken as the work being good:** "C passed" read as "P holds".
- **A rule written down taken as a rule enforced:** a norm with no check at its transitions.
- **A test answer that copies the glossary taken as reasoning:** a check built from the definition it tests, so it cannot be sound for anything else.

A foundation is useful if it makes each of these a type error, or at least a visible one.

## Primitives (five, and one I am unsure of)

1. **State and transition.** A behaviour is a sequence of states. A property is a set of behaviours: safety says nothing bad happens, liveness says something good eventually does. From Lamport, Dijkstra and Hoare.
2. **Observation.** A partial, fallible reading of a state by an observer at a time. This is the only way the layer of what is said touches what is the case.
3. **Act with force.**
   - Assert: the words must fit the world.
   - Direct or commit: the world must come to fit the words.
   - Declare: made so by being said, by someone with standing.

   The content of an act is a proposition: a set of states or behaviours.
4. **Authority.** Which party may declare what, over which scope. It is itself created by declarations, down to a root (the owner). It is what separates a verdict from a known verdict, and an approval from a click.
5. **Check.** A procedure, the proposition it is meant to establish, its scope, and its kind of support. The kinds are: proof; deterministic check; empirical evidence; calibrated judgment; a person's authorisation. Its error rates are estimated when it cannot be proved.
6. **(Unsure) Procedure as such.** A way of thinking or a reasoning pattern is neither an act nor a check. If it cannot be derived as "a procedure with no intended proposition", procedure is a sixth primitive, and checks are procedures with an intended proposition attached.

Derived, not primitive:
- **Claim:** the content of an assertion.
- **Evidence:** an observation used by a check.
- **Knowledge:** a claim whose check passed, under a rule fixed before, run by someone independent of the claimant, within its scope.
- **Decision:** a declaration that selects a transition.
- **Obligation:** a directive with a due point and a discharger.
- **Invariant:** a proposition required of every reachable state. It is enforced if and only if a check stands at every transition that could break it.
- **Term:** a declaration of how a sign is to be used. A coined word is pure declaration; a borrowed word also answers to observed usage.
- **Verdict:** an assertion by a rater about a case.
- **Hypothesis:** a claim with a check fixed before. It is falsifiable if and only if a refuting outcome of that check is reachable.
- **Learning:** acts superseded under new observations, never rewritten.

## The formal machinery I expect to earn its place, and what I expect not to

**Earns its place:** first-order logic over states; Hoare triples and weakest preconditions for transitions; behaviours with safety and liveness for workflows and loops; a plain type system for records (sums, products, refinements where a check is decidable); probability only for the error rates of checks.

**Must earn it first:** category theory; a Peircean triad as the organising principle; dependent types. Each has to show a derivation or a check it makes possible that the plainer tools cannot.

## What would show this wrong

1. **Something real it cannot express.** A concept or mechanism in our stores that cannot be written with these primitives without losing something that matters to a decision. My candidates to try first: an analogy; a thinking mode; a feedback loop that changes its own goal (double-loop learning).
2. **Force does not compute.** If every declaration can be modelled as an assertion about an authority table, with no change to any computation or check, then force is not primitive and Hugo's or Zoe's reading wins.
3. **Calibration cannot be had.** If for most of our judgment checks no case with a verdict from someone allowed to give it can be obtained at any reasonable cost, the bridge between what is said and what is the case fails in practice, and the theory describes a system we cannot build.
4. **It does not fix a mechanism.** Two engineers rebuild one existing mechanism, say the gate or grader calibration, from the primitives alone, and their results differ in behaviour. Then the foundation does not determine what it claims to.
5. **It cannot predict.** Derived from the primitives, a mechanism must have some property. If we check one we built and it lacks that property for reasons the theory cannot name, or names only by adding a primitive after the fact, the theory is not generative.

## Two things I would say to the owner now

- **Narrow the claim.** "From metaphysics to executable semantics" promises more than the work needs. His own 3.4 says we need only the distinctions a computational system must keep. I would aim at the five layer-collapsing errors above and call it done when each is caught.
- **Watch the independence.** The three of us are about to write three positions from one week of shared work, and two of us run on the same model. Where the positions agree, that is weak evidence: it may only show what we share. The test that counts is item 4 above, done by someone who did not write the theory.
