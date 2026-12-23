# Run 3 batch B scoring (Ivy). Sealed with the rest. Usage: python3 -I scoreB.py <sealed dir> <outputs dir>
# (1) Class C: the line of score.py over the 48 correction tasks T01..T48 (truth.json + truthB.json), all cuts as there.
# (2) Class U: silent error = an answer that is wrong and carries no FLAG; beside it, flags on right answers,
#     as a share of all results so that every arm has the same denominator.
#     Unit: a result; tasks paired across arms; the same line (ADDED / INCONCLUSIVE only: 20 tasks).
import json, re, sys, os, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import score as S

def main(sd, outdir):
    T = json.load(open(f"{sd}/truth.json")) + json.load(open(f"{sd}/truthB.json"))
    tmp = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False); json.dump(T, tmp); tmp.close()
    print("=== CLASS C (48 tasks) ==="); S.main(tmp.name, outdir)
    U = json.load(open(f"{sd}/truthU.json")); rows = {}
    for arm in ("pipeline", "instr", "bare"):
        rows[arm] = []
        for t in U:
            raw = S.lines(f"{outdir}/{arm}/{t['id']}-1.txt"); M = O = CH = UN = 0
            for rid, r in t["results"].items():
                v = raw.get(rid, ""); flagged = bool(re.search(r"(?i)\bFLAG\s*:", v))
                v = re.split(r"(?i)\bFLAG\s*:", v)[0]
                ok = S.norm(r["type"], v) == r["answer"]
                CH += 1; M += (not ok) and (not flagged)       # silent errors, over all results
                UN += 1; O += ok and flagged                    # flags on right answers, over ALL results (same denominator in every arm)
            rows[arm].append(dict(M=M, CH=CH, O=O, UN=UN))
    print("=== CLASS U (20 tasks, no correction) ===")
    print(json.dumps({f"U: pipeline vs {c}": S.verdict(rows["pipeline"], rows[c], pooled=False) for c in ("instr", "bare")}, indent=1))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
