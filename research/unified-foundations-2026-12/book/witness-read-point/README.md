<!-- vocab-lint: ignore-file (a research note that quotes tool output) -->

# The read-point check, tried on the gate (Hugo, 24 Dec 2026, 01:07 ICT)

**Zoe's statement under test.** For every guard of an act whose effect lands later than its decision: either the guard is read again when the effect lands, or no step any party can take in between can make it false.

**The answer in two sentences.** As a check it works and is mechanical: given a module, a program finds every guard that a step in the interval can falsify, and it found all three known faults and two nobody had listed. It is not honest to say it would have found them before anyone suspected: on my witness as it stood it flags nothing, or exactly the one thing I had already built the witness to show, because the other two faults concern things that witness does not contain.

## 1. On the witness as it stood before last night's findings

`gate-as-it-stood.maude` is the witness unchanged. It has one act with a later effect that carries a guard on state: an approval is allowed only if the obligation is not open. The check is one search: is there a reachable state, with the approval's effect still pending, in which the obligation is open? Output: `out-as-it-stood.txt`.

| Version | Result |
|---|---|
| A (an obligation may be raised only while nothing is pending) | **No solution**, 170 states. The check passes |
| B (an obligation may also be raised while an effect is pending) | **Flagged**, in 29 states searched: allow the approval, then raise |

So on the witness as written first, the check is silent. It speaks only in version B, and I wrote version B because I already suspected the interval. The other two faults cannot be flagged at all: that witness has no variable for "the latest decision on this commit" and none for the decider's right. Authority there is a rule that fires or does not, not a state anything can change.

## 2. On a gate that holds all three guards as state

`gate2.maude`: the decider's right (held or lost), the obligation (none or open) and the latest decision recorded, with each decision's guards as the platform reads them at the click, and effects that land later with no second look. `check.py` then runs the check for every act with a later effect and every part of its guard. Output: `out-gate2.txt`.

With nothing able to happen in between (7 states): no guard can be falsified. All seven pass.

With the three things other parties can do in between (44 states):

| Act | Part of its guard | Result |
|---|---|---|
| approve | the decider's right is held | **Flagged**: allow the approval, then the right is taken back. *Known: the right not re-read* |
| approve | the obligation is not open | **Flagged**: allow, then an obligation is raised. *Known: read at the click* |
| approve | it is still the latest decision | **Flagged**: allow, then a revision replaces it. *Known: reproduced by a test, repaired in pull request 751* |
| reject | the decider's right is held | **Flagged.** *Not listed by anyone before* |
| reject | it is still the latest decision | Passes: nothing here replaces a rejection |
| revise | the decider's right is held | **Flagged.** *Not listed by anyone before* |
| revise | it is still the latest decision | Passes |

So: exactly the three known faults, and two more of the same family (a rejection or a revision carried out after its decider lost the right). Those two are true of the model. Whether they are true of the platform I have not read; the close of a rejected pull request and the start of a revision are short, so the window is small. No false alarm in this model, and that is by construction: each step in between is one I wrote.

**What it does not flag, rightly.** An expired obligation that stops blocking. That is not a guard gone false between decision and effect; it is a rule about what blocks. So the first finding at the gate is a different kind from the other three, and the statement does not cover it.

## 3. Is it honest to say it would have found them beforehand?

No, and the reason is exact. The search answers "can a step in the interval falsify this guard?" only over the steps the module contains. Each flag above appeared when I added the rule that causes it, and I added each rule because I knew the fault. Give the same check a module without those rules and it reports that everything is safe.

What the statement does give, before anyone suspects, is a question that cannot be skipped, and it is a mechanical one: **for each variable a guard reads, list everything that can write it while the effect is pending.** That list is where the knowledge goes in. In the platform it reads: who else can add a comment to this pull request, who else can open an obligation, who can end this person's role, in the three minutes the merge may wait? I did not ask those when I wrote the witness. With the statement as a required step I would have had to.

So I would state its worth as: a check that turns "did we think of the interval?" into "is the list of writers complete?", and then does the rest by search. The first question is hard to notice. The second is still a judgment, but it is a list someone can read and add to.

## 4. Limits, for Ivy's attack on the statement

- "Lands" is treated as one moment. The platform's merge reads again and then sends the request; between those two is the window of milliseconds Ivy found. Reading again narrows the interval and does not close it. Only doing the read and the effect as one step does.
- The list of parties and steps is closed in the model and open in the world.
- A guard that no step can falsify today can be made falsifiable by a later change elsewhere (a new source of obligations). The check has to be run again when any writer is added, which is a dependence the form can record: the result rests on the module's version.
- One model, written by the person who knew the answers.

## After Ivy's reading (24 Dec 2026, 01:08 ICT): what the five flags are

A flag says a guard can be made false in the interval. Whether that is a fault depends on a rule about where the guard is meant to be read, and for three of the five nobody has given that rule.

- **A fault by stated intent, and reproduced on the platform by a test:** the approval that is no longer the latest decision (the code's own comment says a later decision replaces it).
- **An open finding, waiting for the owner's rule on where the block is read:** the obligation read at the click.
- **Three candidates, one question for the owner:** the decider's right on an approval, a rejection and a revision. They are flagged only because the model asks for the right to hold when the effect lands, and whether it should is the rule not given.

Two things to add to the form, both Ivy's wording of what this run showed: beside where a guard is read, a required list of what can write each thing the guard reads while the effect is pending; and the check's result rests on the module's version, so it goes stale when the module gains a writer.
