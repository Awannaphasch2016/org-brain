# Ten sample dictionary entries

Samples for the owner to judge the form. They are not final entries and go into no glossary.
Words: baseline, agent, obligation, evidence, acceptance, gate, judgment, finding, run, handoff. None was replaced.

## How to check the quotations
Each quotation is one line starting with `> `, and the next line gives file and line. Each is a part of that one source line, so some start or end in the middle of a sentence.
- Paths under `/home/user/org-brain/` are read at `origin/main` (commit 8b5fa28), not from the working copy: its `GLOSSARY.md` differs. The one exception is `docs/vocabulary-stage/TRANSITION-PLAN.md`, read at `origin/zoe/vocab-m1`.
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
Source: /home/user/org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:114
- **Examples are to reach beyond our work.** Zoe wrote "different places of our work". He names other fields, and also asks for different levels of abstraction. The analogies here use several of his fields.
> His example domains: "computer science, wrestling, fishing, aviation, powerlifting".
Source: /home/user/org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:114
- **The general meaning avoids more than the actor.** He objected to an implied subject too, and wants concepts of metaphysics where that suits.
> I think it is too specific because you imply actor, you imply subject.
Source: /home/user/org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:123
- **The place of analogies is not settled.** At about 23:06 he put them among the contextual uses. At about 23:52 he listed them as a part of their own, in a structure he called not final. The samples follow the first.
- **"The point where it stops being true" was not found in his words on the method.** It is Karant's rule for analogies (`CONTEXT.md` lines 1102 and 1103). It is kept because it is useful.
- **The rule on compounds is recorded as his guess**, and the plan adds "Not a ruling yet" (line 98).
- **When one meaning cannot be kept, he calls it a red flag to investigate**, not a reason to add a second definition (line 130). The samples therefore show the strain and do not split the word.

Confirmed as Zoe understood it: borrow where nothing conflicts, do not forbid a use because it is undocumented, and say where a word came from.

## Which words were hard, and why
- **Agent**: hardest. The projects use it for a worker, a standing and a pattern. The general meaning is wide enough to include the wind.
- **Judgment**: no project has an entry. It names both the weighing and the answer, and Karant's use is narrower than Org Brain's list of values.
- **Acceptance**: SS Automation's use is a number, with nobody accepting.
- **Handoff**: Karant uses it for the passing and for the thing passed.
- **Finding**: the projects disagree on whether good news is a finding.
- **Gate**: the logic gate does not fit, which matters for the planned "decision gate".
- **Obligation**: SS Automation has it only in sales writing.
- **Evidence, run, baseline**: easier. One meaning held, and the uses differ in what the context adds.

## Three questions only the owner can answer
1. **How general should a general meaning be?** "An entity through which a change comes about" also covers wind and rain. Is that the level you want, or should the general meaning stop at what our work needs?
2. **When a project's use fits only in part, what should the entry do?** Examples are the acceptance threshold and Karant's "agent". Should it show the strain, as here, or should such an entry wait until the strain is settled?
3. **Do you want "Why it fits" on every use?** It is the part that tests the meaning, and it also makes entries longer. The other choice is to write it only where the fit is not obvious.
