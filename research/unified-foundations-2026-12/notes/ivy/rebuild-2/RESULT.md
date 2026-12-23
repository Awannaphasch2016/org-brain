# Result

Run: `GATE_VARIANT=<v> /opt/node24/bin/node check.js` for v = default, guard-at-decision, expired-unblocks (Node 24). The default model is the one chosen in DECISIONS.md. The two variants show what D8 and D7 would change.

```
variant: default
reachable states: 219
P1 : HOLDS
P1s: HOLDS
P2 deadlock (non-terminal state with no successor): none
P2 cycle avoiding closed/stopped: YES
    prefix: (initial)
    cycle : submit -> decide_revise_by_A -> confirm_revise
    example via decide_approve: prefix [submit] cycle [decide_approve_by_A -> fail_approve]
P2: FAILS

variant: guard-at-decision
reachable states: 231
P1 : FAILS  shortest path: submit -> decide_approve_by_A -> raise_by_A -> confirm_approve
    state: {"phase":"closed","pending":null,"obl":[["raise","A"]],"refusals":0}
P1s: FAILS  shortest path: submit -> decide_approve_by_A -> raise_by_A -> confirm_approve
    state: {"phase":"closed","pending":null,"obl":[["raise","A"]],"refusals":0}
P2 deadlock (non-terminal state with no successor): none
P2 cycle avoiding closed/stopped: YES
    prefix: (initial)
    cycle : submit -> decide_revise_by_A -> confirm_revise
    example via decide_approve: prefix [submit] cycle [decide_approve_by_A -> fail_approve]
P2: FAILS

variant: expired-unblocks
reachable states: 225
P1 : HOLDS
P1s: FAILS  shortest path: submit -> decide_approve_by_A -> raise_by_A -> due_point_passes -> confirm_approve
    state: {"phase":"closed","pending":null,"obl":[["raise","A"],["expire"]],"refusals":0}
P2 deadlock (non-terminal state with no successor): none
P2 cycle avoiding closed/stopped: YES
    prefix: (initial)
    cycle : submit -> decide_revise_by_A -> confirm_revise
    example via decide_approve: prefix [submit] cycle [decide_approve_by_A -> fail_approve]
P2: FAILS

```

## Reading

- **Default model: 219 reachable states.** P1 and P1s hold. There is no deadlock: every non-terminal state has a successor, and in particular a pending approve under a block can always `fail_approve`. P2 fails because of cycles that avoid closed and stopped. The shortest is `submit → decide_revise_by_A → confirm_revise`, back to the initial state. Another is `decide_approve_by_A → fail_approve`, which repeats while the obligation blocks or the effect keeps failing. Endless refusals by B (a self-loop once the refusal counter saturates) are a third. P2 would hold only with the assumptions in F1: finitely many revisions and failures, an authorized party who eventually decides, and an obligation that is eventually discharged or waived (or a reject).
- **guard-at-decision (D8 chosen otherwise):** P1 and P1s fail in 4 steps. The obligation is raised after the approve is decided and before its effect is confirmed. The block has to guard the opening of the gate, not the act of deciding.
- **expired-unblocks (D7 chosen otherwise):** P1 holds, but P1s fails in 5 steps (the due point passes, then the approval confirms). Whether "expired" counts as blocking is exactly the difference between P1 and P1s.

## Question asked after the model was written

Question: can an obligation be raised after an approval is allowed (decided) and before its effect is confirmed? Computed with `/opt/node24/bin/node question.js` on the default model, with gate.js and DECISIONS.md unchanged.

```
answer: YES
shortest path: submit -> decide_approve_by_A -> raise_by_A
state after raise: {"phase":"effect","pending":"approve","obl":[["raise","A"]],"refusals":0}
successors:
  fail_approve       -> {"phase":"gate","pending":null,"obl":[["raise","A"]],"refusals":0}
  due_point_passes   -> {"phase":"effect","pending":"approve","obl":[["raise","A"],["expire"]],"refusals":0}
  discharge_by_B     -> {"phase":"effect","pending":"approve","obl":[["raise","A"],["discharge","B"]],"refusals":0}
```

**Yes.** D6 allows a raise in any phase before closed or stopped, including `effect`. The shortest path is `submit → decide_approve_by_A → raise_by_A` (3 steps). Right after that raise, `confirm_approve` is not among the successors: D8 disables it while the obligation blocks. Three successors are possible:
- `fail_approve`: the project goes back to the gate with the obligation open.
- `due_point_passes`: the obligation expires and still blocks.
- `discharge_by_B`: B is the only party other than the claimant A, so B is the only one who can discharge. Waiving is impossible here, because A, the only party with authority to waive, is the claimant (see the finding in D2).

After `discharge_by_B`, `confirm_approve` becomes enabled again: the approval decided before the obligation existed can still take effect. In the variant that checks the block when approve is decided (guard-at-decision), this same path continues with `confirm_approve` and violates P1.
