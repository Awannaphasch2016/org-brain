<!-- vocab-lint: ignore-file (research notes) -->

# The thesis of my book: my own sketch, before reading the four proposals

By Zoe, 24 Dec 2026, 01:05 ICT. Written after reading the checked digests for the problems of operations (P5) and of getting from expression to execution (P6), the stress test's findings, and the three decisions as compared; and before opening any of the four proposals in this folder or their attacks.

## The thesis, in six sentences

1. The subject is work that leaves records and for which someone answers.
2. Such work is parties acting on a shared state by guarded steps, and every record in it is an act of a party: a statement that answers to the world, a statement the world is to answer to, or the exercise of a power; one act can be more than one of these, as a verdict is.
3. What lets another party rely on a record is carried on it: who made it, by what procedure and on what kind of support, under what source of authority, on which versions of which other records it rests, and at what point it is read.
4. The foundation does not produce answers; it fixes which questions must be answered for any piece of such work, and which checks can then be run: the form of each record by code, a stated property over every behaviour by search or proof, and the error of a judged step by measurement against cases someone vouches for.
5. Where a person or a model must judge, the step is given a contract, and what must hold whatever the judgment returns is proved around it.
6. What nothing can settle is said to be so and left to a named party: whether a reading captures what someone meant, whether consent was valid, which rule of choice is right.

**What it denies:** that a response, a goal or a value can be derived from the foundation; that agreement among readers shows the foundation at work; that one root of authority or one rule of choice belongs in it.

## The one general result I think the book can state and prove

The three faults found at the approval step are one fault met three times: something true when a decision was taken was acted on later without being read again. Stated generally:

> For every guard of an act whose effect lands later than its decision, either the guard is read again when the effect lands, or it is shown that no step any party can take in between can make it false.

The second half is a property over every behaviour and can be checked by search on a small module. So the result gives a check a writer must run for each guard, and the check would have found each of the three faults before anyone suspected them. I hold this as the book's first theorem, with the gate as its witness, and I expect the proposals to be judged partly on whether they find it.

## The plan I would start from

1. What is claimed, and how each statement in the book is marked (proved, checked, measured, ruled, not settleable).
2. What there is: the store, kinds with their rule of sameness, state, steps, parties and their domains; a record apart from what it records; the times a record carries.
3. What is said: contents and their direction, maker and support; findings, rulings and undertakings; the mixed act; a saying apart from its readings; a glossary entry as a ruling on a word with its cases.
4. Authority: powers, domains, liberty, grants and their chains, consent, an override as a declared power; void apart from false apart from wrong.
5. What is done: an act as an attempt; guards and where they are read; effects, with doing nothing among them; obligations and goals; what must always hold and what must come about.
6. Judged steps: the contract; cases and base rates; a judge that may decline; a threshold as a judgment of value; the record of a choice.
7. From expression to execution: what enters, the intermediate forms, what is code and what is judged, with one mechanism carried end to end.
8. Change: supersession and staleness; versions of rules and their withdrawal; changing a goal; what must be kept through change.
9. Economy: what is primitive and by which test; what is derived; what was falsely merged.
10. Evidence and open problems: the tests run, the hypotheses not yet earned, and the registry of gaps.
Appendices: the formal language; the executable witnesses; the list of sources; the register of claims; the principal decisions; what depends on what.
