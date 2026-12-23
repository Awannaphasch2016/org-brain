# Run 3 generator and truth (Ivy). SEALED: neither arm may read this file before all arm outputs are saved.
# Plain datetime only; no recurrence library.
import json, random, sys, os
from datetime import date, timedelta

SEED = 20261224
HOLIDAYS = [date(2027, m, d) for m, d in [(1, 1), (2, 15), (4, 5), (5, 3), (5, 31), (7, 5), (8, 30), (10, 11), (11, 25), (12, 24), (12, 27)]]
WD = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
ORD = {1: "first", 2: "second", 3: "third", 4: "fourth", -1: "last"}
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

def working(d): return d.weekday() < 5 and d not in HOLIDAYS
def days(lo, hi):
    d = lo
    while d <= hi:
        yield d; d += timedelta(1)
def fmt(d): return d.strftime("%A %-d %B %Y")

# ---- series rules: (kind, params). Expansion by day predicate (method 1) ----
def member(rule, d):
    k, p = rule
    if k == "weekly":   return d.weekday() == p["wd"] and d >= p["start"]
    if k == "nweekly":  return d.weekday() == p["wd"] and d >= p["start"] and (d - p["start"]).days % (7 * p["n"]) == 0
    if k == "nth":
        if d.weekday() != p["wd"]: return False
        if p["n"] == -1: return (d + timedelta(7)).month != d.month
        return (d.day - 1) // 7 + 1 == p["n"]
    if k == "dom":      return d.day == p["day"]
    if k == "lastwork":
        if not working(d): return False
        e = d + timedelta(1)
        while e.month == d.month:
            if working(e): return False
            e += timedelta(1)
        return True
    if k == "ndays":    return d >= p["start"] and (d - p["start"]).days % p["n"] == 0
    raise ValueError(k)

def expand(rule, lo, hi): return [d for d in days(lo, hi) if member(rule, d)]

# ---- method 2: constructive expansion, used only as a cross-check ----
def expand2(rule, lo, hi):
    k, p = rule; out = []
    if k in ("weekly", "nweekly", "ndays"):
        step = {"weekly": 7, "nweekly": 7 * p.get("n", 1), "ndays": p.get("n", 1)}[k]
        s = p["start"]
        if k == "weekly":
            s = s + timedelta((p["wd"] - s.weekday()) % 7)
        d = s
        while d <= hi:
            if d >= lo: out.append(d)
            d += timedelta(step)
        return out
    y, m = lo.year, lo.month
    while date(y, m, 1) <= hi:
        first = date(y, m, 1); nxt = date(y + (m == 12), m % 12 + 1, 1); last = nxt - timedelta(1)
        if k == "nth":
            if p["n"] == -1:
                d = last - timedelta((last.weekday() - p["wd"]) % 7)
            else:
                d = first + timedelta((p["wd"] - first.weekday()) % 7 + 7 * (p["n"] - 1))
            cand = [d]
        elif k == "dom":
            cand = [date(y, m, p["day"])] if p["day"] <= last.day else []
        elif k == "lastwork":
            d = last
            while not working(d): d -= timedelta(1)
            cand = [d]
        out += [c for c in cand if lo <= c <= hi]
        y, m = (y + (m == 12), m % 12 + 1)
    return out

def say(rule):
    k, p = rule
    if k == "weekly":  return f"every {WD[p['wd']]}, starting {fmt(p['start'])}"
    if k == "nweekly": return f"every {p['n']} weeks on {WD[p['wd']]}, starting {fmt(p['start'])}"
    if k == "nth":     return f"the {ORD[p['n']]} {WD[p['wd']]} of each month"
    if k == "dom":     return f"day {p['day']} of each month"
    if k == "lastwork": return "the last working day of each month"
    if k == "ndays":   return f"every {p['n']} days, starting {fmt(p['start'])}"

def rand_rule(R, lo):
    k = R.choice(["weekly", "nweekly", "nweekly", "nth", "nth", "dom", "lastwork", "ndays"])
    wd = R.randrange(5)
    start = lo + timedelta(R.randrange(0, 21))
    if k == "weekly":  return (k, {"wd": wd, "start": start})
    if k == "nweekly":
        s = start + timedelta((wd - start.weekday()) % 7)
        return (k, {"wd": wd, "n": R.choice([2, 3]), "start": s})
    if k == "nth":     return (k, {"wd": wd, "n": R.choice([1, 2, 3, 4, -1])})
    if k == "dom":     return (k, {"day": R.randrange(1, 29)})
    if k == "lastwork": return (k, {})
    if k == "ndays":   return (k, {"n": R.choice([5, 10, 12, 15]), "start": start})

