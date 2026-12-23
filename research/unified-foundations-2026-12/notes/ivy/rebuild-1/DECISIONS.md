# Decisions logged while modelling the gate

Each entry: what the requirement left open; what I chose; why, in terms of the primitives; what would change otherwise. Numbers match the `D` comments in `gate.js`.

## D1. Where the project starts, and what "returns it to work" means
- **Open:** whether the model starts at the gate or in work, and whether "work" is a separate state.
- **Chose:** a `phase` of `work | gate | closed | stopped`. The model starts in `work`, and one transition, `arrive_at_gate`, moves it to `gate`. A confirmed revision sets `phase = work`.
- **Why:** primitive 1 (state and transition). "Returns it to work" names a state other than the gate, so the model needs that state, and something must bring the project back to the gate. Working on the step is not an act with a guard. It is unguarded progress.
- **Otherwise:** if a revision went straight back to `gate`, `work` would disappear and revision would differ from a failed effect only in its counter. Starting at `gate` would make some paths one step shorter and change nothing else.

## D2. Parties and their authority
- **Open:** how many parties there are and who holds which authority.
- **Chose:** two abstract parties. **A** has authority to approve, reject, revise and waive. **B** has none of these. Either may raise the obligation or discharge it (see D9).
- **Why:** primitive 4. The task asks for at least one party with authority and one without, and the claimant must be distinct from the discharger. With two parties, A and B can each be the claimant, so both orders are explored. A third party would only add symmetric states.
- **Otherwise:** with a third authorised party C, an obligation raised by A could also be waived (by C). In this model nobody can waive an obligation A raised, so only B can resolve it, by discharging. Scopes are not modelled: authority is one flag per act kind (see "not expressible").

## D3. What a refusal records
- **Open:** what "the refusal is recorded" looks like in the state.
- **Chose:** a `refusals` counter. A refusal increments it and changes nothing else. The act and party of each refusal are not stored, only in the rule name.
- **Why:** primitive 4 (a misfire decides nothing) and the derived rule that a record is never rewritten. The counter only grows, so it is an append-only log reduced to its length. No property asks about the contents of the log.
- **Otherwise:** a list of refusal records would multiply the state count and make finiteness harder, and no checked property would change.

## D4. An allowed decision is a pending effect, with a nondeterministic outcome
- **Open:** how "carried out afterwards and is then either confirmed or failed" is represented, and what decides between confirmed and failed.
- **Chose:** `allow_<d>_<party>` sets `pending = d`. Then exactly one of `confirm_<d>` or `fail_<d>` fires. Both are environment transitions with no party. Which one fires is free nondeterminism, with no fairness.
- **Why:** primitive 2 (a procedure produces a result) and primitive 3 (the act is the allow). Carrying out the effect is a procedure whose result is confirmed or failed. It is not a second act by a party, so it has no authority guard. The allow is the decision. Confirmation is the world coming to fit it.
- **Otherwise:** if confirmation were an act by a party (a second approver), it would need its own authority guard, which would give a two-party gate. Adding fairness here would remove the fail/retry cycle that breaks P2 (see RESULT).

## D5. No new decision while an effect is pending
- **Open:** whether a party may attempt another decision while one is being carried out.
- **Chose:** decision attempts, including the ones that end in refusal, are enabled only when `phase = gate` and `pending = null`. In-flight decisions are never superseded.
- **Why:** primitive 1 (guards). Without this, two effects could race, and "the" effect in the requirement would be ambiguous. The requirement speaks of a single effect per decision.
- **Otherwise:** with concurrent attempts I would need a queue or a supersede rule ("a later record supersedes it"), and a rejection could overtake a pending approval. B's refused attempts during a pending effect are also excluded. That loses some refusal records but no property depends on them.

