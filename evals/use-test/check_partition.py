"""Check of the four words that read one arm against another over 16 tasks.

W tasks won, L tasks lost, N = W - L (net), M = W + L (tasks moved),
Mp = tasks moved between the two identical arms A and A' (from the deciding version of step 0).
The table, as Hugo and Ivy each wrote it on 23 Dec 2026:
  clearly better    N >= 5 and L <= 1
  A clearly better  N <= -5 and W <= 1
  no gain           -4 <= N <= 1 and (M < 6 or M <= Mp)
  unclear           every other case
This script shows that the first three rows never overlap, so that every result has exactly one word
whatever the order of reading, and counts the cells.
"""
from collections import Counter
TASKS = 16
def rows(W, L, Mp):
    N, M = W - L, W + L
    r = []
    if N >= 5 and L <= 1: r.append("clearly better")
    if N <= -5 and W <= 1: r.append("A clearly better")
    if -4 <= N <= 1 and (M < 6 or M <= Mp): r.append("no gain")
    return r
count, overlaps, cells = Counter(), [], 0
for W in range(TASKS + 1):
    for L in range(TASKS + 1 - W):
        for Mp in range(TASKS + 1):
            r = rows(W, L, Mp); cells += 1
            if len(r) > 1: overlaps.append((W, L, Mp, r))
            count[r[0] if r else "unclear"] += 1
print("cells:", cells)
print("cells where two of the first three rows both apply:", len(overlaps))
for k in ("clearly better", "A clearly better", "no gain", "unclear"): print(f"  {k}: {count[k]}")
assert not overlaps and sum(count.values()) == cells
# the worked cases that had no word, or two, under the sentences
def word(W, L, Mp):
    r = rows(W, L, Mp); return r[0] if r else "unclear"
for label, W, L, Mp in [("net 0, nothing moved", 0, 0, 0), ("net 1 with 5 moved", 3, 2, 0), ("net 0 with 8 moved, A' moved 8", 4, 4, 8),
                        ("net 0 with 8 moved, A' moved 3", 4, 4, 3), ("net 3 with 5 moved", 4, 1, 0), ("net 4 with 4 moved", 4, 0, 0),
                        ("net 5 with 1 lost", 6, 1, 0), ("net 5 with 2 lost", 7, 2, 0), ("net -4 with 4 moved", 0, 4, 0),
                        ("net -5 with 0 won", 0, 5, 0), ("net -5 with 1 won, 7 moved, A' moved 9", 1, 6, 9), ("net -5 with 2 won", 2, 7, 0)]:
    print(f"  {label}: {word(W, L, Mp)}")
