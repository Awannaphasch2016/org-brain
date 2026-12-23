"""Compute every reading two ways and compare; then relations between readings.
 (1) from its meaning: every day of the range is tested against the predicate;
 (2) from its translation: python-dateutil lists the dates of the recurrence rule.
"""
import json, sys
from datetime import date, datetime, timedelta
from dateutil.rrule import rrulestr
from readings import R, LO, HI, SAID
days = [LO + timedelta(i) for i in range((HI - LO).days + 1)]
out, sets = [], {}
for r in R:
    if r["meaning"] is None:
        out.append(dict(id=r["id"], status="no dates: " + r["lost"])); continue
    lo, hi = r["lo"], r["hi"]
    mine = [d for d in days if lo <= d <= hi and r["meaning"](d)]
    sets[r["id"]] = frozenset(mine)
    row = dict(id=r["id"], n_meaning=len(mine))
    if r["rule"] is None:
        row["status"] = "NOT TRANSLATED: " + r["lost"]
    else:
        st = r["start"]; rule = rrulestr(r["rule"], dtstart=datetime(st.year, st.month, st.day))
        lib = [x.date() for x in rule.between(datetime(lo.year, lo.month, lo.day), datetime(hi.year, hi.month, hi.day), inc=True)]
        miss = sorted(set(mine) - set(lib)); extra = sorted(set(lib) - set(mine))
        row.update(n_library=len(lib), missing_from_library=[str(d) for d in miss[:5]], extra_in_library=[str(d) for d in extra[:5]], n_missing=len(miss), n_extra=len(extra),
                   status="SAME over the range" if not miss and not extra else "DIFFERS")
    out.append(row)
json.dump(out, open("compare-meaning-with-library.json", "w"), indent=1)
with open("dates-2027.txt", "w") as f:
    for r in R:
        if r["id"] in sets:
            f.write(f'{r["id"]}: ' + " ".join(str(d) for d in sorted(sets[r["id"]]) if d.year == 2027) + "\n")
        else:
            f.write(f'{r["id"]}: (no dates: {r["lost"]})\n')
for row in out:
    print(f'{row["id"]:4s} {row.get("n_meaning",""):>5} {row.get("n_library",""):>5}  {row["status"]}' + (f'  missing {row["missing_from_library"]} extra {row["extra_in_library"]}' if row["status"]=="DIFFERS" else ""))
# relations between readings, over the range: same set, or one inside the other
ids = sorted(sets); rel = []
for i, a in enumerate(ids):
    for b in ids[i+1:]:
        if a[:-1] == b[:-1] and False: continue
        A, B = sets[a], sets[b]
        if not A or not B: continue
        if A == B: rel.append(f"SAME   {a} = {b}  ({len(A)} dates)")
        elif len(A) > 3 and len(B) > 3 and (A < B or B < A): 
            s, l = (a, b) if A < B else (b, a); rel.append(f"INSIDE {s} within {l}  ({len(sets[s])} of {len(sets[l])})")
open("relations.txt", "w").write("\n".join(rel) + "\n")
d15, d16 = sets["15a"], sets["16a"]
print("\n15a against 16a: years where they differ:", sorted({d.year for d in d15 ^ d16}), "| same in:", sorted({d.year for d in d15 & d16}))
print("relations found:", len(rel))