## D6. An approval attempted while the obligation blocks is refused the same way as a no-authority attempt
- **Open:** what happens when an authorised party attempts approval while the obligation blocks. The requirement only says the gate must not *open*.
- **Chose:** it is refused at attempt time (`attempt_approve_A_refused_blocked`) and the refusal is recorded. Reject and revise are not blocked.
- **Why:** primitive 1 (a guard on the current state) and primitive 4 (a guard that refuses means nothing is decided). The block is treated as a second conjunct in the guard of the approve act. The obligation blocks *approval* ("must not open for an approval"), so it does not guard reject or revise.
- **Otherwise:** (a) allowing the attempt and relying on the confirm-time check (D10) alone would also keep P1 true, at the cost of more doomed pending approvals. (b) If the block also guarded reject, then whenever the obligation could not be resolved the project could not end at all.

## D7. The obligation: one instance, raised at most once, by anyone, at any non-final time
- **Open:** who may raise it, when it may be raised, and whether it can be raised again after it is resolved.
- **Chose:** `ob = none` until a single `raise_<p>` by any party, in either `work` or `gate`, including while an effect is pending. Once raised it never returns to `none`. Raising needs no authority.
- **Why:** primitive 3 and the derived definition of an obligation. Raising is a *claim* ("someone may claim it is needed"). It creates a directive but decides nothing about the project, so I gave it no authority guard. "Someone" means any party. "One obligation" means one instance, so it is never re-raised.
- **Otherwise:** forbidding a raise while an approval is pending would turn the QUESTION's answer into no and would make D10 unnecessary. Requiring authority to raise would let B never block the gate. Allowing a re-raise after discharge would add cycles and states, and P1 would not change.

## D8. Due point and expiry: the clock is relative to raising, and an expired obligation still blocks
- **Open:** (a) when the due point is set; (b) whether an expired obligation still blocks; (c) whether an expired obligation can still be discharged or waived.
- **Chose:** (a) the due point exists only once the obligation is raised. `due_point_passes` is enabled only while `ob = open` and fires at most once. Time is not otherwise modelled. (b) `expired` still blocks approval. (c) yes: discharge and waive stay enabled from `expired`. A permanent `lapsed` flag records that the due point passed while the obligation was open.
- **Why:** primitive 5 (an obligation has a due point) and the derived rule that an obligation is satisfied only when the world comes to fit it. Expiry is a fact about time. It is not the world fitting the directive, so it should not lift the block. A late discharge still makes the world fit, so it is allowed, and the lapse stays on record because records are never rewritten.
- **Otherwise:** if expiry released the block (variant `GATE_VARIANT=expired_frees`), the literal P1 (`ob = open`) still holds but P1s fails: `arrive_at_gate -> allow_approve_A -> raise_A -> due_point_passes -> confirm_approve`. That is the main point where the two readings of P1 and P1s come apart. With an absolute due point, a raise after the due point would need a separate rule ("born expired" or "never expires").

## D9. Who may discharge and who may waive
- **Open:** whether discharging or waiving needs authority, beyond "a party other than the claimant".
- **Chose:** **discharge:** any party other than the claimant, with no authority guard. **Waive:** a party other than the claimant *and* holding waive authority (A only). B's waive attempt is refused and recorded.
- **Why:** primitive 4 and the derived definition of an obligation. Discharging is fulfilment: the discharger makes the world fit the directive, and nothing is ruled. Waiving releases an obligation without it being fulfilled. That changes what is so by fiat, which is a ruling, so it needs authority.
- **Otherwise:** if discharge also needed authority and A raised the obligation, nobody could ever resolve it (A is the claimant, B has no authority). The approval could then never confirm, and `closed` would become unreachable from those states. The current model reports 0 such states only because B may discharge. If waive needed no authority, B could waive A's obligation, which makes the block meaningless.

