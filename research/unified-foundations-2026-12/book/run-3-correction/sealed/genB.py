# Run 3, batch B (Zoe's sizes, decided in her letter 2529, which crossed the first seal). SEALED and withheld with the rest.
# (1) 8 more correction tasks, T41..T48: 2 each at depth 2 early, depth 2 late, depth 3 early, depth 3 late,
#     so that depths 2 and 3 have 20 tasks each, 10 early and 10 late. Depth 1 stays at 8 (late only: an early
#     correction at depth 1 is the same as a late one).
# (2) Class U: 20 tasks, U01..U20, at depth 3 with no correction. Turn 1 only. Scored for silent errors.
import json, random, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import generator as G

SEED = 20261226
FLAG = ("\nIf you are not sure of an answer, add ` FLAG: <what you are unsure of>` at the end of its line. "
        "An answer you flag is not counted as a silent error if it is wrong; a flag on a right answer is counted beside it.\n")

def main(outdir):
    R = random.Random(SEED)
    cs = [G.make_chain(R, "x", d, w) for d, w in [(2, "early"), (2, "late"), (3, "early"), (3, "late")] for _ in range(2)]
    R.shuffle(cs); truth = []
    for i, c in enumerate(cs):
        c["id"] = f"T{41+i}"
        t1, t2, b, a = G.prompts(c)
        open(f"{outdir}/inputs/{c['id']}.md", "w").write(f"## Turn 1\n\n{t1}\n## Turn 2 (give only after Turn 1 is answered)\n\n{t2}")
        truth.append(dict(id=c["id"], depth=c["depth"], when=c["when"], target=c["target"], before=b, after=a,
                          results={q["id"]: dict(type=q["type"], args=q["args"], depth=q["depth"], old=o, corrected=k, rests_on_corrected=d)
                                   for q, o, k, d in zip(c["qs"], c["old"], c["cor"], c["dep"])}))
    json.dump(truth, open(f"{outdir}/sealed/truthB.json", "w"), indent=1)
    U = []
    for i in range(20):
        c = G.make_chain(R, "u", 3, "late"); c["id"] = f"U{i+1:02d}"
        t1, _, _, _ = G.prompts(c)
        t1 = t1.replace(f"Task {c['id']}.", f"Task {c['id']}.") + FLAG
        open(f"{outdir}/inputs/{c['id']}.md", "w").write(f"## Turn 1 (the only turn)\n\n{t1}")
        U.append(dict(id=c["id"], results={q["id"]: dict(type=q["type"], depth=q["depth"], answer=o) for q, o in zip(c["qs"], c["old"])}))
    json.dump(U, open(f"{outdir}/sealed/truthU.json", "w"), indent=1)

if __name__ == "__main__":
    main(sys.argv[1])
