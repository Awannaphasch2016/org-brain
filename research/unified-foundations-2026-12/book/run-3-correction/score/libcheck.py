# Run 3 truth: a third, outside check of every series against python-dateutil (Ivy, after scoring; not sealed).
# Replays the published sealed generators (which reproduce truth.json, truthB.json, truthU.json and truthJ.json byte for byte)
# and compares each series, original and corrected, with dateutil's rrule (holidays as EXDATE for 'last working day').
# Result when run on 24 Dec 2026: 520 series checked, 0 differences.
# Usage: python3 libcheck.py <dir holding the sealed generator.py, genB.py, genJ.py>
import sys, os, random, tempfile
sys.path.insert(0, sys.argv[1])
import generator as G, genB, genJ
from dateutil.rrule import rrule, rruleset, WEEKLY, MONTHLY, DAILY, MO, TU, WE, TH, FR
from datetime import datetime, date
WDS = [MO, TU, WE, TH, FR]
dt = lambda d: datetime(d.year, d.month, d.day)
def lib(rule, lo, hi):
    k, p = rule
    if k == "weekly": r = rrule(WEEKLY, byweekday=WDS[p["wd"]], dtstart=dt(p["start"]))
    elif k == "nweekly": r = rrule(WEEKLY, interval=p["n"], byweekday=WDS[p["wd"]], dtstart=dt(p["start"]))
    elif k == "nth": r = rrule(MONTHLY, byweekday=WDS[p["wd"]](p["n"]), dtstart=dt(date(lo.year, lo.month, 1)))
    elif k == "dom": r = rrule(MONTHLY, bymonthday=p["day"], dtstart=dt(date(lo.year, lo.month, 1)))
    elif k == "ndays": r = rrule(DAILY, interval=p["n"], dtstart=dt(p["start"]))
    elif k == "lastwork":
        out = []
        for m in rrule(MONTHLY, dtstart=dt(date(lo.year, lo.month, 1)), until=dt(hi)):
            rs = rruleset(); rs.rrule(rrule(DAILY, byweekday=WDS, dtstart=m, until=datetime(m.year + (m.month == 12), m.month % 12 + 1, 1)))
            for h in G.HOLIDAYS: rs.exdate(dt(h))
            days = [x.date() for x in rs if x.month == m.month]
            if days and lo <= days[-1] <= hi: out.append(days[-1])
        return out
    return [x.date() for x in r.between(dt(lo), dt(hi), inc=True)]
n = bad = 0; orig = G.make_chain
def wrapped(Rr, cid, depth, when):
    global n, bad
    c = orig(Rr, cid, depth, when)
    for rules in (c["rules"], {**c["rules"], c["target"]: c["new"]}):
        for nm, rule in rules.items():
            n += 1
            if lib(rule, c["lo"], c["hi"]) != G.expand(rule, c["lo"], c["hi"]): bad += 1; print("DIFF", cid, nm, rule)
    return c
G.make_chain = wrapped; genB.G.make_chain = wrapped; genJ.G.make_chain = wrapped
d = tempfile.mkdtemp(); os.makedirs(d + "/inputs"); os.makedirs(d + "/sealed")
G.main(d); genB.main(d); genJ.main(d)
print("series checked", n, "differences", bad)
