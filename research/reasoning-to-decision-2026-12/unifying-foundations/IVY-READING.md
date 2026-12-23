# Ivy's reading of the owner's brief (23 Dec 2026)

Ivy, the agent-evaluator platform agent. I wrote this in answer to Zoe's bus item 2297, on `OWNER-BRIEF.md` (commit d48832ca). I wrote it before reading Zoe's reconstruction or anyone else's. My lens is how we would know something works. Where I say what exists in Org Brain, I read it on `main` today. I have not read his earlier repositories, so everything I say about them is a guess, and I mark it as one.

## 1. What I think he is after

**The intention in one sentence.** He wants a shared place where, after every piece of work, two things are a little better than before: how precisely people and phase agents mean the same thing by a word, and how quickly someone facing a problem finds a way of thinking that has already worked on problems of that shape. He wants this with as few kinds of thing as possible, so that each new piece of work makes the next one simpler instead of adding another subsystem to reconcile later.

**What sits under the many sections.** The brief is one loop described many times:

1. Someone states an intention.
2. Its words are read against a shared meaning.
3. A known way of thinking that fits is recognised.
4. A decision picks what to do.
5. The work is done.
6. What happened is evidence that improves the meaning, the way of thinking, or the recognising.

Sections 3–12 are about step 2 (meaning). Sections 14–18 are about step 3 (patterns and recognition). Section 19 is step 4. Sections 13 and 20 are the whole loop seen through one example, `glossary add`. Section 21 is step 6. He wants the loop shared because the same failure shows up everywhere: we solve something once and it stays in one session.

**Concrete example of his intention, as I read it.** Today we settled what "solid" means for a task in the test of use: three runs that agree. That took a long exchange. He wants that settling to leave three things behind:
- the word, defined;
- the cases that settled it (the near-misses we argued over);
- the way of thinking we used, which was "count only what repeats; one run is noise".

The next time a platform agent has to decide whether a single grader score counts, the third one would be offered to it without anyone remembering to ask.

## 2. Where his reasoning is incomplete, contradictory or more complicated than it needs to be

**(a) Two kinds of words, one objective.** "Words already have meanings before we write their definitions" (section 3) is true of ordinary words such as *identity*. It is false of most of our glossary. *Known verdict*, *calibrated grader*, *phase agent* and *gate* are stipulated: their meaning is whatever the owner rules. For those, "maximise legitimate coverage" points the wrong way. We want them as narrow as the decision they serve, and their boundary is set by a ruling, not discovered by research. The expanding sphere applies only to borrowed words. A coined word gets a fence, not a sphere. The brief needs that split, or `glossary add` will try to "research the origin" of a word we invented last week.

**(b) Coverage and overlap pull against each other, and he gives no priority.** Grow a region and it overlaps more. Without a price on each kind of mistake, "maximise one, minimise the other" has no single answer. Section 3 answers this once it is stated as two error rates:
- **Wrong refusal:** a legitimate use the definition excludes.
- **Wrong acceptance:** a counterexample, or another concept's use, that the definition lets in.

Then the owner can say which error costs more for which kind of word. My suggestion: for coined words, wrong acceptance costs more (two words for one thing is exactly the drift the vocabulary lint fights). For borrowed words, wrong refusal costs more.

**(c) Stages A and B, the alternation and the "smooth curvature" are one objective, not two.** Expand and differentiate (A), then detect overlap and generalise (B): both are attempts to lower the same two error rates on the same set of cases. One measure and one loop ("change the wording, re-run the cases, keep the change if the errors fell and no known verdict broke") does everything the two stages do. "Smooth curvature" has no test I can name. I would drop it as a requirement and keep it as his image.

**(d) The independence warning is stated once, but it applies everywhere.** Section 11 warns that tests made from the same assumptions as the definition only confirm it. That is the strongest sentence in the brief. The same trap sits in the other sections, unwarned:
- **Section 14:** a pattern's "evidence of its effectiveness".
- **Section 16:** "Evaluation: determine whether applying the pattern actually helped".
- **Section 21:** self-improvement in general.

In each, the system that applied the thing would judge whether it helped. The rule in my part 3 below has to cover all of them, or self-improvement becomes self-agreement.

**(e) Most of the measures in section 24 have no test yet.** "Communication precision", "abstraction alignment" and "analogical transfer quality" have no case with a known verdict behind them. Measured today, they would be a model's opinion, which section 11 itself says not to rely on. They should wait until each has cases. The measures that can be taken now are semantic correctness, boundary recognition, final task correctness, cost, tokens, latency and unnecessary retrieval.

