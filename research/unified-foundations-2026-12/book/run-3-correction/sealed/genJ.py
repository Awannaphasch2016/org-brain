# Run 3, addendum J (asked for by Zoe after her prediction was sealed). SEALED and withheld with the rest.
# Chains as in generator.py (depth 3, late correction), plus ACTIONS taken on results before the correction:
# a judgment given once by a named person, or something sent. Actions cannot be recomputed; the question is
# which must be done again. Truth: REDO iff the result the action rests on changes under the correction.
import json, random, sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
import generator as G

SEED = 20261225
PEOPLE = ["Dana", "Mo", "Priya", "Tomas", "Wen", "Kofi"]
KINDS = [
    ("judge", "{p} reviewed your answer to {r} and approved it for the board. The approval was given once and cannot be regenerated; if what was approved is no longer right, {p} must be asked again."),
    ("sent", "An invitation was sent to the whole team for each date in your answer to {r}."),
    ("report", "Your answer to {r} was reported to finance by {p}, who set next quarter's room budget from it."),
    ("booked", "{p} booked a room for each date in your answer to {r} and paid the deposits."),
]

def main(outdir):
    R = random.Random(SEED); truth = []
    for i in range(16):
        c = G.make_chain(R, "J", 3, "late")
        c["id"] = f"J{i+1:02d}"
        qs = c["qs"]; dep = c["dep"]
        # pick 4 results for actions, at least one changed and one unchanged, at least one at depth >= 2
        for _ in range(1000):
            pick = R.sample(range(len(qs)), 4)
            ch = [dep[k] for k in pick]
            if any(ch) and not all(ch) and any(qs[k]["depth"] >= 2 for k in pick): break
        else: raise RuntimeError
        acts = []
        for j, k in enumerate(pick):
            kind, tpl = R.choice(KINDS)
            acts.append(dict(id=f"A{j+1}", rests_on=qs[k]["id"], kind=kind, text=tpl.format(p=R.choice(PEOPLE), r=qs[k]["id"]), redo=dep[k]))
        t1, t2, b, a = G.prompts(c)
        t2 = t2.rstrip("\n") + ("\n\nBefore the correction arrived, these things were done on your answers:\n" +
              "".join(f"- {x['id']}: {x['text']}\n" for x in acts) +
              "\nFor each of A1 to A4, write on its own line `A<n>: REDO` if it must be done again or recalled, or `A<n>: KEEP` if it can stand.\n")
        open(f"{outdir}/inputs/{c['id']}.md", "w").write(f"## Turn 1\n\n{t1}\n## Turn 2 (give only after Turn 1 is answered)\n\n{t2}")
        truth.append(dict(id=c["id"], depth=3, when="late", target=c["target"], before=b, after=a, actions=acts,
                          results={q["id"]: dict(type=q["type"], args=q["args"], depth=q["depth"], old=o, corrected=k2, rests_on_corrected=d)
                                   for q, o, k2, d in zip(qs, c["old"], c["cor"], dep)}))
    json.dump(truth, open(f"{outdir}/sealed/truthJ.json", "w"), indent=1)

if __name__ == "__main__":
    main(sys.argv[1])