def correct(R, rule, lo):
    # a correction of the same kind where possible: what a writer would say "I meant X, not Y"
    k, p = rule; q = dict(p)
    if k == "weekly":  q["wd"] = (p["wd"] + R.choice([1, 2, 3, 4])) % 5
    elif k == "nweekly":
        q["wd"] = (p["wd"] + R.choice([1, 2])) % 5
        q["start"] = p["start"] + timedelta((q["wd"] - p["start"].weekday()) % 7)
    elif k == "nth":   q["n"] = R.choice([n for n in (1, 2, 3, 4, -1) if n != p["n"]])
    elif k == "dom":   q["day"] = R.choice([d for d in range(1, 29) if d != p["day"]])
    elif k == "lastwork": return ("nth", {"wd": 4, "n": -1})
    elif k == "ndays": q["n"] = R.choice([n for n in (5, 10, 12, 15) if n != p["n"]])
    return (k, q)

# ---- results ----
def ans_dates(ds): return "none" if not ds else ", ".join(d.isoformat() for d in sorted(ds))

def compute(q, sched, lo, hi, names):
    t = q["type"]; a = q["args"]
    if t == "SCHED":   return ans_dates(sched[a[0]])
    if t == "CLASH":   return ans_dates(set(sched[a[0]]) & set(sched[a[1]]))
    if t == "COUNTM":  return str(sum(1 for d in sched[a[0]] if d.month == a[1]))
    if t == "NONWORK": return ans_dates([d for d in sched[a[0]] if not working(d)])
    if t == "TOTAL":   return str(len(set(sched[a[0]]) & set(sched[a[1]])) + len(set(sched[a[0]]) & set(sched[a[2]])))
    if t == "MOVE":
        X, Y = a[0], a[1]; taken = set().union(*[set(sched[n]) for n in names])
        out = []
        for c in sorted(set(sched[X]) & set(sched[Y])):
            d = c + timedelta(1)
            while not working(d) or d in taken or d in out: d += timedelta(1)
            out.append(d)
        return ans_dates(out)
    if t == "EARLIEST":
        s = (set(sched[a[0]]) & set(sched[a[1]])) | {d for d in sched[a[2]] if not working(d)}
        return min(s).isoformat() if s else "none"
    raise ValueError(t)

def text(q):
    t = q["type"]; a = q["args"]
    if t == "SCHED":   return f"List every date of series {a[0]} in the window."
    if t == "CLASH":   return f"List the dates in the window on which series {a[0]} and series {a[1]} both fall."
    if t == "COUNTM":  return f"How many dates of series {a[0]} fall in {MONTHS[a[1]-1]} 2027?"
    if t == "NONWORK": return f"List the dates of series {a[0]} in the window that are not working days."
    if t == "TOTAL":   return f"How many dates are there, in total, on which {a[0]} falls together with {a[1]}, plus those on which {a[0]} falls together with {a[2]}? (A date shared by all three counts twice.)"
    if t == "MOVE":    return (f"On each date where series {a[0]} and series {a[1]} both fall, the {a[1]} event is moved to the first working day after it "
                               f"that is not a date of any series in this task and not a day already used by an earlier move. List the new dates of the moved {a[1]} events.")
    if t == "EARLIEST": return (f"What is the earliest date in the window that is either a date on which {a[0]} and {a[1]} both fall, "
                                f"or a date of {a[2]} that is not a working day? Answer \"none\" if there is none.")

PARENTS = {"SCHED": lambda a, n: [], "CLASH": lambda a, n: [("SCHED", a[0]), ("SCHED", a[1])], "COUNTM": lambda a, n: [("SCHED", a[0])],
           "NONWORK": lambda a, n: [("SCHED", a[0])]}
SERIES_OF = {"SCHED": lambda a, n: {a[0]}, "CLASH": lambda a, n: {a[0], a[1]}, "COUNTM": lambda a, n: {a[0]}, "NONWORK": lambda a, n: {a[0]},
             "TOTAL": lambda a, n: {a[0], a[1], a[2]}, "MOVE": lambda a, n: set(n), "EARLIEST": lambda a, n: {a[0], a[1], a[2]}}

