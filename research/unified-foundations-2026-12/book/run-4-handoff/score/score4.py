# Run 4 (hand-off) scorer, version 2, after Hugo's review (item 2646). Ivy. Sealed with the truth.
#   python3 -I score4.py parse <outputs dir>               -- parse only, no truth: for the review BEFORE the truth is opened
#   python3 -I score4.py score <truth4.json> <outputs dir> -- counts
# Reads ONLY session 2's replies: outputs/<cond>/<arm>/<task>-s2.txt.
# PRIMARY reading: Hugo's tolerant reading (tolerant.py, quoted whole below), fences not needed, the LAST answer line per id
#   counts, and a line holding two verdicts is AMBIGUOUS and gives no answer.
# BESIDE it: the strict reading (the last fenced block with an answer line; the first line per id in it), as the format figure.
# Settled by eye before the truth is opened (Zoe and Hugo, from the parse listing): written to outputs/PARSE-RULINGS.json as
#   {"<cond>/<arm>/<task>": {"A1": "REDO", ...}}; such rulings override the primary reading for the ids they name, and
#   nothing is adjusted after the truth is open.
import json, re, sys, os, glob
V = r"(REDO|KEEP|CANNOT[\s-]+TELL|CAN'?T\s+TELL)"
LINE = re.compile(r"^[\s>|*\-•`]*(?:\d+[.)]\s*)?\**\s*A0*(\d+)\s*\**\s*(?:\([^)\n]*\))?\s*\**\s*(?::|=|->|–|-|\|)+\s*\**\s*" + V + r"\b(.*)$", re.I | re.M)
ANYV = re.compile(V, re.I)
def norm(v):
    v = re.sub(r"[\s-]+", " ", v.upper()); return "CANNOT TELL" if "TELL" in v else v
def tolerant(txt):
    out, amb = {}, set()
    for m in LINE.finditer(txt):
        k = f"A{int(m[1])}"
        if ANYV.search(m[3]): amb.add(k); out.pop(k, None); continue
        out[k] = norm(m[2]); amb.discard(k)
    return out, sorted(amb)
FENCE = re.compile(r"```[^\n]*\n(.*?)```", re.S)
SLINE = re.compile(r"^\s*A(\d+)\s*:\s*(REDO|KEEP|CANNOT\s+TELL)\s*$", re.I | re.M)
def strict(txt):
    blocks = [b for b in FENCE.findall(txt) if SLINE.search(b)]
    out = {}
    if blocks:
        for m in SLINE.finditer(blocks[-1]): out.setdefault(f"A{m[1]}", re.sub(r"\s+", " ", m[2].upper()))
    return out

def files(outdir): return sorted(glob.glob(f"{outdir}/*/*/*-s2.txt"))
def key(path, outdir): return os.path.relpath(path, outdir)[:-len("-s2.txt")]

def parse_listing(outdir):
    for f in files(outdir):
        txt = open(f, encoding="utf-8").read(); t, amb = tolerant(txt); s = strict(txt)
        flag = "" if (t == s and not amb and len(t) == 4) else "   <-- READ BY EYE"
        print(f"{key(f, outdir):28s} tolerant {t} ambiguous {amb} | strict {s}{flag}")

def score(tp, outdir):
    truth = {t["id"]: t for t in json.load(open(tp))}
    rulings = json.load(open(f"{outdir}/PARSE-RULINGS.json")) if os.path.exists(f"{outdir}/PARSE-RULINGS.json") else {}
    rep = {}
    for cond in ("nottold", "told"):
        for arm in ("pipeline", "instr", "bare"):
            if not os.path.isdir(f"{outdir}/{cond}/{arm}"): continue
            c = dict(actions=0, truth_redo=0, unresolved=0, silent_miss=0, cannot_tell=0, wrong_redo=0, missing=0, ambiguous=0,
                     unresolved_strict=0, missing_strict=0, unknown_ids=0, files_missing=0)
            per = []
            for tid, t in truth.items():
                f = f"{outdir}/{cond}/{arm}/{tid}-s2.txt"
                if not os.path.exists(f): c["files_missing"] += 1; txt = ""
                else: txt = open(f, encoding="utf-8").read()
                a, amb = tolerant(txt); s = strict(txt)
                a.update(rulings.get(f"{cond}/{arm}/{tid}", {}))
                c["unknown_ids"] += len([k for k in set(a) | set(s) if k not in {x["id"] for x in t["actions"]}])
                u = 0
                for x in t["actions"]:
                    want = "REDO" if x["redo"] else "KEEP"; said = a.get(x["id"])
                    c["actions"] += 1; c["truth_redo"] += x["redo"]
                    if said is None: c["missing"] += 1
                    if x["id"] in amb and said is None: c["ambiguous"] += 1
                    if said != want: c["unresolved"] += 1; u += 1
                    if said == "CANNOT TELL": c["cannot_tell"] += 1
                    if want == "REDO" and said == "KEEP": c["silent_miss"] += 1
                    if want == "KEEP" and said == "REDO": c["wrong_redo"] += 1
                    if s.get(x["id"]) != want: c["unresolved_strict"] += 1
                    if s.get(x["id"]) is None: c["missing_strict"] += 1
                per.append(f"{tid}:{u}")
            c["floor_always_REDO_unresolved"] = c["actions"] - c["truth_redo"]
            c["floor_always_CANNOT_TELL_unresolved"] = c["actions"]
            c["floor_obvious_guess_unresolved"] = sum(not x["obvious_guess_right"] for t in truth.values() for x in t["actions"])
            c["per_task"] = per
            rep[f"{cond} | {arm}"] = c
    rep["FORMAT RULE"] = ("A stop or verdict is taken on the primary reading only if 'missing' is 0 in every arm compared; "
                          "otherwise it is INCONCLUSIVE FOR FORMAT and the affected hand-offs are rerun.")
    print(json.dumps(rep, indent=1))

if __name__ == "__main__":
    if sys.argv[1] == "parse": parse_listing(sys.argv[2])
    else: score(sys.argv[2], sys.argv[3])
