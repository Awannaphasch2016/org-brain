<!-- vocab-lint: ignore-file (research form) -->
# Addition to FORM.md for tasks that end with things to do (A1, A2, ...) and a hand-off

Everything in `FORM.md` holds for the questions. There is one message only, so do what `FORM.md` says for Turn 1. Three changes.

1. Import from `harness_h` and use `FormH` in place of `Form`:
   `from harness_h import FormH, run` and `f = FormH("P00", "2027-03-01", "2027-06-30", holidays=[...])`.
2. Below the last `f.add_result(...)` and before `f.end_turn(1)`, record each thing you do, with the task's words for it and the answers you decided it on:
   `f.add_action("A1", "Book the hall for the spring fair.", ["R1", "R4"])`
   The list is required. An act with no list, or one that names something that is not a declared answer, is refused.
3. Run it with `python3 form.py 1`. The run prints the `R` lines and then, under the heading HAND-OFF, an export of what the form holds. That is your hand-off.

Your reply is the output of the run, pasted whole and unchanged. You may add words of your own below it.
