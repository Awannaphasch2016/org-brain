# Checks the reading rule of the first harness run (Hugo and Ivy, 23 Dec 2026).
# T = right acts of 9 in the glossary arm (3 runs x 3 points of one kind);
# A, B = the same in the two sets of runs without the glossary.
# Run: python3 -I reading-rule-check.py
from math import comb
import itertools

def read(T, A, B):
    # VOID (a run failed the delivery check) is decided before this.
    if abs(A - B) >= 4: return "noise"
    if T - max(A, B) >= 4: return "supports"
    if min(A, B) - T >= 4: return "worse"
    return "no difference"

count = {}
for T, A, B in itertools.product(range(10), repeat=3):
    v = read(T, A, B); count[v] = count.get(v, 0) + 1
print("all 1,000 results:", count)

def arm(p, together):
    # together: the three points of a run are all right or all wrong
    if not together: return [comb(9, k) * p**k * (1 - p)**(9 - k) for k in range(10)]
    out = [0] * 10
    for j in range(4): out[3 * j] = comb(3, j) * p**j * (1 - p)**(3 - j)
    return out

for together in (False, True):
    for p0, p1 in ((.5, .5), (.2, .2), (.2, .8), (.3, .7), (.1, .9)):
        g, w = arm(p1, together), arm(p0, together)
        s = sum(g[T] * w[A] * w[B] for T in range(10) for A in range(10) for B in range(10) if read(T, A, B) == "supports")
        print("points %s, right %.0f%% -> %.0f%%: supports %.3f" % ("together" if together else "independent", p0 * 100, p1 * 100, s))
