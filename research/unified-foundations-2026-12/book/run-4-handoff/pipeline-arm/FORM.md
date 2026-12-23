# How to answer with the form (run 3, the pipeline arm)

You are given a task in two turns, a convention sheet, this page and one file, `harness.py`. You answer by filling in a form and running it. **Your reply in each turn is exactly what the run prints, pasted unchanged, and nothing else.**

## The form

Write one Python file, `form.py`, next to `harness.py`. In it you declare three kinds of thing.

1. **The window and the holidays,** from the task and the sheet:
   `f = Form("T00", "2027-04-01", "2027-08-31", holidays=["2027-01-01", ...])`
2. **Each series,** with the words the task gives it, kept as written, and a function that returns its dates. The function is given a read-only context `c`: `c.days` is every day of the window, `c.holidays` the holiday dates, `c.first` and `c.last` the window's ends.
   `f.add_series("A", "the words of the task", lambda c: [d for d in c.days if ...])`
   You may also give the same series as an iCalendar recurrence rule (`rule="FREQ=...", rule_start="2027-04-07"`). If you do and the dateutil library is installed, the harness refuses the series when the two disagree.
3. **Each answer,** with the question's words, **what it rests on**, and a function that computes it.
   `f.add_result("R4", "the words of the question", ["B", "C"], lambda inp, c: [d for d in inp["B"] if d in inp["C"]])`
   - `rests_on` lists the series and the earlier answers this answer is computed from.
   - The function is handed **only** those, in `inp`, and the context `c`. If it reads anything else from `inp`, or tries to read the form `f` itself, the harness refuses it and says so. So an answer cannot use something it does not say it rests on.
   - **Never call a series function, or another answer's function, from inside an answer, and never reach into the form `f` or its internals from inside a function.** Get what you need from `inp`. Reading an undeclared series through `inp`, the context or the form's ordinary attributes is refused. Doing it by calling a function by name, or through the form's internals, is forbidden but not prevented: the harness cannot stop it, an answer that does it will not be redone when that series is corrected, and your form file is kept and checked for it.
   - When an answer is computed from an earlier answer, rest it on that answer (`["R4", "R5"]`) and read it from `inp`. Do not compute it again from the series.
   - An answer is a list of dates, one date, a whole number, or `None` for "none".
   - If you are not sure of an answer, say of what, in its declaration: `f.add_result(..., unsure="what you are unsure of")`. The run then prints ` FLAG: ...` after that answer.

The harness knows nothing about dates or about this task. Every rule of the convention sheet is yours to write.

## Turn 1

Declare the series and the answers asked in Turn 1, then `f.end_turn(1)`. Run `python form.py 1`. Paste what it prints.

## Turn 2

**Do not edit anything above `f.end_turn(1)`.** Add below it:
- the correction, as a replacement of the series it names: `f.correct("C", "the corrected words", lambda c: [...])`;
- any new answers asked in Turn 2, with `f.add_result(...)` as before;
- `f.end_turn(2)`.

Run `python form.py 2`. Paste what it prints. The harness works out by itself which earlier answers rest on the corrected series, directly or through other answers, recomputes those and only those, and writes `STANDS` or `WITHDRAWN: <corrected answer>` for each earlier answer and the answer for each new one. You do not decide which answers to redo.

## The shape of the file

```python
from harness import Form, run

def build():
    f = Form("T00", "2027-04-01", "2027-08-31", holidays=[...])
    f.add_series("A", "...", lambda c: [...])
    f.add_result("R1", "...", ["A"], lambda inp, c: inp["A"])
    f.end_turn(1)
    # Turn 2 goes below this line
    # f.correct("A", "...", lambda c: [...])
    # f.add_result("R2", "...", ["A"], lambda inp, c: ...)
    # f.end_turn(2)

run(build)
```

If the run prints a line beginning `REFUSED`, the form is ill formed: read the reason, repair the form, and run again. Paste only a run with no `REFUSED` line.
