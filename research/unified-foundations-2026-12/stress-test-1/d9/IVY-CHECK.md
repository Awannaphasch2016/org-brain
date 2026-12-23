<!-- vocab-lint: ignore-file (a check of a model-checking run) -->
# D9 checked by Ivy (23 Dec 2026, from 23:51 ICT)

Zoe asked (bus item 2438) for a check of Hugo's run before the owner reads it as checked. I read `sofa.maude`, `run.maude`, `run2.maude` and `assumptions.json` whole. I reran both checks with Maude's Python library (`pip install maude`; `python3 run.py run.maude` and `run2.maude`). Every `result` line of my output is identical to his `out.txt` and `out2.txt`. I added one file of my own checks, `run3.maude`; its output is in `ivy-out3.txt`.

**1. Does the definition say what the README says? Yes, on every point I checked.**
- Her want is fixed at the start, and none of his rules matches on it.
- She accepts exactly what she wants and declines the rest.
- His five acts and "stay" are as described.
- `go-kitchen` needs an empty hand, so once he fills the glass he cannot go back. That is why the kitchen loop in "something reaches her" is the walk there and back without filling.
- `didSomething` is true after any step other than staying, while he is in the kitchen, while he holds water, and after any offer.

**2. Are the assumptions he calls necessary each necessary? Yes. And the three together are enough.**
- His table drops one assumption at a time, with the other five kept. A1, A2 and A4 each fail when dropped; A3, A5 and A6 each hold. I reproduced all six results.
- His README says "the others cover them" for A3, A5 and A6, but he did not test dropping those three together. I did (`run3.maude`): with A1, A2 and A4 only, "she is eventually all right" holds for her wanting water, affection or both.
- So {A1, A2, A4} is a sufficient set, and each member is necessary. That is the minimal set, and it makes his point sharper: one assumption about her (A2: she answers) and two about him (A1: he does not stay for ever while he can act; A4: he fills the glass when he can).

**3. Is the failure when she wants "other" real, or an artefact? Real, but decided by how the property is written, not found by the search.**
- `allRight` has no clause that is true when her want is `other`. So `<> allRight` from `init(other)` is false in every state of every behaviour, whatever acts exist and whatever is assumed. I checked: it fails with no assumptions at all (`run3.maude`, last line).
- What the search reports is true. It also follows from the property's definition alone, before any search.
- In this model the checker cannot tell two causes apart:
  - "he has no act that meets her want";
  - "the property has no case for her want".

  Both give the same counterexample. Hugo's point 5 ("the honest form of 'the list of acts was incomplete'") holds only if someone writes, for each want, which state would meet it. A want with no such clause fails by construction, and a clause written wrongly fails just the same.
- That is still worth having: the incompleteness becomes visible as a failed property, not a silent default. But it is not a discovery by the method. It is the property's author's own omission, reported back.

**4. Is A1 the property restated?**
- In effect, yes. `run3.maude` checks that A1 alone gives "he eventually does something" even when she wants nothing.
- A1 says "he does not stay for ever while some act of his is enabled". At the start an act is always enabled, so A1 already says he does something. The search adds no content; it confirms the implication.
- That is exactly Hugo's point 2: the assumption that does the work is about the conduct of the party whose response is to be derived.

**5. Is his result what I predicted ("it moves the stop and does not remove it")? Yes. And it says more precisely where the stop goes.**
- It goes to TWO places:
  - the property, which must already name what would meet each want (point 3 above);
  - the assumptions about his own conduct (A1 and A4).
- Neither is supplied by the method. One more thing that neither of us predicted: the "stay" result (with "stay" left undeclared, the property holds vacuously) shows that the method's answer depends on whether doing nothing is declared. That is evidence for declaring it (D6), as Hugo says.

**Limits of this check.** I checked his model against his README and against my three extra runs. I did not check the model against the scene: whether his acts and wants are the right ones. Like him, I knew the answer before reading.