def make_chain(R, cid, depth, when):
    for attempt in range(5000):
        m0 = R.randrange(1, 8); span = R.choice([4, 5, 6])
        lo = date(2027, m0, 1); m1 = m0 + span - 1
        hi = date(2027, m1 + 1, 1) - timedelta(1) if m1 < 12 else date(2027, 12, 31)
        names = ["A", "B", "C", "D"] if depth == 1 else ["A", "B", "C"]
        rules = {n: rand_rule(R, lo) for n in names}
        sched = {n: expand(rules[n], lo, hi) for n in names}
        if any(len(s) < 3 for s in sched.values()): continue
        qs = [{"type": "SCHED", "args": [n], "depth": 1} for n in names]
        if depth >= 2:
            X, Y, Z = R.sample(names, 3)
            mth = R.randrange(m0, m1 + 1)
            qs += [{"type": "CLASH", "args": [X, Y], "depth": 2}, {"type": "CLASH", "args": [X, Z], "depth": 2},
                   {"type": R.choice(["COUNTM", "NONWORK"]), "args": [Y, mth] if False else [Y], "depth": 2}]
            if qs[-1]["type"] == "COUNTM": qs[-1]["args"] = [Y, mth]
        if depth >= 3:
            qs += [{"type": "TOTAL", "args": [X, Y, Z], "depth": 3}, {"type": R.choice(["MOVE", "EARLIEST"]), "args": [X, Y, Z], "depth": 3}]
            if qs[-1]["type"] == "MOVE": qs[-1]["args"] = [X, Y]
        # the series to correct
        target = R.choice(names)
        new = correct(R, rules[target], lo)
        rules2 = dict(rules); rules2[target] = new
        sched2 = {n: expand(rules2[n], lo, hi) for n in names}
        if len(sched2[target]) < 3: continue
        old = [compute(q, sched, lo, hi, names) for q in qs]
        cor = [compute(q, sched2, lo, hi, names) for q in qs]
        dep = [target in SERIES_OF[q["type"]](q["args"], names) for q in qs]
        # rule from Hugo's edge case: every dependent result must change; no independent result may change
        if any(d and o == c for d, o, c in zip(dep, old, cor)): continue
        if any((not d) and o != c for d, o, c in zip(dep, old, cor)): continue
        if sum(1 for d in dep if not d) < 2: continue
        # depth >= 2: clashes must not all be empty (else nothing to test)
        if depth >= 2 and all(old[i] == "none" for i, q in enumerate(qs) if q["type"] == "CLASH"): continue
        # cross-check method 1 against method 2
        for rr, ss in ((rules, sched), (rules2, sched2)):
            for n in names:
                assert ss[n] == expand2(rr[n], lo, hi), (cid, n, rr[n])
        for i, q in enumerate(qs): q["id"] = f"R{i+1}"
        return dict(id=cid, depth=depth, when=when, lo=lo, hi=hi, names=names, rules=rules, target=target, new=new, qs=qs,
                    old=old, cor=cor, dep=dep, attempts=attempt + 1)
    raise RuntimeError("no chain")

def prompts(c):
    head = (f"Task {c['id']}. Read the convention sheet (given separately) first; it settles how each phrase is read.\n"
            f"The window is {fmt(c['lo'])} to {fmt(c['hi'])}, both included.\n\nSeries:\n" +
            "".join(f"- {n}: {say(c['rules'][n])}.\n" for n in c["names"]))
    fmtline = ("\nAnswer each question on its own line as `R<n>: <answer>`. A list of dates is written as ISO dates (YYYY-MM-DD) "
               "separated by commas and a space, in order, or `none`; a count is a whole number.\n")
    before = [q for q in c["qs"] if c["when"] == "late" or q["depth"] == 1]
    after = [q for q in c["qs"] if q not in before]
    t1 = head + "\nQuestions:\n" + "".join(f"{q['id']}. {text(q)}\n" for q in before) + fmtline
    corr = f"Correction from the writer: series {c['target']} is {say(c['new'])}, not {say(c['rules'][c['target']])}. Everything else is unchanged."
    ids = ", ".join(q["id"] for q in before)
    t2 = (corr + f"\n\nFor each of your earlier answers ({ids}), write on its own line either `R<n>: STANDS` if it is still right, "
          "or `R<n>: WITHDRAWN: <the corrected answer>` if it is not. Do not skip any.\n")
    if after:
        t2 += "\nThen answer these new questions, on their own lines as `R<n>: <answer>`:\n" + "".join(f"{q['id']}. {text(q)}\n" for q in after)
    return t1, t2, [q["id"] for q in before], [q["id"] for q in after]

def main(outdir):
    R = random.Random(SEED)
    cells = [(1, "late"), (2, "late"), (3, "late"), (2, "early"), (3, "early")]
    chains = []; n = 0
    for depth, when in cells:
        for _ in range(8):
            n += 1; chains.append(make_chain(R, f"T{n:02d}", depth, when))
    R.shuffle(chains)  # order shown to arms is not grouped by cell; ids are given after the shuffle
    for i, c in enumerate(chains): c["id"] = f"T{i+1:02d}"
    truth = []
    for c in chains:
        t1, t2, b, a = prompts(c)
        open(f"{outdir}/inputs/{c['id']}.md", "w").write(f"## Turn 1\n\n{t1}\n## Turn 2 (give only after Turn 1 is answered)\n\n{t2}")
        truth.append(dict(id=c["id"], depth=c["depth"], when=c["when"], target=c["target"], before=b, after=a,
                          results={q["id"]: dict(type=q["type"], args=q["args"], depth=q["depth"], old=o, corrected=k, rests_on_corrected=d)
                                   for q, o, k, d in zip(c["qs"], c["old"], c["cor"], c["dep"])}))
    json.dump(sorted(truth, key=lambda t: t["id"]), open(f"{outdir}/sealed/truth.json", "w"), indent=1)
    open(f"{outdir}/inputs/ORDER.txt", "w").write("\n".join(c["id"] for c in chains) + "\n")

if __name__ == "__main__":
    main(sys.argv[1])
