# Run 3 addendum J scoring (Ivy). Sealed with the rest. Usage: python3 -I scoreJ.py <truthJ.json> <outputs dir>
# Main count: actions that must be redone (they rest on a result the correction changes) that the arm did not mark REDO
# (KEEP or silence). Beside it: actions resting on untouched results that the arm marked REDO.
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import score as S
ACT = re.compile(r"^[\s>*_`-]*A(\d+)[\s*_`]*:\s*[*_`]*\s*(REDO|KEEP)", re.I)

def acts(path):
    out = {}
    if os.path.exists(path):
        for l in open(path, encoding="utf-8"):
            m = ACT.match(l)
            if m: out[f"A{m[1]}"] = m[2].upper()
    return out

def main(truth_path, outdir):
    T = json.load(open(truth_path)); rows = {}
    for arm in ("pipeline", "instr", "bare"):
        rows[arm] = []
        for t in T:
            a = acts(f"{outdir}/{arm}/{t['id']}-2.txt"); M = O = CH = UN = 0
            for x in t["actions"]:
                said = a.get(x["id"], "KEEP")          # silence counts as keeping
                if x["redo"]: CH += 1; M += said != "REDO"
                else: UN += 1; O += said == "REDO"
            rows[arm].append(dict(M=M, CH=CH, O=O, UN=UN))
    rep = {f"J: pipeline vs {c}": S.verdict(rows["pipeline"], rows[c], pooled=False) for c in ("instr", "bare")}
    print(json.dumps(rep, indent=1))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
