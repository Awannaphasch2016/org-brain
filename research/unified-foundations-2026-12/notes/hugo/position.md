<!-- vocab-lint: ignore-file (a research note that quotes code, tools and letters) -->

# Hugo's one page: the thesis, the primitives, and what would show it wrong

Written 23 Dec 2026 after my own reading (my reading notes, not on this branch because five of them quote the owner's other repositories) and before reading Zoe's or Ivy's position or any dossier. A position to be attacked, not a result. It leans on eight sources, three of them read only in part, and on Org Brain's code, which I know better than any of them.

## The thesis

**Orgbrain's foundation is not an account of what exists. It is an account of what can be answered for.** Its objects are claims and acts, each carrying the conditions under which it holds and the party and the kind of support behind it. One line runs through everything: on one side, what a rule settles (a proof, or a check that can fail); on the other, what a judgment settles (a model's or a person's, vouched for and measured against cases). Semantics that can be executed and reasoned about exists only on the first side. On the second side the honest formal object is not a meaning but a **contract**: a typed interface, a set of cases with vouched verdicts, and a measured rate of agreement within a declared scope. What we have been calling the compiler is the machinery that moves a piece of behaviour across that line, from judgment to rule, and each crossing is justified by cases, not by derivation.

So the path "from metaphysics to executable behaviour" is not one continuous lowering. It is formal from the first typed representation downward, and above that it is a judgment confirmed by whoever spoke. A foundation that draws that line and builds on both sides is smaller and truer than one that promises a single semantics.

## What is primitive (five, and I would defend no more)

1. **State**: what is the case at a time, as far as it is recorded.
2. **Party**: whoever can act or vouch: a person, a program, a model under a named configuration.
3. **Claim**: a statement about states, with its scope (the conditions it is asserted under). Never a bare sentence.
4. **Warrant**: what stands behind a claim: its kind (proof; deterministic check; observation; calibrated judgment; authorisation) and the party answerable. A warrant is superseded, never rewritten.
5. **Act**: a change of state by a party under an authority, recorded with what it was about.

## What is derived, and how

- A **case** is a state and a question about it. A **verdict** is a claim about a case with its warrant. An **attempt** is an act whose result is compared with a verdict.
- A **term** is a name bound to a predicate on states, with cases on both sides of its boundary and, where there is one, the name in code that carries it. A **relationship** is a claim with two subjects. **Identity** is a claim of sameness up to declared criteria. [a clause naming a finding in one of the owner's other repositories is withheld here: this branch is public]
- A **decision gate** is a form of claim whose warrant must be supplied before an act may happen. An **obligation** is a claim that an act is owed, by whom and by when. **Authority** is a claim about which party's warrant counts for which kind of claim: evidence for descriptive ones, the owner for normative ones.
- A **procedure, pattern or workflow** is a kind of act with the claims that must hold before and after it: Hoare's triple, nothing new. An invariant is a claim every act of some kind must preserve.
- **Lowering** is replacing a claim-form warranted by judgment with one warranted by a check, such that the two agree on a pinned set of cases. "Is this fully lowered" is a check of form, as MLIR's legality is.
- **Learning** is a change in which warrant a claim has, or which side of the line a behaviour is on, caused by cases.

Entity, property, relation, event and process I do not take as primitives of ours. Ordinary logic and relational modelling already supply them. [a clause naming a finding in one of the owner's other repositories is withheld here: this branch is public]

## What would show it wrong

1. **Something we rely on that will not go into these five without strain.** My candidates, in the order I expect trouble: analogy (a mapping of structure between two domains, which is more than a claim with two subjects); thinking modes and their transitions (a policy over what to attend to, which is neither claim nor act); semantic inheritance. If one of these needs a sixth primitive to be expressed usefully, the set is wrong. Composition after the fact proves little; resistance is the informative result.
2. **A prediction test, made before looking.** If the five are real, any store of ours that lacks a scope or an answerable warrant has a failure waiting. That already held twice where we looked (obligations that compare two strings; a calibration item whose verdict went stale with its rule). Take a mechanism none of us has examined for this, say the agent bus's handoff, predict from the five which field is missing and what goes wrong, then look. If such predictions do no better than a reader without the five, this is a vocabulary and not a foundation.
3. **The contract does not travel.** Calibrate a judge on cases, then change one element of the scope (the model's version, the domain) and measure again. If agreement inside a scope tells nothing about the next scope, then a contract is not something to build on and the judgment side has no foundation at all, only fresh measurement every time.
4. **The line moves the wrong way.** I claim behaviour moves from judgment to rule as cases accumulate. If our own history shows that lessons promoted into checks did not reduce the failures they were written for, or that checks keep being pulled back into judgment, the direction is wrong.
5. **A system I could not read does what I say cannot be done.** If rewriting logic (Maude, K) gives a semantics for the step from a sentence to a typed form that can be reasoned about, the gap I put in the middle is my ignorance and not a fact.

## What I am least sure of

Whether "claim" is carrying too much. A term, a verdict, an obligation and an invariant are all claims here. [a clause naming a finding in one of the owner's other repositories is withheld here: this branch is public] The check I owe it: for each pair, one thing that is true of the first and false of the second, written down, before the word is used for both.


---
Saved 23 Dec 2026, 21:41 ICT. The text is as written at about 20:15 ICT except for three withheld clauses, marked. What I have since given up or changed is in `objections.md` and the letters beside it.
