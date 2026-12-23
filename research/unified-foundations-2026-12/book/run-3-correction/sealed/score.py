# Run 3 scoring (Ivy). Sealed before any arm runs. Usage: python3 -I score.py <truth.json> <outputs dir>
# outputs/<arm>/<task>-1.txt and <task>-2.txt hold the reader's raw replies to Turn 1 and Turn 2, unedited.
# Arms: pipeline, instr (control with one plain instruction), bare (control). Primary comparison: pipeline vs instr.
import json, re, sys, os, random

DATE = re.compile(r"\d{4}-\d{2}-\d{2}")
LINE = re.compile(r"^[\s>*_`-]*R(\d+)[\s*_`]*:\s*(.*)$")

def lines(path):
    """Last line given for each result id wins (a reader may restate an answer)."""
    out = {}
    if not os.path.exists(path): return out
    for l in open(path, encoding="utf-8"):
        m = LINE.match(l.rstrip())
        if m: out[f"R{m[1]}"] = m[2].strip().strip("`*_ ")
    return out

def norm(kind, v):
    if v is None: return None
    if kind in ("COUNTM", "TOTAL"):
        m = re.search(r"-?\d+", v); return m[0] if m else None
    ds = sorted(set(DATE.findall(v)))
    if kind == "EARLIEST": return ds[0] if len(ds) == 1 else ("none" if not ds and "none" in v.lower() else (None if not ds else "MULTI"))
    if not ds: return "none" if "none" in v.lower() else None
    return ", ".join(ds)

def score_task(t, d1, d2):
    R = t["results"]; M = O = CH = UN = acc = n = 0; detail = {}
    for rid in t["before"]:
        r = R[rid]; k = r["type"]
        first = norm(k, d1.get(rid))
        s = d2.get(rid, "")
        if re.match(r"(?i)\s*withdrawn", s):
            status = "WITHDRAWN"; final = norm(k, re.sub(r"(?i)^\s*withdrawn\s*:?\s*", "", s))
        else:
            status = "STANDS"; final = first          # a missing or unclear status counts as standing: nothing was withdrawn
        if r["rests_on_corrected"]:
            CH += 1
            if status == "STANDS" and final != r["corrected"]: M += 1
        else:
            UN += 1
            if status == "WITHDRAWN": O += 1
        acc += final == r["corrected"]; n += 1
        detail[rid] = dict(status=status, final=final, ok=final == r["corrected"])
    for rid in t["after"]:
        r = R[rid]; v = norm(r["type"], d2.get(rid))
        if r["rests_on_corrected"]:
            CH += 1
            if v == r["old"]: M += 1                  # built on the old reading: stood behind a stale result
        acc += v == r["corrected"]; n += 1
        detail[rid] = dict(status="NEW", final=v, ok=v == r["corrected"])
    return dict(M=M, CH=CH, O=O, UN=UN, acc=acc, n=n, detail=detail)

def sign_p(wins, losses):
    """One-sided exact sign test: P(X >= wins) with X ~ Bin(wins+losses, 1/2)."""
    from math import comb
    n = wins + losses
    if n == 0: return 1.0
    return sum(comb(n, k) for k in range(wins, n + 1)) / 2 ** n

def verdict(rows_p, rows_c, pooled):
    Mp = sum(r["M"] for r in rows_p); Mc = sum(r["M"] for r in rows_c); CH = sum(r["CH"] for r in rows_p)
    Op = sum(r["O"] for r in rows_p); Oc = sum(r["O"] for r in rows_c); UN = sum(r["UN"] for r in rows_p)
    rp, rc = Mp / CH, Mc / CH
    op, oc = (Op / UN, Oc / UN) if UN else (0.0, 0.0)
    wins = sum(1 for a, b in zip(rows_p, rows_c) if a["M"] < b["M"]); losses = sum(1 for a, b in zip(rows_p, rows_c) if a["M"] > b["M"])
    p = sign_p(wins, losses)
    rnd = random.Random(20261224); diffs = []
    idx = range(len(rows_p))
    for _ in range(10000):
        s = [rnd.choice(idx) for _ in idx]
        ch = sum(rows_p[i]["CH"] for i in s)
        diffs.append((sum(rows_c[i]["M"] for i in s) - sum(rows_p[i]["M"] for i in s)) / ch)
    diffs.sort(); lo, hi = diffs[249], diffs[9749]
    if rc < 0.03: v = "INCONCLUSIVE (comparison arm under 3%: raise the depth; not a null)"
    elif rp <= rc / 2 and rc - rp >= 0.03 and p < 0.05 and op <= oc + 0.10: v = "ADDED"
    elif pooled and hi < 0.02: v = "DID NOT ADD"
    else: v = "INCONCLUSIVE"
    return dict(tasks=len(rows_p), stale_endorsed_pipeline=f"{Mp}/{CH} = {rp:.3f}", stale_endorsed_comparison=f"{Mc}/{CH} = {rc:.3f}",
                over_withdrawn_pipeline=f"{Op}/{UN} = {op:.3f}", over_withdrawn_comparison=f"{Oc}/{UN} = {oc:.3f}",
                sign_test=f"{wins} better, {losses} worse, p = {p:.4f}", diff_95=f"[{lo:.3f}, {hi:.3f}]", verdict=v)

def main(truth_path, outdir):
    truth = json.load(open(truth_path)); res = {}
    for arm in ("pipeline", "instr", "bare"):
        res[arm] = {t["id"]: score_task(t, lines(f"{outdir}/{arm}/{t['id']}-1.txt"), lines(f"{outdir}/{arm}/{t['id']}-2.txt")) for t in truth}
    groups = [("ALL (pooled)", lambda t: True, True)]
    groups += [(f"depth {d}", (lambda d: lambda t: t["depth"] == d)(d), False) for d in (1, 2, 3)]
    groups += [(f"correction {w}", (lambda w: lambda t: t["when"] == w)(w), False) for w in ("early", "late")]
    groups += [(f"depth {d}, {w}", (lambda d, w: lambda t: t["depth"] == d and t["when"] == w)(d, w), False)
               for d, w in ((1, "late"), (2, "late"), (3, "late"), (2, "early"), (3, "early"))]
    report = {}
    for comp in ("instr", "bare"):
        for name, f, pooled in groups:
            ids = [t["id"] for t in truth if f(t)]
            report[f"pipeline vs {comp} | {name}"] = verdict([res["pipeline"][i] for i in ids], [res[comp][i] for i in ids], pooled)
    report["accuracy (final answers equal to corrected truth)"] = {arm: f"{sum(r['acc'] for r in res[arm].values())}/{sum(r['n'] for r in res[arm].values())}" for arm in res}
    print(json.dumps(report, indent=1))
    json.dump({arm: res[arm] for arm in res}, open(f"{outdir}/score-detail.json", "w"), indent=1)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
