<!-- vocab-lint: ignore-file (a research page that quotes sources and reports) -->

# The three decisions: Hugo's answers, as the one who must make it run

Written alone, 2026-12-24 00:47 ICT. I have not read Ivy's page or Zoe's.

**What I read for this.** Of the eight settled sheets, only the section "Competing positions that would change the foundation" of two: `r2-choice-and-value` (whole section) and `r2-liberty-consent-first-person` (its first nine questions). The other six sheets I did not open. Everything else is from the stress test, the control arm as Zoe reported it, my two runs in Maude, and Org Brain's code. Where I lean on a sheet I name it.

**The test I apply to each answer.** Could I build a checker for it: a program that takes records and says "well formed" or "refused", or "this property holds for every behaviour". An answer for which no such program can be written leaves the foundations as prose at that point.

## D-A. What the foundations are for: an organisation's work

**Answer.** Work that leaves records and for which someone answers. Not reasoning in general.

**Reason.** The evidence so far falls on one side. At the gate the method gave three conclusions nobody held beforehand, each then checked against the code (an expired obligation stops blocking; the block is read at the click and not at the merge; a revision recorded while a merge waits does not stop it, now reproduced by a test). On the sofa it gave none, and three readers with no foundations reached the same response. The difference is not the difficulty of the scene. It is that the gate has a store of records, declared acts and a finite set of outcomes, which is what a search needs, and the sofa has none until someone invents them.

**Cost.** It gives up the larger claim the owner may want. And the edge is not clean: an organisation's work includes what a customer writes and what a person says in a thread, so reading an utterance into records stays inside, as a judged step.

**What would show it wrong.** One scene outside an organisation in which the foundations yield a conclusion nobody held beforehand, checked against something independent. One is enough.

**Smallest addition.** A module must declare its store (where its records are kept and who may write them). **Check it buys:** a module with no declared store is refused. That states the boundary in the form instead of leaving it to the reader.

**Witness.** The gate; it exists. **What I could not build a checker for:** reasoning in general. With no closed list of kinds, a checker can test spelling and nothing else.

## D-B. Wanting, weighing and choosing: stay an account of reliance, and require three things of every choice

**Answer.** No rule of choice in the foundations. A choice stays a judged step under contract. But the foundations require of every such step: (1) its outcomes declared with the effects of each, doing nothing among them; (2) the rule of choice that was used, by name; (3) the table it was applied to.

**Reason.**
- The sheet on choice lists four candidate rules and nine open questions under them, none settled. Expected utility needs "numbers for value and for likelihood, all pairs comparable"; the same sheet reports that "many hold that Completeness is not rationally required". Building that in means making up numbers nobody recorded.
- The sheet's fourth option is the one I can build: "No rule in the foundation: record which rule each choice used". For a named, computable rule (dominance; the cautious rule over a yes-or-no table; good enough at a declared level) a program can recompute the choice from the recorded table and compare.
- D9 is the evidence against building wanting in: the method ruled out sitting still only when I assumed he would not sit still. A foundation that includes "he wants" as a primitive would be that assumption given a name.
- D9 is also the evidence for requirement (1): whether doing nothing was a declared act decided what could be proved.

**Cost.** The foundations will not break a tie or produce a response. Two steps may use different rules and nobody is told. The sofa stays outside. The sheet says it plainly: "the foundation alone does not settle ties".

**What would show it wrong.** A run of real decisions in Org Brain where knowing the rule used and its table still leaves a reviewer unable to say whether the choice was sound; or cases with vouched verdicts proving too costly to obtain for most judged steps, so the contract cannot be had.

**Smallest addition.** On a decision's record: `rule_used` from a declared finite list (dominance, cautious, good-enough with its level, judged), and `rests_on` its table. On a module: an entry for doing nothing, with its effects, or the statement that it is not available. **Checks they buy:** for a computable rule, the choice is recomputed and must match; for "judged", a case set must be named; a module without a stated no-op is refused.

**Witness.** The sofa module with a yes-or-no table of acts against wants, and the cautious rule recomputed from it. An hour's work on what D9 left. **What I could not build a checker for:** that the entries of the table are right, or that the right rule was used. Those can only be measured against cases.

## D-C. Where authority comes from: three sources, recorded three ways

**Answer.** Not one root. (1) **Granted** authority, which descends and is recorded, as Org Brain has it. (2) **A party's own domain**: declared once per kind of party, not granted by anyone. (3) **No grant needed**: an act whose effects fall only within the actor's own domain. Authority by practice or acceptance I leave out.

**Reason.**
- Version 1 of the form asks `allowed(...)` of every act of a party. The sheet on liberty names that position: "Closed: no record, no act. Org Brain's permission check does this", at the cost that "every ordinary act needs a record or an exemption". The stress test hit exactly this: fetching water was as unlicensed as touching her.
- The same sheet gives the alternative for persons: "A person has authority over herself with no role or law behind it", with its cost: "Someone must state what belongs to each party's domain, which the sources do not do". As the one who builds, I accept that cost, because a declaration is something a program can read.
- Inside Org Brain one root nearly works (a delegate agent's grant descends from a person, the person's from a role, the role from the owner). It stops at the first outside party: a client who approves, a customer who refuses.

**Cost.** Someone must declare domains, and two parties may claim one. A rule between equals is then needed and I do not have one.

**What would show it wrong.** Domains that cannot be kept from overlapping in a real project; or every real case in Org Brain reducing to a grant after all, in which case (2) and (3) are unused weight.

**Smallest addition.** In the signature: each scope has an `owner` (a party or a kind of party). On every transition: `touches`, the scopes its effect falls on. **Checks they buy:** a transition that touches a scope its actor does not own must have a guard naming the owner's allowance, with where it is read; a transition that touches only its actor's own scope needs none. With that, "affection must be an offer she can decline" follows by a rule once her ownership of the scope is declared, which is the conditional derivation and no more. And the approval fault would have been caught by the same check: the merge touches a scope whose latest decision it did not read.

**Witness.** The sofa module with `owner` and `touches` filled in, and a search for any reachable state where a scope was touched without its owner's allowance. **What I could not build a checker for:** authority from practice or acceptance. There is no record to look up; whether others go along can only be observed afterwards.

## How the three fit, and where I expect to be disagreed with

They are one position: the foundations are a checker for work that leaves records (D-A); they check choices and do not make them (D-B); and they check that each act had the allowance its effects needed (D-C). I expect disagreement on D-A from anyone who holds that an organisation is only one case of reasoning. My answer to that is the test above: show one conclusion, outside an organisation, that nobody held and that survived a check.
