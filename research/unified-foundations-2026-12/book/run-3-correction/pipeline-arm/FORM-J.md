# Addition to FORM.md for tasks whose Turn 2 lists things already done (A1, A2, ...)

Everything in `FORM.md` holds. Two changes.

1. Import from `harness_j` and use `FormJ` in place of `Form`:
   `from harness_j import FormJ, run` and `f = FormJ("J00", "2027-04-01", "2027-08-31", holidays=[...])`.
2. In Turn 2, below `f.end_turn(1)` and before `f.end_turn(2)`, declare each thing that was done, with the task's words kept and the answers it says it was done on:
   `f.add_action("A1", "Dana reviewed your answer to R8 and approved it ...", ["R8"])`

The run then prints one line for each, `A<n>: REDO` or `A<n>: KEEP`, after the `R` lines. The harness decides: an action is to be done again exactly when an answer it rests on was withdrawn. You do not decide it. Paste the whole output unchanged.