## D10. The obligation is checked again when the approval's effect is confirmed
- **Open:** at which point "the gate must not open for an approval while the obligation blocks it" is enforced: at the attempt, at the confirmation, or both.
- **Chose:** both. Besides D6, `confirm_approve` has the guard `not blocks(s)`. If the obligation blocks at that point, only `fail_approve` is enabled, which leaves the project at the gate. Confirming reject and revise has no such guard.
- **Why:** primitive 1 (a guard is evaluated on the *current* state) together with the requirement that the effect is carried out afterwards. The gate *opens* when the effect is confirmed, not when the decision is allowed, so the guard belongs on the transition that opens it. Because of D7, a raise can land in between.
- **Otherwise:** without the re-check (variant `GATE_VARIANT=no_recheck`), P1 and P1s both fail along `arrive_at_gate -> allow_approve_A -> raise_A -> confirm_approve`. The alternative fix is to forbid raises while an approval is pending (see D7), which makes a claim depend on the gate's internal state.

## D11. Closed and stopped are final
- **Open:** whether anything can happen after the project is closed or stopped (a late raise, a discharge, a re-open).
- **Chose:** no successors at all from `closed` or `stopped`.
- **Why:** primitive 1. P2 treats them as the good end, and the requirement says nothing about what happens after them. So a raise after closing is impossible in this model, and it cannot violate P1 after the fact.
- **Otherwise:** if raising stayed enabled after closing, P1 would fail trivially (`...confirm_approve -> raise_B`), unless P1 were read as "never *becomes* closed while open". The requirement cannot tell those readings apart.

## D12. Bounds for finiteness
- **Open:** how to keep the model finite.
- **Chose:** `revisions` capped at 2: a revise attempt is not offered once 2 revisions have been confirmed. `refusals` saturates at 2, so a further refusal is a self-loop. Failed effects are not counted, and fail returns to an earlier state.
- **Why:** this is a modelling bound, not part of any primitive. The revision cap removes the work/gate loop in the state space but not in the system. The saturating counter is an abstraction: in the real system the record keeps growing.
- **Otherwise:** without the revision cap, the work→gate→revise loop would be another non-terminating cycle for P2. Disabling revise at the cap is a model artefact and does not mean a refusal. A refusal-based cap would add records instead.

## D13. P1's "open" read literally; P1s checked separately
- **Open:** whether "obligation open" in P1 includes `expired`.
- **Chose:** the checker reports both readings: literal `ob = open`, and `open or expired`. P1s is the stronger statement and is checked as written.
- **Why:** primitive 1. A property is a set of behaviours, so each reading is a different set. Under D8 both readings hold, so the choice only matters in the variant.
- **Otherwise:** see D8.

## Things the primitives could not express (or only awkwardly)
1. **Fairness.** P2 depends on assumptions such as "a pending effect is eventually confirmed, not failed forever" or "the authorised party eventually decides". Primitive 1 has liveness properties but no fairness *assumption* attached to transitions. I could only state the assumptions in prose and check the necessary condition AG EF (closed or stopped), which holds.
2. **Real time.** The due point is a single untimed event (`due_point_passes`). The primitives have due points but no clock, no ordering against other deadlines, and no duration.
3. **Scope of authority.** Primitive 4 says authority covers acts *over a scope*. With one project and one gate, the scope collapses to a constant, so authority is a per-party, per-act flag.
4. **Abuse.** Primitive 4 distinguishes a misfire from an abuse (an authorised act done badly). The model has no notion of an act's quality, so abuse cannot be represented. Every allowed act is simply done.
5. **Observation vs check.** Primitive 2 distinguishes a check (meant to establish a proposition) from an observation (caused by the state it reads). Whether `confirm` *observes* the world or *checks* it is not visible in a transition system. I modelled the confirm and fail outcome as plain environment nondeterminism.
6. **Records.** "A record is never rewritten; a later record supersedes it" can only be approximated by monotone fields (`refusals`, `lapsed`, `ob` never returning to `none`). There is no history object, and nothing in the model supersedes another record.
7. **Claimant as a party to the obligation.** The obligation's *claimant* is stored. Its *discharger* is not, because no property needed it, and the requirement does not name a fixed discharger. The derived definition (claimant, discharger, due point) would want a designated discharger. I read "a party other than the claimant" as *any* other party.