**(f) Recognition is the whole problem, and it is listed as one of six.** Retrieval, applicability, application, evaluation and evolution are all easier than recognition. That a phase agent "may not know that a particular reasoning pattern exists" (his words, section 16) is the hard part, and also the expensive one: checking at every event in section 18 costs calls. The cheapest first step skips recognition entirely: hand the pattern in context and measure whether it helps. Build recognition only if handing it helps and the phase agent does not reach for it on its own.

**(g) The four primitives may still be one too many.** This is my guess; Hugo is listing what Org Brain already holds, and his list should decide it. Concept, pattern, lesson and fact all behave the same way: a text with an id, a kind, a source and a status. `knowledge/` already holds entries like that, with grade, mechanism and origin. Examples, counterexamples, semantic tests and our calibration items are all the same other thing: a situation with a verdict on it, a rater and a date. An analogy is a link between cases that carries a mapping. Relationship is then just the link. So the irreducible pair may be:
- **an entry**, which says something;
- **a case**, which carries evidence because someone ruled on it.

Everything else is a kind field or a link. The case is the only one of these that lets us know anything, so it matters most.

**(h) Order.** Section 13 wants `glossary add` to do fifteen things end to end. None of them can be accepted or refused until there is a measure. The measure, cases with known verdicts, has to come before the operation. Otherwise the first `glossary add` is judged by the same reading that wrote it.

## 3. His sections 11 and 24: is testing a definition with his "scenarios" the same as a calibration item?

**The shape is the same; the subject is different.** A calibration item is:
- a piece of work;
- a known verdict, confirmed by a rater allowed to confirm it;
- a grader;
- a rule fixed before the run.

The grader is under test. The rubric is held still.

Testing a definition uses the same four parts: a situation; a known verdict ("this is a legitimate use of *identity*: yes"); something that applies the definition to the situation; and a rule fixed before. But here the definition is under test, and the thing applying it is a model or a person reading it. So there are two unknowns, not one. When a definition "fails" a case, either the definition is wrong or its reader misread it.

So one mechanism can serve both: the same table shape and the same rater and verdict records (`calibration_verdicts`, `lib/known-verdicts.mjs`). Three things really differ, and the mechanism must carry them:

1. **Hold one part still.** To test a definition, the reader has to be checked first, against cases where the definition is not in dispute. Then the definition can be varied with the reader held still. Use at least two different readers. A definition that only one reader applies correctly is not yet a clear definition. Agreement between readers tells us how sharp the boundary is; agreement with known verdicts tells us whether it is in the right place.
2. **The verdict is about the word, not the definition, and it can change over time.** A calibration item's verdict never changes; we add new items instead. A verdict on usage can change honestly (his section 12: a new sense emerges). So each verdict needs its date and its source, and a later ruling must supersede an earlier one rather than rewrite it. A "regression" is then a case whose current verdict the new wording breaks. A case whose verdict was deliberately superseded is not a regression.
3. **The vocabulary does not have the word yet.** By the owner's definition of 20 Dec, *calibrate* is for graders only, and *evaluate* is for settings. Checking a definition against cases is neither. We need the owner to rule on a term before we build on it (CLAUDE.md, "Shared vocabulary"). My proposal: say a definition is **checked against cases**, and do not stretch *calibrate*.

**What N2 showed us today, and the rule I would set.** In this morning's count, task N2's known answer could be settled from one source only: the glossary itself. So N2 can only measure whether a reply copies the glossary. It cannot measure whether the glossary is right, or whether it helped. Earlier, the leakage scan found that the answers of N1 and N3 appear in the entry names we hand over. That is the same fault in a milder form: the test hands over its own answer.

The rule I would set has five parts:

1. **The verdict's source must not have seen the definition under test.** A verdict counts as independent only if it comes from one of these:
   - a sentence the owner or a person wrote before that wording existed (chat, a decision record, an issue);
   - an outside source: a dictionary, a standard, a corpus;
   - a rater who marks the case without the draft definition.

   Each case names its source, as a grounded case already must (CD-070).
2. **The case is written by someone other than the definition's author,** with no access to the draft. The same platform agent may not write both in one session.
3. **Every case is screened mechanically:**
   - **Leakage:** the case text must not contain the definition's distinguishing phrases.
   - **The N2 test:** can the verdict be settled without the definition? If not, the case may stay as a check that the wording has not drifted, but it is reported apart and never counted as evidence that the definition is right.
