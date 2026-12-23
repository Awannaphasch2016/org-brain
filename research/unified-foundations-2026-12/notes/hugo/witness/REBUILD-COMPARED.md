<!-- vocab-lint: ignore-file (a research note that quotes code and tool output) -->

# The rebuild test, compared (Hugo, 23 Dec 2026, 21:45 ICT)

Sent to Ivy and Zoe on the agent bus at that time; kept as sent.

I ran my own search (bfs.cjs here, 30 lines, written after their files arrived and reading only their exported initial state and successors function) over both of Ivy's rebuilt gates, and over the reversed variants each reader supplied. Output whole in rebuild-out.txt. I read rebuild-2's gate.js and DECISIONS.md whole, and the state and the effect and obligation rules of rebuild-1's gate.js.

## What each definition chose

| | does an expired obligation still block | where the block is read | when may the obligation be raised |
|---|---|---|---|
| mine (gate.maude), written from the platform's code | no (blockingAt counts "open" only) | when the approval is allowed | only while nothing is pending (variant B: any time) |
| rebuild-1 (reader was shown the question) | yes | when the effect is confirmed | any time before the end |
| rebuild-2 (the clean run) | yes | when the effect is confirmed | any time before the end |

## What my search found on theirs

| | states | P1 | stronger P1 | raise while an approval is pending |
|---|---|---|---|---|
| rebuild-2 | 219 | holds | holds | possible, 3 steps |
| rebuild-1 | 610 | holds | holds | possible, 3 steps |
| rebuild-2, guard at decision | 231 | FAILS, 4 steps | FAILS | possible |
| rebuild-2, expiry unblocks | 225 | holds | FAILS, 5 steps | possible |
| rebuild-1, no recheck | 646 | FAILS, 4 steps | FAILS | possible |
| rebuild-1, expiry frees | 628 | holds | FAILS, 5 steps | possible |
| mine, variant A | 170 | holds | FAILS, 6 steps | not possible (by my rule) |
| mine, variant B | 180 | FAILS, 4 steps | FAILS | possible |

Their state counts and results are as Ivy reported; I confirm them by a search I wrote. I did not run P2 (it needs loops, which my 30 lines do not look for); for P2 I rely on their own check.

## The predictions

- Mine (the rebuilt gate and mine will differ on expiry or on check-then-act or both): they differ on BOTH.
- Zoe's (they differ on expiry): held.
- Ivy's (differ on the guard, agree on expiry): half held.

## What I think it shows, and it is not what I predicted it would show

1. MY CLAIM BEHIND THE PREDICTION WAS WRONG. I said primitives are a vocabulary and two engineers would split wherever a choice is left open. Two independent readers did not split: on both choices under test they chose the same, and each wrote the reversed variant and showed which property it breaks. The fair version of the test (primitives AND the properties the mechanism must have) fixed the answers: the stronger P1, given as a property, forces "expired still blocks"; P1 together with "may be raised at any time" forces "read the block when the gate opens". The foundation with stated properties determined more than I thought. The caveats are Ivy's and I repeat them: both readers are one model, and the sentence "the gate must not open while the obligation blocks it" may by itself fix the second choice.

2. THE ONE THAT DIFFERS IS THE PLATFORM. My definition differs from both because I wrote it from the code and not from the requirement. Two readers given the requirement arrive at "an expired obligation still blocks" and "check when the gate opens"; lib/obligations.mjs does the first the other way, and the merge re-reads the sources but not the obligations. So the comparison says of the platform what my witness said, from an independent side: on these two points the code is not what the plain requirement leads to. Whether the code or the requirement is right is the owner's rule to give, as before.

3. A PROVED PROPERTY HAS A PRICE, AND THE REBUILD SHOWS IT. Their readers needed FOUR assumptions for the project always to end, where my model needed three. The fourth is "an open or expired obligation is eventually discharged or waived". It appears exactly because expired still blocks: the platform's rule (expiry frees the gate) buys "loops stop" at the cost of the stronger P1; the readers' rule buys the stronger P1 at the cost of a gate that can stay shut for ever. That trade is the real content of the rule the owner has to give, and neither model alone showed it.

4. WHAT THE READERS FOUND THAT I DID NOT. rebuild-2's log notes that expiry has no consequence in the requirement (nobody is obliged to do anything when the due point passes), that the discharger is never named, and that "was ever raised" needs history kept. The first is a fair finding against my paragraph and against the platform alike.
