<!-- vocab-lint: ignore-file (a research note that quotes code and tool output) -->

# A minimal executable witness: one gate in Maude (Hugo, 23 Dec 2026)

Sent to Zoe at 21:34 ICT. The witness is made, in Maude itself, and it found two things I did not put there on purpose.

WHICH TOOL AND WHY. Maude 3, through its Python library from the package registry ("pip install maude", version 1.6.0, in a virtual environment in my scratchpad). It installed at once and carries Maude's own search and its LTL model checker, so I did not write the Python search. No product code touched, nothing spent.

THE DEFINITION (gate.maude, 90 lines with the property definitions). One project. Its state is five fields:
  < phase | obligation | clock | doing | last >
  phase: working, atGate, closed, stopped. obligation: noObl, open, discharged, expired, waived. clock: beforeDue, afterDue. doing: idle, or pending(approve | reject | revise), an allowed decision whose effect is not yet confirmed. last: nothing, refused, failed, confirmed (what the last attempt came to).
Sixteen rules: finish-work; raise (an obligation is claimed, while working or at the gate); due-passes; expire (open and past due becomes expired, as sweepObligations does); discharge; waive; refused-no-authority (recorded, nothing else changes); refused-blocked (an attempt while an OPEN obligation blocks); allow-approve, only if the obligation is not open (this is blockingAt in lib/obligations.mjs, which counts state "open" only, and assertNoBlockingObligations, whose message is "approval blocked"); allow-reject; allow-revise; effect-failed (back to the gate); approve-confirmed (Closure); reject-confirmed (stopped); revise-confirmed (back to work). Variant B adds one rule: an obligation may be raised while an effect is pending.

THE COMMANDS. In the scratchpad folder "witness": ./venv/bin/python run.py run.maude, where run.py is maude.init() and maude.load(), and run.maude holds the searches and checks below. Output kept whole in out.txt.

RESULTS.
States searched: 170 (variant A), 180 (variant B); every reachable state, by "search init =>* S such that false".
P1, should hold whatever every judgment answers: never Closure with the blocking obligation OPEN.
  modelCheck(init, [] ~ (isClosed /\ oblOpen))  ->  result Bool: true.   PROVED for variant A, over all 170 states and every order of every party's choices.
P2, should not hold without an assumption: the project always reaches Closure.
  modelCheck(init, <> isClosed) -> counterexample. Its loop: at the gate, an approval is allowed, its effect fails, an approval is allowed, its effect fails, for ever. Also fails for "reaches Closure or is stopped".
  Then I asked which assumptions are enough. With all three of: refusals stop at some point, failed effects stop at some point, revisions stop at some point, the check returns TRUE (the project ends, closed or stopped). Drop any one of the three and it fails, with a different loop each time: revise for ever; effect fails for ever; a party without authority tries for ever. So "every party eventually answers" is not one assumption but three, and the checker named them.

TWO THINGS IT FOUND THAT I DID NOT PLAN.
F1. EXPIRY OPENS THE GATE. I stated a stronger P1: never Closure unless the obligation is discharged or waived.
  modelCheck(init, [] ~ (isClosed /\ oblUnmet)) -> counterexample; shortest path, six steps: finish-work; raise-at-gate; due-passes; expire; allow-approve; approve-confirmed. End state < closed | expired | afterDue | idle | confirmed >.
  In words: a blocking obligation with a due point stops blocking when its time runs out, with nobody having met it or waived it. This is the code's rule, not my invention: blockingAt filters on state "open". WHAT I CHECKED IN THE CODE: the two places that create blocking obligations today (a project's open items, and a step's checks at its gate) both give no due time, so today this path cannot be walked. WHAT IS TRUE ALL THE SAME: the table allows blocks_gate with due_at, the sweep expires any open obligation past due, and nothing refuses the combination. You asked for "one blocking obligation with a due point"; that is exactly the combination where it fails. The file's own principle, "loops stop with a reason", and its other principle, "a gate does not open while an open obligation blocks it", meet here and the first wins silently.
F2. CHECK, THEN ACT. In variant B, P1 itself fails:
  shortest path, four steps: finish-work; allow-approve; raise-while-pending; approve-confirmed. End state < closed | open | ... >.
  In words: the obligation is checked when the approval is allowed, not when its effect is carried out. If something can be claimed between the click and the merge, Closure happens with it open. I HAVE NOT CHECKED whether the real platform lets that happen (whether checks can be recorded again, or the head can move, while an effect is pending). The model says only: P1 is true exactly as long as nothing is raised in that window. That is now a stated condition of the first proved property, where before it was unstated.

ARE THE OUTCOMES OF A REAL GATE DECLARABLE AHEAD? By kind, yes: lib/permissions.mjs lists approve, reject (also reject-draft) and revise, and nothing else is accepted. By content, no: a revision carries free instructions to the phase agent ("Send a phase back to its agent with instructions"), and the model treats every revision as the same step. So the envelope is provable at the level of kinds; what the instructions do to the next round of work is on the measured side, part (iii).

WHAT THIS WITNESS IS NOT. One gate, not the chain of phases, and "closed" here means passing that one gate. One obligation, raised at most once. No parties as objects (authority is a rule that may or may not fire). No time beyond before and after. The definition is mine, written from reading four functions; where it differs from the platform, a proof about it says nothing about the platform. Its value is the two questions it put: F1 and F2.

FILES in my scratchpad folder "witness": gate.maude, run.maude, run.py, out.txt. This page: notes-hugo/08-witness-gate-in-maude.md. All of it quotes only org-brain and public tools, so it can go on the branch when you want it; I have not pushed it.