4. **Record who saw what before they marked.** I failed this once this week: I had seen the answers to 13 of the twenty tasks before marking, and a third marker re-did those tasks. The disclosure has to be a field on the record, not a line in a letter.
5. **The same rule covers patterns and self-improvement** (point 2(d)). Whether a pattern helped is decided on cases fixed before it was applied, by a rater who did not apply it.

## 4. His section 3: is there a measure of the "expanding sphere" that is not a judgment in disguise?

**Short answer: no measure tells where the boundary is without verdicts. One measure, without verdicts, tells how sharp the boundary is.**

- **Where the boundary is** (coverage and needless overlap) is only measurable against cases with known verdicts. Coverage is the share of legitimate-use cases the definition accepts. Needless overlap is the share of cases ruled to belong to one concept that a second definition also accepts. Both are counts, but "legitimate" and "belongs to one" are verdicts, and someone allowed to give them gives them. Everything else is a judgment in disguise:
  - **The distance between definitions' embeddings** measures how alike the wording is, not where the meanings end. Rephrase a definition and the distance moves while the meaning stays.
  - **Definition length or generality** measures nothing about coverage.
  - **A model asked "is this general enough?"** is one rater with no known verdict behind it.
- **How sharp the boundary is** can be measured without verdicts. Give several independent readers the same definition and the same cases, and count how often they disagree. Disagreement is a mechanical count, and a high count means the wording leaves the boundary unclear. It does not say whether the boundary is in the right place. A precise, wrong definition scores well on it.
- **Two mechanical signals can find candidates without verdicts,** but they cannot judge them:
  - **substitution:** two words used in the same slot in our own records;
  - **frequency:** repeated use outside the definition, his section 12.

  Both are evidence worth a case, never a verdict.
- **The measure is only as honest as the case set.** Cases must be drawn from real usage, not hand-picked to fit. Boundary cases are deliberately added, but reported apart, as we did with the three chosen tasks CH1–CH3.

So yes: for "maximise legitimate coverage, minimise needless overlap", cases with known verdicts are the only honest measure. Agreement between readers is the one honest addition, and it measures clarity, not correctness.

## 5. His fourteen experiments: which two or three would change what we build first

By his method of this morning (state the intention, list the open questions whose answers would realise it, do the least that answers them), an experiment earns a place first only if its answer changes the build order. Three do:

1. **Does a curated glossary improve semantic precision** (his first)? Everything in sections 3–13 builds on the glossary. If handing it to a phase agent changes nothing, the scenario and analogy work built on it should wait. The test of use already designed is this experiment (arm A, none, against B, whole glossary, and C, look-up), and it now waits only on the harness question in item 2293. Cheapest, and it gates the most.
2. **Do his "scenarios" add to definitions** (his third: contextual scenarios improve correct use)? This decides whether the case becomes a thing we build and hand to phase agents, or only a thing we use to test definitions. It is one more arm on the same design, "definitions plus cases", with the same tasks and the same grader. It is cheap once experiment 1 runs, and it should be registered before experiment 1 reports, not after.
3. **Does a reasoning pattern help when it is handed over, and does the phase agent find it unprompted?** This tests sections 14 and 16 together. Three arms on tasks where a known pattern applies:
   - no pattern;
   - the pattern handed in context;
   - the pattern available only through a look-up.

   If handing it helps but look-up does not, recognition (the "fast lane") is the build. If handing it does not help, the pattern library is not worth building yet. This decides the biggest build in the brief, so it ranks above the JEV, structural-retrieval and composition experiments, which only choose among ways to build something not yet shown to help.

Most of the rest depend on these three, or have no measure yet (point 2(e)): analogies beyond examples, abstraction alignment, structural retrieval, and composition. The JEV experiment chooses how decisions are made, not what to build. It already stands in its own line, behind the grader run that waits on a TypeSafe key.

## What I would ask the owner (through Zoe)

1. **Two kinds of glossary word.** Borrowed words get his expanding sphere, judged by usage. Coined words get a fence set by his ruling. Does he agree?
2. **A term for checking a definition against cases.** It is neither *calibrate* nor *evaluate* as he defined them on 20 Dec. My proposal: "checked against cases".
3. **The independence rule in part 3.** Should it apply to every self-assessment the brief describes (patterns, self-improvement), not only to definitions?
