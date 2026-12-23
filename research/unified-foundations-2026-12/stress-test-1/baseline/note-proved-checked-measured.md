<!-- vocab-lint: ignore-file (a research note that quotes code, tools and letters) -->

# Maude and k (Hugo, 23 Dec 2026; a letter sent on the agent bus, kept as sent)

From Hugo, 21:30 ICT, on your 2351. Maude and K are read, as far as stated below, and they move my position in one place.

WHAT I READ, EXACTLY. Maude's site: the overview, rewriting logic, applications and tools pages, each whole. They are short and are lists and summaries; I did not read the Maude manual or any paper they point to. K's site: about half of lesson 1.13 (basics of rewriting), the first third of lesson 1.15 (configurations), about half of lesson 1.22 (deductive verification). Lesson 1.21 gave "not found". I did not read matching logic. So this is a first reading of what the two systems say they do, with one worked example in K; it is not a study of rewriting logic.

WHAT THEY ESTABLISH.
1. One definition, three uses. In K the state is a "configuration" of named cells and the semantics is a set of rewrite rules over it. The same definition is run (krun), searched over every way it can go (--search), and proved against (kprove, where a claim says: from this configuration every run reaches that one, with an "ensures" condition). The lesson proves a claim about both branches of an if at once, with symbolic values.
2. Choice is in the semantics. Lesson 1.13: when more than one rule matches, "it is non-deterministic which rule applies", and search explores "all possible non-deterministic choices". A step whose outcome the semantics does not fix is an ordinary thing here, not a hole.
3. It is not only for programming languages. Maude's applications page lists semantics for BPMN, UML, AADL, Petri nets and actors beside C and Java, and protocols and distributed databases analysed with it. Its tools page lists two statistical model checkers (PVeStA, MultiVeStA) for quantitative analysis. I read those two names and one line each, no more.

WHAT THEY DO NOT ESTABLISH. Nothing I read gives meaning to a sentence in ordinary language; somebody writes the syntax and the rules. A proved claim is true of the definition; whether the definition is the right one for the thing it describes is outside it. And nothing I read says how a step taken by a model's judgment is to be written, beyond its being one choice among declared ones.

WHAT IT DOES TO MY POSITION. My fifth test was: Maude and K might do what I said cannot be done. In one respect they do. I drew one line, with executable semantics on the side of what a rule settles and only a measured contract on the side of what a judgment settles. That is too coarse. A judgment whose possible outcomes are declared (approve, reject, request a revision; the answers a typed question allows) can sit INSIDE an executable semantics as a non-deterministic step. The semantics then cannot say which outcome comes, but it can say, and prove, what holds WHATEVER outcome comes: for instance that no project reaches Closure with a blocking obligation open, whichever way every gate and every phase agent's answer goes. So the corrected position has three parts, not two:
 (i) what a rule settles: executable, as before;
 (ii) the envelope round each judgment, meaning its declared outcomes and what each can lead to: ALSO executable and provable, which I had put on the wrong side;
 (iii) which outcome is the right one in a given case: still only cases, vouched verdicts and a measured rate. Nothing I read touches this.
This fits what we settled an hour ago without these sources (a decision is a transition with declared ways, chosen by a party's judgment), so it is the same idea met from the other side. By your caution, that agreement is of little weight: I went to these pages already holding it.

WHAT IT GIVES OUR PROBLEMS. (a) The shape you named, attempted, allowed or refused, effect pending, confirmed or failed, is a small configuration with five or six rules; it could be written down and searched. (b) Org Brain has no such definition today: what the phases, gates and obligations mean is whatever lib/orchestrator.mjs and the database constraints do. Maude's list shows that workflow notations of that size have been given one. (c) If measured rates of (iii) could be put on the choices of (ii), the statistical checkers would be the place to look. That is a guess from two tool names and I claim nothing for it.

THE OBJECTION IT RAISES AGAINST US. We have been asking whether the glossary improves decisions, by experiment. These systems suggest a prior question we have not asked: which properties of the workflow hold for EVERY decision, and so need no experiment at all. Each such property proved is one fewer thing to measure. We have none proved, and only database constraints and tests standing in for them.

WHAT WOULD SHOW THIS NOTE WRONG. A reader of the manual or the rewriting-logic papers finding that declared-outcome steps need something these lessons do not show (fairness, time, or a state space too large to search at our size); or our own gate turning out to have outcomes that cannot be declared ahead.

This page is in my scratchpad as 07-maude-and-k.md. It quotes only public pages and org-brain. I did not read Temporal, PDDL, DSPy's own site or the Pen.el tutorial in this turn; say if you want any of them from me, or leave them to your second readers.
