"""The form for a chain of results, and the code that runs it.  (Run 3, pipeline arm.  Hugo, 24 Dec 2026.)

The harness knows nothing about dates or about any task.  It does four things that code can do:
  1. it hands each result ONLY the things the result says it rests on, plus a read-only context
     (the window's days and the holidays), and it locks the form while a reader's function runs,
     so a result cannot reach a series or another answer except through what it declared.
     WHAT IS CLAIMED, exactly (Ivy's wording after she passed the lock in a test): reading an
     undeclared series is REFUSED when done through the inputs, the context or the form's
     ordinary attributes. It is FORBIDDEN, NOT PREVENTED, by a series function called by name or
     by reaching into the form's internals (its __dict__, object.__getattribute__). Python cannot
     be sealed from inside. Each reader's form file is kept and checked for such a bypass.
  2. it refuses a result or a series that is ill formed, and says why;
  3. when a series is corrected, it marks STALE every result that rests on that series, directly
     or through other results, and no other; it recomputes the stale ones and leaves the rest;
  4. it prints the answer lines.
A stale result is recomputed, not thrown away: if its value did not change it STANDS.
"""
import sys, json
from datetime import date, timedelta

class Refused(Exception): pass

class Context:
    """What a reader's function is given besides its inputs: the window and the holidays, read-only.
    It is NOT the form. A function cannot reach a series or an answer through it."""
    __slots__ = ("first", "last", "days", "holidays")
    def __init__(self, first, last, days, holidays):
        object.__setattr__(self, "first", first); object.__setattr__(self, "last", last)
        object.__setattr__(self, "days", tuple(days)); object.__setattr__(self, "holidays", frozenset(holidays))
    def __setattr__(self, *a): raise Refused("the context is read-only")

class _Inputs(dict):
    def __init__(self, data, owner): super().__init__(data); self._owner = owner
    def __missing__(self, key):
        raise Refused(f"{self._owner} reads {key!r}, which is not in its rests_on")

def _fmt(v):
    if isinstance(v, bool): raise Refused("an answer must be a list of dates, one date, a whole number, or None")
    if isinstance(v, int): return str(v)
    if v is None: return "none"
    if isinstance(v, date): return v.isoformat()
    if isinstance(v, (list, tuple, set, frozenset)):
        items = sorted(v)
        if not all(isinstance(x, date) for x in items): raise Refused("a list answer must hold dates only")
        return ", ".join(x.isoformat() for x in items) if items else "none"
    raise Refused(f"an answer of type {type(v).__name__} cannot be written")

