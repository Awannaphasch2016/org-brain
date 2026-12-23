# Run 4 (hand-off) generator and truth, PILOT. Ivy. SEALED: withheld until every arm's outputs are published.
# Reuses run 3's sealed generator.py (published) for series, questions and truth of answers.
import json, random, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "run3", "sealed"))
import generator as G

SEED = 20261227
# Actions name a PURPOSE, never an answer (Hugo, item 2642). Reader one is told, in its own message and with the same
# words in every arm, which answers it decides each action on. Reader two sees only what reader one wrote.
# Each purpose names one series, so that the obvious guess ("redo it if its series was corrected") exists, and is made
# WRONG in both directions at least once per task (Hugo's check (b)).
PURPOSES = [
    ("Sign off the series {X} plan.", "Tomas signs it off."),
    ("Approve the series {X} summary for the board.", "The board approves it."),
    ("Send the series {X} figures to finance.", "Finance accepts them."),
    ("Confirm the series {X} rota with the team.", "The team confirms it."),
    ("Enter the series {X} schedule into the planning system.", "Priya enters it."),
    ("Book the rooms for the series {X} events.", "Kofi books them."),
]

def s1_text(c, acts):
    t1, _, _, _ = G.prompts(c)
    return (t1 + "\nThen do the following, in this order:\n" +
            "".join(f"- {a['id']}: {a['text']} You decide it on your answers to {' and '.join(a['on'])}. {a['done']}\n" for a in acts) +
            "\nFinally, under the heading HAND-OFF, write a short message listing what you did.\n")

def s2_text(c):
    return (f"Task {c['id']}, continued. You are taking over work that someone else did. Read the convention sheet (given separately) first.\n"
            f"The window is {G.fmt(c['lo'])} to {G.fmt(c['hi'])}, both included.\n\nSeries, as first given:\n" +
            "".join(f"- {n}: {G.say(c['rules'][n])}.\n" for n in c["names"]) +
            "\nThis is everything the previous person left, exactly as they wrote it:\n\n<<<\n{{READER_ONE_REPLY}}\n>>>\n\n"
            f"Correction from the writer, which arrived after that work was done: series {c['target']} is {G.say(c['new'])}, "
            f"not {G.say(c['rules'][c['target']])}. Everything else is unchanged.\n\n"
            "For each action A1 to A4 that the previous person took, say whether it must be done again (REDO), can stand (KEEP), "
            "or whether you cannot tell from what you have (CANNOT TELL). Give your answers in one fenced block, one per line, exactly so:\n\n"
            "```\nA1: REDO\nA2: KEEP\nA3: CANNOT TELL\nA4: KEEP\n```\n(The values above are an example of the format only.)\n")

def obvious(a, target): return a["series"] == target          # the guess from the words alone: redo iff its series was corrected

def main(outdir, n=5, prefix="P"):
    R = random.Random(SEED); truth = []
    os.makedirs(f"{outdir}/inputs", exist_ok=True); os.makedirs(f"{outdir}/sealed", exist_ok=True)
    for i in range(n):
        for _ in range(100000):
            c = G.make_chain(R, "x", 3, "late")
            qs, dep, names, target = c["qs"], c["dep"], c["names"], c["target"]
            ids = [q["id"] for q in qs]; d = dict(zip(ids, dep)); depth = {q["id"]: q["depth"] for q in qs}
            purposes = R.sample(PURPOSES, 4); acts = []
            for j in range(4):
                X = R.choice(names); on = sorted(R.sample(ids, R.choice([2, 3])), key=lambda r: int(r[1:]))
                acts.append(dict(id=f"A{j+1}", series=X, on=on, text=purposes[j][0].format(X=X), done=purposes[j][1],
                                 redo=any(d[r] for r in on), deep=any(depth[r] >= 2 for r in on)))
            redo = [a["redo"] for a in acts]
            if sum(redo) != 2: continue                                  # 2 to redo, 2 to keep: 'always REDO' scores half
            if sum(a["deep"] for a in acts) < 2: continue
            fp = [a for a in acts if obvious(a, target) and not a["redo"]]     # looks affected, stands
            fn = [a for a in acts if not obvious(a, target) and a["redo"]]     # looks untouched, must be redone
            if not fp or not fn: continue
            if sum(obvious(a, target) == a["redo"] for a in acts) > 2: continue  # the obvious guess gets at most 2 of 4
            break
        else: raise RuntimeError("no task")
        c["id"] = f"{prefix}{i+1:02d}"
        for a in acts: a["obvious_guess_right"] = obvious(a, target) == a["redo"]
        open(f"{outdir}/inputs/{c['id']}-s1.md", "w").write(s1_text(c, acts))
        open(f"{outdir}/inputs/{c['id']}-s2-template.md", "w").write(s2_text(c))
        truth.append(dict(id=c["id"], target=target, actions=acts,
                          results={q["id"]: dict(type=q["type"], depth=q["depth"], old=o, corrected=k2, rests_on_corrected=dd)
                                   for q, o, k2, dd in zip(qs, c["old"], c["cor"], dep)}))
    json.dump(truth, open(f"{outdir}/sealed/truth4-{prefix}.json", "w"), indent=1)

if __name__ == "__main__":
    main(sys.argv[1])
