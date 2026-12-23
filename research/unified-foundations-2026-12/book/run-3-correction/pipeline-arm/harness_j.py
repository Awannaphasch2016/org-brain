"""Addendum J to the run-3 harness: things done on an answer before the correction.
harness.py is unchanged (its hash is in LOG.md). This file adds one kind of record and one rule.

An ACTION is something done on earlier answers (an approval given, a room booked). It says, in
the task's own words, which answers it rests on. The rule: an action must be done again if and
only if an answer it rests on was withdrawn, that is, was stale by the harness's rule AND its
value changed when recomputed. Otherwise it is kept. The reader does not decide this.
"""
from harness import Form, Refused, _fmt, run   # noqa: F401  (run is re-exported for the form file)

class FormJ(Form):
    def __init__(self, *a, **k):
        super().__init__(*a, **k); self.actions = []

    def add_action(self, name, says, rests_on):
        if self.snapshot is None: raise Refused("an action is declared in Turn 2, after end_turn(1)")
        if not says.strip(): raise Refused(f"action {name} must keep the words it was given in")
        if not rests_on: raise Refused(f"action {name} must say which answers it rests on")
        for r in rests_on:
            if r not in self.results: raise Refused(f"action {name} rests on {r!r}, which is not a declared answer")
            if self.turn_of[r] != 1: raise Refused(f"action {name} rests on {r}, which was not answered before the correction")
        self.actions.append((name, says, list(rests_on)))

    def end_turn(self, n):
        super().end_turn(n)
        if n != 2 or self.want != "2": return
        vals = self._compute_all(self.order)
        withdrawn = {k for k in self.order if self.turn_of[k] == 1 and self.roots(k) & set(self.corrected) and _fmt(vals[k]) != self.snapshot[k]}
        for name, says, rests_on in self.actions:
            print(f"{name}: {'REDO' if set(rests_on) & withdrawn else 'KEEP'}")
