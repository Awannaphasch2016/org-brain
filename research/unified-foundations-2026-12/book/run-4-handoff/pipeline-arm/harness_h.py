"""Addendum H to the run-3 harness, for run 4 (the hand-off).  Hugo, 24 Dec 2026.
harness.py is unchanged (same bytes and hash as in run 3). This file adds one kind of record and one print-out.

An ACT is something done on answers (figures sent, a plan approved). The record of an act has a
REQUIRED field: which answers it was decided on. It is filled in when the act is recorded, by the
one who acted, and an act without it is refused. The harness cannot know whether what is written
there is true: that is the word of the one who acted. It checks only that the field is there and
names answers that exist.

At the end of the turn the harness prints the answers and then the EXPORT: for each answer its id,
its value and what it rests on; for each act its words and what it rests on. No question texts and
no code are printed. The export is printed from the form, not written by hand.
"""
from harness import Form, Refused, run   # noqa: F401  (run is re-exported for the form file)

class FormH(Form):
    def __init__(self, *a, **k):
        super().__init__(*a, **k); self.acts = []

    def add_action(self, name, says, rests_on):
        if self.snapshot is not None: raise Refused(f"act {name} must be recorded before end_turn(1)")
        if any(name == a[0] for a in self.acts): raise Refused(f"act {name} is already recorded")
        if not isinstance(says, str) or not says.strip(): raise Refused(f"act {name} must keep the words it was given in")
        if isinstance(rests_on, str) or not rests_on: raise Refused(f"act {name} must say which answers it was decided on, as a list")
        for r in rests_on:
            if r not in self.results: raise Refused(f"act {name} rests on {r!r}, which is not a declared answer")
        self.acts.append((name, " ".join(says.split()), list(rests_on)))

    def end_turn(self, n):
        super().end_turn(n)
        if n != 1 or self.want != "1": return
        print("\nHAND-OFF")
        print("EXPORT (printed by the harness from the form; nothing in it was typed by hand)")
        for k in self.order:
            print(f"answer {k} = {self.snapshot[k]} ; rests on: {', '.join(self.results[k]['rests_on'])}")
        for name, says, rests_on in self.acts:
            print(f"act {name} done: \"{says}\" ; decided on: {', '.join(rests_on)}")
        if not self.acts: print("acts: none recorded")
        print("END OF EXPORT")
