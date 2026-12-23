# Result

Run: `/opt/node24/bin/node check.js` (Node 24, no dependencies).

## Base model output

```
Variant: (base model)
Reachable states: 610
Transitions: 1595
P1  (never closed while obligation open): HOLDS
P1  variant (open read as open-or-expired): HOLDS
P1s (closed => never raised | discharged | waived): HOLDS
extra: closed with a lapsed record (discharged/waived late): FAILS, shortest path: arrive_at_gate -> allow_approve_A -> raise_A -> due_point_passes -> discharge_B -> confirm_approve
   state: {"phase":"closed","pending":null,"ob":"discharged","claimant":"A","lapsed":true,"revisions":0,"refusals":0}
P2 deadlock: none
P2 non-termination (any cycle): FOUND
   prefix: arrive_at_gate
   cycle:  allow_approve_A -> fail_approve -> (back)
P2 non-termination (cycle of length >= 2): FOUND
   prefix: arrive_at_gate
   cycle:  allow_approve_A -> fail_approve -> (back)
P2 helper, AG EF (closed|stopped): HOLDS (every reachable state can still end)
   non-final states from which closed is no longer reachable: 0
P2: FAILS if any deadlock or cycle above was found (non-final reachable states: 448)
QUESTION (raise between allow_approve and confirm_approve): YES, path: arrive_at_gate -> allow_approve_A -> raise_A
   successors after that raise: fail_approve, discharge_B, waive_B_refused_no_authority, due_point_passes
```

## Counterfactual variants (to show what D8 and D10 buy)

`GATE_VARIANT=no_recheck` (D10 reversed):

```
Variant: no_recheck
Reachable states: 646
Transitions: 1631
P1  (never closed while obligation open): FAILS, shortest path: arrive_at_gate -> allow_approve_A -> raise_A -> confirm_approve
   state: {"phase":"closed","pending":null,"ob":"open","claimant":"A","lapsed":false,"revisions":0,"refusals":0}
P1  variant (open read as open-or-expired): FAILS, shortest path: arrive_at_gate -> allow_approve_A -> raise_A -> confirm_approve
   state: {"phase":"closed","pending":null,"ob":"open","claimant":"A","lapsed":false,"revisions":0,"refusals":0}
P1s (closed => never raised | discharged | waived): FAILS, shortest path: arrive_at_gate -> allow_approve_A -> raise_A -> confirm_approve
   state: {"phase":"closed","pending":null,"ob":"open","claimant":"A","lapsed":false,"revisions":0,"refusals":0}
```

`GATE_VARIANT=expired_frees` (D8 reversed):

```
Variant: expired_frees
Reachable states: 628
Transitions: 1613
P1  (never closed while obligation open): HOLDS
P1  variant (open read as open-or-expired): FAILS, shortest path: arrive_at_gate -> allow_approve_A -> raise_A -> due_point_passes -> confirm_approve
   state: {"phase":"closed","pending":null,"ob":"expired","claimant":"A","lapsed":true,"revisions":0,"refusals":0}
P1s (closed => never raised | discharged | waived): FAILS, shortest path: arrive_at_gate -> allow_approve_A -> raise_A -> due_point_passes -> confirm_approve
   state: {"phase":"closed","pending":null,"ob":"expired","claimant":"A","lapsed":true,"revisions":0,"refusals":0}
```

## Reading

- **State space.** 610 reachable states and 1595 transitions. Bounds: at most 2 confirmed revisions, and the refusal count saturates at 2 (D12).
- **P1 holds.** It holds under both readings of "open", and P1s holds too. Both rely on D10: the obligation is checked again on `confirm_approve`, not only when the approval is attempted. The `no_recheck` variant shows that without this check all three fail in 4 steps: `arrive_at_gate -> allow_approve_A -> raise_A -> confirm_approve`. They also rely on D8: an expired obligation still blocks. The `expired_frees` variant keeps the literal P1 (`ob = open`) but breaks P1s.
- **Approval after a lapse (holds by design).** A project can close after the due point lapsed, once the obligation is discharged late or waived. P1s allows this because the obligation ends discharged or waived. The `lapsed` flag is the record of the missed deadline. The extra check labelled "FAILS" in the output above is this case: it is reported for information, and no requirement is broken.
- **P2 fails.**
  - No deadlocks: every non-final state has a successor.
  - Non-termination exists. The shortest cycle is `arrive_at_gate`, then `allow_approve_A -> fail_approve` repeated forever.
  - Other cycles: refusal self-loops once the refusal count saturates (B attempting forever, or A attempting approve while blocked), `waive_B_refused` loops, and loops of a blocked approval failing.
  - AG EF (closed or stopped) holds: from every reachable state some end is still reachable, and closing in particular is always still reachable. So the failure comes only from nondeterministic choices that never resolve, not from traps.
- **Assumptions under which P2 holds:**
  - (i) Revisions are bounded. The model does this by construction; the real system needs it as a rule.
  - (ii) Strong fairness on effects: an effect whose confirmation is enabled infinitely often is eventually confirmed. Equivalently, only finitely many failures.
  - (iii) Only finitely many refused attempts, by both kinds of guard.
  - (iv) Fairness on the authorised party: A eventually attempts an enabled decision. Reject and revise are always enabled at the gate.
  - (v) Either the obligation is eventually discharged or waived, or A eventually chooses reject or revise instead of approve.
  - (i) to (iv) are needed. With (i) to (iv), (v) holds automatically, because A ends in reject or stop if the block never lifts.
- **QUESTION: yes.** Path: `arrive_at_gate -> allow_approve_A -> raise_A`. Afterwards `confirm_approve` is not enabled. Only `fail_approve` (back to the gate), `discharge_B`, `due_point_passes` and a refused waive by B remain. The approval can confirm only after B discharges.
