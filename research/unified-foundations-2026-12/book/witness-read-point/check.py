# The read-point check, run mechanically: for every act whose effect lands later, and every
# conjunct of its guard, search for a reachable state INSIDE the interval where the conjunct is false.
import maude, sys, itertools
maude.init(advise=False)
maude.load(sys.argv[1] if len(sys.argv) > 1 else "gate2.maude")
INIT = "< atGate | noObl | idle | has | none >"
ACTS = {"approve": ["right held", "obligation not open", "still the latest decision"],
        "reject":  ["right held", "still the latest decision"],
        "revise":  ["right held", "still the latest decision"]}
def violated(act, conjunct):   # a pattern for "inside the interval, this conjunct is false", with a condition
    if conjunct == "right held":            return f"< atGate | O:Obl | pending({act}) | lost | L:Latest >", None
    if conjunct == "obligation not open":   return f"< atGate | open | pending({act}) | R:Right | L:Latest >", None
    if conjunct == "still the latest decision": return f"< atGate | O:Obl | pending({act}) | R:Right | L:Latest >", f"L:Latest =/= last({act})"
for modname in ["GATE2", "GATE2-OPEN"]:
    m = maude.getModule(modname); init = m.parseTerm(INIT)
    states = sum(1 for _ in init.search(maude.ANY_STEPS, m.parseTerm("S:G")))
    print(f"== {modname}: {states} reachable states")
    for act, conjs in ACTS.items():
        for c in conjs:
            pat, cond = violated(act, c)
            conds = [maude.EqualityCondition(m.parseTerm(cond), m.parseTerm("true"))] if cond else []
            hit = None
            for sol, subst, path, nrew in init.search(maude.ANY_STEPS, m.parseTerm(pat), conds):
                steps = [str(r.getLabel()) for r in path() if not isinstance(r, maude.Term)]
                hit = (str(sol), steps); break
            print(f"  {act:8s} | {c:26s} | " + ("NOT falsifiable in the interval" if hit is None else "FLAGGED: " + " > ".join(hit[1])))
