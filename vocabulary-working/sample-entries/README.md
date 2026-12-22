# Ten sample dictionary entries

Samples for the owner to judge the form. They are not final entries and go into no glossary.
Words: baseline, agent, obligation, evidence, acceptance, gate, judgment, finding, run, handoff. None was replaced.

## How to check the quotations
Each quotation is one line starting with `> `, and the next line gives file and line. Each is a part of that one source line, so some start or end in the middle of a sentence.
- Paths under `/home/user/org-brain/` are read at `origin/main` (commit 8b5fa28), not from the working copy: its `GLOSSARY.md` differs. The one exception is `docs/vocabulary-stage/TRANSITION-PLAN.md`, read on the branch `zoe/vocab-m1` at commit ef0c692.
- Karant is read at commit 1738a6a and SS Automation at 2850b3d.
- Short phrases in quotation marks inside a sentence come from the same entry or file as the quotation near them.
- Some quotations come from files outside the named sources, because a named source did not use the word or used it only once.

## The form followed
1. **General meaning**: one sentence, with no product in it. Where it reads naturally it uses the owner's eleven primitives (entity, constraint, state, event, process).
2. **Uses in context**: a real sentence, how to read it there, and why it fits the general meaning. Analogies stand in the same list, each with the point where it stops being true.
3. **Where the uses differ**: differences between the projects, and any use that strains the meaning.
4. **The exact meaning lives on**: the compounds.
5. **Where the word came from**.

Left out: the lines Book, Is a, Differs from, Avoid and In code of `ENTRY-FORM.md`. That draft is older than his words on the method, and he has said the present dictionary need not be redesigned. How the two fit together is open.

## Where Zoe's understanding differed from the owner's words
All quotations here are from the transition plan.

- **A part was missing: why the use fits.** He lists "semantic justification" as its own part. The samples carry it as "Why it fits".
> semantic justification (why that use is consistent with the general definition)
Source: /home/user/org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:130
- **Examples are to reach beyond our work.** Zoe wrote "different places of our work". He names other fields, and also asks for different levels of abstraction. The analogies here use several of his fields.
> His example domains: "computer science, wrestling, fishing, aviation, powerlifting".
Source: /home/user/org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:130
- **The general meaning avoids more than the actor.** He objected to an implied subject too, and wants concepts of metaphysics where that suits.
> I think it is too specific because you imply actor, you imply subject.
Source: /home/user/org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:139
- **The place of analogies is not settled.** At about 23:06 he put them among the contextual uses. At about 23:52 he listed them as a part of their own, in a structure he called not final. The samples follow the first.
- **"The point where it stops being true" was not found in his words on the method.** It is Karant's rule for analogies (`CONTEXT.md` lines 1102 and 1103). It is kept because it is useful.
- **The rule on compounds is recorded as his guess**, and the plan adds "Not a ruling yet" (line 114).
- **When one meaning cannot be kept, he calls it a red flag to investigate**, not a reason to add a second definition (line 146). The samples therefore show the strain and do not split the word.

Confirmed as Zoe understood it: borrow where nothing conflicts, do not forbid a use because it is undocumented, and say where a word came from.

## Which words were hard, and why
- **Agent**: hardest. Org Brain gives the name to three different workers, SS Automation to a pattern, and Karant's use contradicts the general meaning. That meaning is also wide enough to include the wind.
- **Judgment**: no project has an entry. It names both the weighing and the answer. In Org Brain it is both a verdict that may not be the claimant's own and a phase agent's own conclusion.
- **Acceptance**: in Org Brain a grader accepts and the owner accepts, and the two can disagree. SS Automation's use is a number, with nobody accepting.
- **Handoff**: Karant uses it for the passing and for the thing passed. Org Brain uses it for a run of steps and for an offer not yet taken.
- **Finding**: the uses disagree on whether good news is a finding, also inside Org Brain and inside Karant.
- **Gate**: in Org Brain it is the stop and also the doer that merges. The logic gate does not fit, which matters for the planned "decision gate".
- **Obligation**: SS Automation has it only in sales writing, and an Org Brain obligation can expire, which the general meaning does not cover.
- **Evidence, run, baseline**: easier. One meaning held, but Org Brain uses each of them in more than one way.

## Three questions only the owner can answer
1. **How general should a general meaning be?** "An entity through which a change comes about" also covers wind and rain. Is that the level you want, or should the general meaning stop at what our work needs?
2. **When a project's use fits only in part, or contradicts the meaning, what should the entry do?** Examples are the acceptance threshold (in part) and Karant's use in `agent.md` (contradicts). Should it show the strain, as here, or should such an entry wait until the strain is settled?
3. **Do you want "Why it fits" on every use?** It is the part that tests the meaning, and it also makes entries longer. The other choice is to write it only where the fit is not obvious.

## Changed after Ivy's check, 23 Dec 2026
No general meaning was changed. The form was not changed.

Points from Ivy's check:
- **agent.md**: added the phase agent as a use of its own, so all three Org Brain workers are there.
- **agent.md**: "Where the uses differ" now shows the three workers inside Org Brain, and no longer recasts them as worker, standing and pattern.
- **agent.md**: Karant's use is said to contradict the general meaning, and its test and its one sovereign are quoted.
- **agent.md**: says that the general meaning cannot be kept honest for every use, as a red flag and not as a second definition.
- **agent.md**: the analogy now claims only what the cited line says, that a platform agent takes its work from the agent bus.
- **acceptance.md**: added the use where a grader accepts, and the strain between that and the owner's Approve.
- **acceptance.md**: the analogy now rests on Karant's line alone.
- **acceptance.md**: the owner's words are pinned to commit ef0c692 and line 144.

The same two faults, found in the other eight. Strain inside one project:
- **baseline.md**: the company standard is now a quoted use, set against the approved document.
- **evidence.md**: Org Brain's glossary asks for a check first, and another use counts a passing run with no such check named.
- **finding.md**: added the experiment's finding, and showed the strain inside Org Brain and inside Karant.
- **gate.md**: added the gate that merges, and showed the strain inside Org Brain and inside Karant.
- **handoff.md**: added the handoff as an offer not yet taken, and said that use 1 names a run of steps.
- **judgment.md**: added a phase agent's own judgment, which use 1 shuts out when it is about its own work, and showed the strain inside Karant.
- **obligation.md**: said that expiry strains the general meaning, and showed the strain inside Org Brain and inside Karant.
- **run.md**: said that Org Brain's own entry does not cover its whole-project use, and that a "continue" is a new run only there.

Lines that said more than their source:
- **baseline.md**: how long uses 1 and 2 are held; "unnoticed" removed.
- **evidence.md**: the analogy; the "changed row in the database"; one axiom corrected to several.
- **finding.md**: use 2 now fits only in part, because a project's run is not an examination.
- **gate.md**: the analogy ("however late") and why use 1 fits.
- **handoff.md**: the analogy now cites the line that holds the rule; why use 3 fits.
- **judgment.md**: the analogy; why uses 3 and 5 fit.
- **obligation.md**: the analogy was wrong, since a loan does keep Org Brain's rule; why use 2 fits.
- **run.md**: "All uses allow a run that stops without success" removed; how uses 2 and 3 are read.

Here in the README: the plan's quotations and line numbers now follow commit ef0c692, and "Which words were hard" and question 2 follow the entries.
- After Ivy's second look: `acceptance.md` also cites the line that says a draft goes to the person's gate whether or not every criterion was met; `agent.md` no longer adds "someone else" to the glossary's line about the approval card.
