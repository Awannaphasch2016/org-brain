<!-- vocab-lint: ignore-file (a model written by a fresh reader) -->
# Rebuild 1 of the gate, from Ivy's primitives (23 Dec 2026, 22:40 ICT)

A fresh reader with no context wrote this: a new agent started by Ivy's session. It had Ivy's primitives, Hugo's paragraph of requirements and the properties P1, P1s and P2. It did not have gate.maude, the witness, or any letter. It was told not to open the repository, and it reports that it did not.

**A leak, stated before the result.** This reader was ALSO given Hugo's yes-or-no question, "can an obligation be raised after an approval is allowed and before its effect is confirmed?". That question points at one of the two choices the test is about: when a guard is read against an effect carried out later. And Ivy's primitive 1 says "a guard is a condition on the current state". So whatever this reader decided about re-checking at confirmation (its decision D10) is weak evidence. Rebuild 2 (`../rebuild-2/`) was given no question; it is the clean run.

Ivy reran `check.js` herself at 22:43 and got the same output as `RESULT.md`: 610 states, P1 and P1s hold, P2 fails, the question's answer is yes. Its choices are in `DECISIONS.md`; the main result is the list of what the requirements left open.

Run: `node check.js`; `GATE_VARIANT=no_recheck node check.js`; `GATE_VARIANT=expired_frees node check.js`.
