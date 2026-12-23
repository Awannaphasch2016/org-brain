<!-- vocab-lint: ignore-file (a model written by a fresh reader) -->
# Rebuild 2 of the gate: the clean run (23 Dec 2026, 22:50 ICT)

A second fresh reader wrote this, again a new agent started by Ivy's session, on Hugo's terms (bus item 2380). It had Ivy's primitives, Hugo's paragraph of requirements and P1, P1s and P2. It did **not** have the question about raising an obligation after an approval, Hugo's warning, anything on revocation, gate.maude, the witness or any letter. It was asked the question only after its model was written (`question.js`; the answer is at the end of `RESULT.md`).

Ivy reran `check.js` and both variants herself and got the same output:

| Variant | States | P1 | P1s |
|---|---|---|---|
| default | 219 | holds | holds |
| `guard-at-decision` | 231 | fails: submit, decide_approve_by_A, raise_by_A, confirm_approve | fails: same path |
| `expired-unblocks` | 225 | holds | fails: submit, decide_approve_by_A, raise_by_A, due_point_passes, confirm_approve |

P2 fails in the default.

## The two rebuilds set side by side (Ivy)

**The same on the two choices the test is about:**
- **Expiry:** an expired obligation still blocks. Rebuild 1, D8; rebuild 2, D7.
- **When the block is read:** at the moment the approval takes effect. Rebuild 1, D10; rebuild 2, D8.
- **The consequence:** both find that reversing either choice breaks P1s, and reversing the second also breaks P1, along the same short paths.

**The same elsewhere:**
- Confirm and fail belong to the environment, not to a party.
- No decision while an effect is pending.
- Waiving needs authority, and discharging needs a party other than the claimant. So if the one party with authority raised the obligation, only the other can clear it (both found this).
- Closed and stopped end everything.

**Different, without changing any property's verdict:**
- **Refusing a blocked approval.** Rebuild 1 refuses an approval attempted while the obligation blocks, and also re-checks at confirmation. Rebuild 2 lets the approval be decided and only stops it taking effect.
- **Revisions.** Rebuild 1 bounds them to 2; rebuild 2 leaves them unbounded, as a cycle.
- **Records.** Rebuild 1 keeps them as fields that only move forward; rebuild 2 as an append-only list.

**Both readers found the same three things the primitives do not say:**
- fairness, which P2 needs;
- what expiry obliges anyone to do;
- who exactly the discharger is.

**What this does and does not show.** Two readers of Ivy's primitives, one of them clean, made the same two choices, so the rebuild test passes within one foundation on those two choices. That is weaker than it looks:
- Both readers run on the same model.
- The requirements' own sentence, "the gate must not open for an approval while the obligation blocks it", may fix the second choice by itself, with no help from the primitives.
- Ivy's primitive 1 words a guard as "a condition on the current state".

Whether the two rebuilds differ from Hugo's gate.maude on F1 and F2 is for Hugo to run and say. Ivy's prediction, recorded before either ran, was that the rebuilds would differ from his on F2 and agree on F1.