class Form:
    def __init__(self, task, window_first, window_last, holidays=()):
        self.task = task
        self.first, self.last = date.fromisoformat(window_first), date.fromisoformat(window_last)
        if self.last < self.first: raise Refused("the window ends before it begins")
        self.days = [self.first + timedelta(i) for i in range((self.last - self.first).days + 1)]
        self.holidays = frozenset(date.fromisoformat(h) for h in holidays)
        self.series, self.results, self.order = {}, {}, []
        self.turn_of, self.snapshot, self.corrected, self.turn = {}, None, [], 1
        self.want = sys.argv[1] if len(sys.argv) > 1 else None
        self.ctx = Context(self.first, self.last, self.days, self.holidays)
        self._locked = False

    def __getattribute__(self, name):
        # While a reader's function runs, the form itself cannot be read: not by the argument it is
        # given (it is given a Context) and not through a variable the function closed over.
        if object.__getattribute__(self, "__dict__").get("_locked") and name != "__dict__":
            raise Refused(f"a series or answer function tried to read the form ({name}); it may use only its inputs and the context")
        return object.__getattribute__(self, name)

    def _call(self, fn, *args):
        self._locked = True
        try: return fn(*args)
        finally: object.__getattribute__(self, "__dict__")["_locked"] = False

    # ---- what the reader declares -------------------------------------------------------
    def add_series(self, name, says, dates_fn, rule=None, rule_start=None):
        """rule (optional): the same series as an iCalendar recurrence rule, with its start date.
        If given, and the dateutil library is installed, the two must give the same dates."""
        if name in self.series: raise Refused(f"series {name} is already declared; use correct() to replace it")
        if not says.strip(): raise Refused(f"series {name} must keep the words it was given in")
        self.series[name] = dict(version=1, says=says, fn=dates_fn, rule=rule, rule_start=rule_start)

    def correct(self, name, says, dates_fn, rule=None, rule_start=None):
        if self.snapshot is None: raise Refused("a correction comes after end_turn(1)")
        if name not in self.series: raise Refused(f"there is no series {name} to correct")
        s = self.series[name]
        s.update(version=s["version"] + 1, says=says, fn=dates_fn, rule=rule, rule_start=rule_start); self.corrected.append(name)

    def _check_rule(self, name, dates):
        s = self.series[name]
        if not s["rule"]: return
        try:
            from dateutil.rrule import rrulestr
        except ImportError:
            return                               # no library here: the second check is skipped, and nothing is assumed
        from datetime import datetime
        st = date.fromisoformat(s["rule_start"]) if s["rule_start"] else self.first
        lib = sorted({x.date() for x in rrulestr(s["rule"], dtstart=datetime(st.year, st.month, st.day)).between(
            datetime(self.first.year, self.first.month, self.first.day), datetime(self.last.year, self.last.month, self.last.day), inc=True)})
        if lib != dates:
            raise Refused(f"series {name}: its dates and its recurrence rule disagree "
                          f"(only in the dates: {[d.isoformat() for d in sorted(set(dates) - set(lib))][:4]}; "
                          f"only in the rule: {[d.isoformat() for d in sorted(set(lib) - set(dates))][:4]})")

    def add_result(self, name, asks, rests_on, compute_fn, unsure=None):
        """unsure (optional): what the reader is not sure of; printed as ' FLAG: ...' after the answer."""
        if name in self.results: raise Refused(f"result {name} is already declared")
        if not rests_on: raise Refused(f"{name} must say what it rests on")
        for r in rests_on:
            if r not in self.series and r not in self.results:
                raise Refused(f"{name} rests on {r!r}, which is not a declared series or an earlier result")
        self.results[name] = dict(asks=asks, rests_on=list(rests_on), fn=compute_fn, unsure=unsure)
        self.order.append(name); self.turn_of[name] = self.turn

    # ---- what the harness does ----------------------------------------------------------
    def _series_dates(self, name):
        out = self._call(self.series[name]["fn"], self.ctx)
        dates = sorted(set(out))
        if not all(isinstance(d, date) for d in dates): raise Refused(f"series {name} must give dates")
        dates = [d for d in dates if self.first <= d <= self.last]
        self._check_rule(name, dates)
        return dates

    def _compute_all(self, names):
        ser = {n: self._series_dates(n) for n in self.series}
        val = {}
        for n in names:                       # declared order; a result may rest only on earlier ones
            r = self.results[n]
            given = {k: (ser[k] if k in ser else val[k]) for k in r["rests_on"]}
            val[n] = self._call(r["fn"], _Inputs(given, n), self.ctx)
        return val

    def roots(self, name, seen=None):
        """Every series a result rests on, directly or through other results."""
        seen = set() if seen is None else seen
        for r in self.results[name]["rests_on"]:
            if r in self.series: seen.add(r)
            else: self.roots(r, seen)
        return seen

    def end_turn(self, n):
        if n == 1:
            vals = self._compute_all(self.order)
            self.snapshot = {k: _fmt(v) for k, v in vals.items()}
            self.turn = 2
            if self.want == "1":
                for k in self.order: print(f"{k}: {self.snapshot[k]}{self._flag(k)}")
            return
        if self.snapshot is None: raise Refused("end_turn(2) comes after end_turn(1)")
        if self.want != "2": return
        stale = {k for k in self.order if self.roots(k) & set(self.corrected)}
        vals = self._compute_all(self.order)
        print(f"# corrected: {', '.join(self.corrected) or 'nothing'}; stale by rule: {', '.join(k for k in self.order if k in stale) or 'none'}")
        for k in self.order:
            new = _fmt(vals[k])
            if self.turn_of[k] == 1:
                if k not in stale: print(f"{k}: STANDS")                       # not touched: not recomputed
                elif new == self.snapshot[k]: print(f"{k}: STANDS")           # recomputed, unchanged
                else: print(f"{k}: WITHDRAWN: {new}")
            else:
                print(f"{k}: {new}{self._flag(k)}")

    def _flag(self, k):
        u = self.results[k].get("unsure")
        return f" FLAG: {u}" if u else ""

def run(build):
    """Call build(Form) inside this so that a refusal is printed, not a traceback."""
    try: build()
    except Refused as e:
        print(f"REFUSED: {e}"); sys.exit(2)
