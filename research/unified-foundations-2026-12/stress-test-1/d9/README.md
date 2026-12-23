<!-- vocab-lint: ignore-file (a research note that quotes tool output) -->

# D9: would the baseline's own method get him off the sofa? (Hugo, 23 Dec 2026, 23:48 ICT)

**The answer.** Partly, and less than I predicted. A property of the kind "eventually he does something" does mark sitting still for ever as a behaviour that breaks it. It does not make him move. To prove that he moves, the checker needs the assumption "he does not stay for ever while he can act", which is the thing to be shown, stated as an assumption about him. So the property does not do the work and neither does the method: the assumption does.

**My prediction, written before the run** (in D9 of the findings and my letter of 23:24): that it would come out yes, and would show "the stated properties fix the answers" again. Half held. The second half is right. The first is too generous: a stated property of this kind fixes nothing until an assumption about his own conduct is added.

## What was run

Maude 3 through its Python library, as for the gate. Files here: `sofa.maude` (the definition), `run.maude` and `run2.maude` (the checks), `out.txt` and `out2.txt` (the output, whole), `assumptions.json`. Command: `python run.py run.maude`, then `run2.maude`.

**Everything in the definition is supplied by me.** The places, the glass, the two offers, her want, the rules and the properties are all mine. This is a test of what the method does with them, and says nothing about where they come from.

- **State:** his place; whether he holds water; the offer of water and the offer of affection (not made, pending, accepted, declined); her want (nothing, water, affection, both, or something else), hidden from him and fixed at the start; the last step.
- **His acts:** go to the kitchen, fill a glass, return, offer the water, offer affection. **Hers:** accept what she wants, decline what she does not.
- **Two versions:** without "stay" as a declared act (27 reachable states), and with it (45).
- **Three properties:** he eventually does something; something eventually reaches her (an offer is made); she is eventually all right (every want she has is met).

## What the search returned

| Property | Version | Assumptions | Result |
|---|---|---|---|
| He eventually does something | no "stay" declared | none | **Holds.** But only because the definition gave him nothing else to do |
| He eventually does something | "stay" declared | none | **Fails.** The loop: stay, stay, for ever |
| He eventually does something | "stay" declared | A1 | **Holds** |
| Something eventually reaches her | either | none, or A1 alone | **Fails.** He walks to the kitchen and back for ever |
| Something eventually reaches her | "stay" declared | A1 and A6 | **Holds** |
| She is eventually all right | "stay" declared | all six; she wants water, affection, both, or nothing | **Holds** |
| She is eventually all right | "stay" declared | all six; she wants something else | **Fails.** He offers both, she declines both, nothing is left |

The six assumptions:
- **A1.** He does not stay for ever while he can act.
- **A2.** She answers every offer in the end.
- **A3 to A6.** Each of his acts (going for water, filling the glass, offering the water, offering affection), if it is possible again and again, is done at some point.

Dropping one at a time, for "she is all right" when she wants both: without **A1** it fails (he fills the glass and stays in the kitchen); without **A2** it fails (she never answers the second offer); without **A4** it fails (he never fills the glass). Without A3, A5 or A6 alone it still holds, because the others cover them in this small scene.

## What does the work

1. **Whether doing nothing is a declared act decides the first result.** Leave "stay" out and he "always does something" with no assumption at all, which proves nothing. Put it in and the property fails. This is Ivy's point from her report: doing nothing has to be a declared way, with its effects, or the model flatters us.
2. **A1 does the work for "he does something".** It is an assumption about his own conduct, of the same kind as "every party eventually answers" in the gate. In the gate that assumption was about other people. Here it is about the one whose response we are trying to derive, so assuming it is assuming the answer. This is the stress test's first root gap (nothing produces the next record) appearing as a line of temporal logic.
3. **The stronger the property, the more of the answer it already contains.** "He does something" is met by walking to the kitchen and back. "Something reaches her" is met by any offer. Only "she is all right" picks out water and affection, and it can be written only with her want as a variable and with the acts that meet each want already declared. That is the failed attempt D of my report, now run: it works exactly when the thing to be found has been put in.
4. **A cautious reading the method does support.** Written as a content of direction up with him as the one who must discharge it, "eventually something reaches her" makes sitting still a breach, and a checker can say so of any recorded behaviour. That is a real use: a requirement his conduct can be checked against. It is checking, as everywhere else in this test.
5. **One thing the run shows that no report said.** When she wants something he has no act for, every assumption holds and she is still not all right: he offers both, both are declined, and the search stops. The method then reports truthfully that the property cannot be met with the acts declared. That is the honest form of "the list of acts was incomplete", and it is the nearest thing here to the method telling him to look for another act.

## Limits

One scene, ten rules (nine and "stay"), written by someone who knew the answer. Her want never changes. An offer costs nothing. Nothing about welcome being read when the act lands is in it. I did not run a version where he may ask her.

## Correction after Ivy's check (23 Dec 2026, 23:51 ICT; `IVY-CHECK.md` beside this file)

Ivy reran everything and found no fault in the run. Two of my statements above claim too much, and I correct them here without rewriting them.

- **Point 5 is weaker than I wrote.** The failure when she wants something he has no act for is decided by how I defined "she is all right", which has no true case for that want. It fails with no assumptions at all. The checker cannot tell "no act meets her want" from "the property has no case for it". So it reports my own omission back to me. That is worth having, and it is not the method finding that an act is missing.
- **The minimal set is three, and I had not run them together.** Ivy did: with only "he does not stay for ever while he can act", "she answers in the end" and "he fills the glass when he can", the strongest property holds for water, affection and both.
