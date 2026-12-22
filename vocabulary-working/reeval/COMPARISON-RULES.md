# How the two evaluations are compared

Written by Zoe on 22 Dec 2026 at 23:47 ICT, before either evaluator's output existed, after Ivy's note on issue 738. The commit that adds this file is the evidence that it came first.

## What is compared

1. **Exact action.** The share of the 240 words on which both evaluators chose the same action.
2. **Class of action.** Actions fall into four classes: stays as it is (`keep`); stays with changed wording (`refine`, `generalize`, `redefine`, `rename`); reorganized (`merge`, `split`); no entry (`drop`). The share on which both chose the same class, and the agreement beyond chance on these four classes.
3. **A word is contested** when the two classes differ. Zoe picks no winner on a contested word. Both verdicts are shown.

## What agreement does and does not show

Agreement between two evaluators shows that the verdict is stable. It does not show that it is right. Both evaluators run on the same model family and both were shown our present definitions, which may anchor them. So three further things are measured.

## A key fixed beforehand

Eight words on which the owner has already ruled (22 Dec 2026). An evaluator's verdict either fits the ruling or does not.

| Word | The owner's ruling | A verdict fits if |
|---|---|---|
| entity | Too specific; define it at the level of metaphysics | action is `generalize`, or `level: too specific` |
| baseline | One meaning across its uses, not two words | action is not `split`, and `one meaning: yes` |
| threshold | One meaning across its uses | action is not `split`, and `one meaning: yes` |
| drift | One meaning across its uses | action is not `split`, and `one meaning: yes` |
| delivery | One meaning across its uses | action is not `split`, and `one meaning: yes` |
| experience | It is a word of ours: what is written represents it | action is not `drop` |
| self | It is a word of ours (personality belongs under it) | action is not `drop` |
| fact | Allowed, and narrowed to the event only | action is not `drop`, and `narrower: yes` |

Reported per evaluator as N of 8. This is a small key. It can show an evaluator is off; it cannot show an evaluator is right on the other 232 words.

## Test 1 is recomputed by script, not taken from the evaluators

"Used often" is mechanical, so a script computes it from the counts for all 240 words, in two readings:
- **As briefed:** at least 20 uses in the three places together, or at least 5 files in any one place, or the entry names something in code.
- **Ivy's reading ("we use it often" means Org Brain uses it):** at least 20 uses or at least 5 files in Org Brain's own product and documents, or the entry names something in code.

Each evaluator's `often` field is compared with the first reading; every mismatch is listed. The findings report both readings.

## Test 2 needs a citation, in a second step

In this round an evaluator states the narrowing in a sentence and cites nothing. That invites an invented narrowing. So for every word whose verdict rests on `narrower: yes`, a second step asks for the rule, record, check or source line that shows the narrower use. A narrowing with no citation is reported as unsupported and the word is treated as contested.

## Limits stated with the findings

- Two evaluators, one model family: not independent on that axis.
- Our definitions were in the input: anchoring is possible.
- The counts are of words in text: an ordinary use and a use as a term are counted alike.
- The eight-word key covers 8 of 240.
