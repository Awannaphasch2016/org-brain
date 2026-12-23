"""The reading rule for the first harness run (Ivy's rule, counted by run; checked by Hugo, 23 Dec 2026).

Each run scores r = 0..3 right acts on three planted decision points of one kind.
G = the 3 runs with the glossary; A and B = the two sets of 3 runs without.
Read in this order; the first line that holds wins. VOID (a run fails the delivery check) comes before all.
`further` is how many more right acts of 9 the glossary arm needs for LOOK FURTHER: Ivy proposed 3, Hugo 4.
Run: python3 reading_rule.py   prints the count over all 4^9 results and the chances under two models
of how the three points inside one run behave (independent, or all moving together).
"""
import itertools
from collections import Counter
from math import comb

def rule(G, A, B, further):
    if min(G) > max(A + B): return "supports"
    if max(G) < min(A + B): return "worse"
    if abs(sum(A) - sum(B)) >= 4: return "noise"
    if sum(G) >= max(sum(A), sum(B)) + further: return "look further"
    lo, hi = sorted((sum(A), sum(B)))
    if lo <= sum(G) <= hi: return "no difference"
    return "mixed"

RUNS = list(itertools.product(range(4), repeat=3))
independent = lambda p: [comb(3, k) * p**k * (1 - p) ** (3 - k) for k in range(4)]
together = lambda p: [1 - p, 0, 0, p]

for further in (3, 4):
    count = Counter(rule(G, A, B, further) for G in RUNS for A in RUNS for B in RUNS)
    print(f"LOOK FURTHER at +{further}: {dict(count)} of {sum(count.values())}")
    for name, model in (("independent", independent), ("moving together", together)):
        for p0, p1 in ((0.5, 0.5), (0.2, 0.2), (0.8, 0.8), (0.2, 0.8), (0.3, 0.7)):
            P0, P1 = model(p0), model(p1)
            out = Counter()
            for G in RUNS:
                pg = P1[G[0]] * P1[G[1]] * P1[G[2]]
                if not pg: continue
                for A in RUNS:
                    pa = P0[A[0]] * P0[A[1]] * P0[A[2]]
                    if not pa: continue
                    for B in RUNS:
                        pb = P0[B[0]] * P0[B[1]] * P0[B[2]]
                        if pb: out[rule(G, A, B, further)] += pg * pa * pb
            print(f"  {name}, right act {p0:.0%} without and {p1:.0%} with: " + ", ".join(f"{k} {v:.1%}" for k, v in sorted(out.items())))
