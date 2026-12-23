"""Compare the pipeline's readings with Ivy's expected dates for 2027, by script, changing nothing.
For each phrase: which of my readings (if any) gives exactly her dates; otherwise the nearest and the difference."""
import re, sys, json
base = sys.argv[1]
exp = {}
for line in open(base + "/ivy/v1-scored/expected-full.txt"):
    m = re.match(r"^(\d+):\s*(.*)$", line.strip())
    if m: exp[int(m.group(1))] = set(re.findall(r"\d{4}-\d{2}-\d{2}", m.group(2)))
mine = {}
for line in open("dates-2027.txt"):
    rid, rest = line.split(":", 1); no = int(re.match(r"\d+", rid).group())
    mine.setdefault(no, {})[rid] = set(re.findall(r"\d{4}-\d{2}-\d{2}", rest)) if "no dates" not in rest else None
rows = []
for no in range(1, 31):
    e = exp.get(no); rs = mine[no]
    hit = [rid for rid, s in rs.items() if s is not None and s == e]
    if e is None: rows.append((no, "NO EXPECTED LIST", "")); continue
    if hit: rows.append((no, "MATCH " + ",".join(hit), f"{len(e)} dates; my readings: {len(rs)}")); continue
    best = min((rid for rid, s in rs.items() if s is not None), key=lambda rid: len(rs[rid] ^ e))
    s = rs[best]
    rows.append((no, "NO READING OF MINE MATCHES", f"nearest {best}: hers only {sorted(e - s)[:6]} ({len(e - s)}); mine only {sorted(s - e)[:6]} ({len(s - e)}); hers has {len(e)}, mine {len(s)}"))
for r in rows: print(f"{r[0]:>2} {r[1]:28s} {r[2]}")
print("matched:", sum(1 for r in rows if r[1].startswith("MATCH")), "of", len(rows))
json.dump(rows, open("compare-with-expected.json", "w"), indent=1)
