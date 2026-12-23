"""Check of steps 2 and 3 of the decision rule (section 6 of DESIGN.md) by enumeration.

Each of the 16 vocabulary tasks is solid or not in each of three arms, so it has one of 8 patterns.
A result is how many tasks have each pattern. There are 245,157 ways to split 16 tasks among 8 patterns;
all are gone through, for step 3 with A, C and C*, for step 2 with A, B and C.

Every line of a step is tested by itself, never "else if", so that a result with no line and a result
with two lines both show. The one exception is the row "Anything else" of step 2, which the paper itself
defines as what is left. At the end it counts in how many of the possible states of the 4 controls arm A holds
fewer than 2 (step 4), so that H0 cannot be tested and no arm is loaded on that round's result. It does not check the
reading of harm, what counts towards shrinking the work, holding back, clearing, or the smaller set.

Usage:  python3 enumerate_steps.py [path of DESIGN.md]
With a path, the script also checks that each line it applies stands in that file word for word.
It reads nothing else and writes nothing but its report. Standard library only.
"""
import sys
from collections import Counter
from functools import lru_cache
from itertools import product

TASKS = 16
CEILING = 12                 # step 3 (a)
A_SOLID = 10                 # step 1, first line
M_PRIMES = (0, 3, 6, 16)     # tasks moved between A and A'
CB, AB, NG, UN = "clearly better", "A clearly better", "no gain", "unclear"
PATTERNS = [(a, x, y) for a in (0, 1) for x in (0, 1) for y in (0, 1)]


@lru_cache(maxsize=None)
def word(won, lost, mp):
    """The table of the four words, read top to bottom. For an arm R that is not A, "A clearly better" means R is."""
    net, moved = won - lost, won + lost
    if net >= 5 and lost <= 1: return CB
    if net <= -5 and won <= 1: return AB
    if -4 <= net <= 1 and (moved < 6 or moved <= mp): return NG
    return UN


def splits(total, parts):
    if parts == 1:
        yield (total,)
        return
    for first in range(total + 1):
        for rest in splits(total - first, parts - 1):
            yield (first,) + rest


def pair(counts, i, j):
    """Arm i read against arm j: tasks won, tasks lost."""
    won = sum(n for n, p in zip(counts, PATTERNS) if p[i] and not p[j])
    lost = sum(n for n, p in zip(counts, PATTERNS) if p[j] and not p[i])
    return won, lost


def solid(counts, i):
    return sum(n for n, p in zip(counts, PATTERNS) if p[i])


def tell(counts, names):
    """One result in plain words."""
    out = []
    for n, p in zip(counts, PATTERNS):
        if n:
            on = [name for name, s in zip(names, p) if s]
            out.append(f"{n} solid in " + (" and ".join(on) + " only" if 0 < len(on) < 3 else "all three" if on else "none"))
    w = lambda i, j: "won %d, lost %d" % pair(counts, i, j)
    return (f"{'; '.join(out)}. Solid: " + ", ".join(f"{n} {solid(counts, i)}" for i, n in enumerate(names))
            + f". {names[1]} against A: {w(1, 0)}. {names[2]} against A: {w(2, 0)}. {names[1]} against {names[2]}: {w(1, 2)}")


# ---- Step 3. Arms in the order A, C, C*. ----
B_LINES = {
    "(b) harm": ("C* reads *A clearly better*: handing over the entries did harm.", lambda f: f["s_a"] == AB),
    "(b) clearly better": ("C* clearly better than A: they do", lambda f: f["s_a"] == CB),
    "(b) no gain": ("C* no better than A, which means *no gain* as defined above", lambda f: f["s_a"] == NG),
    "(b) unclear": ("C* *unclear* against A, as defined above", lambda f: f["s_a"] == UN),
}
C_LINE_1 = ("C* clearly better than C: the entries work, and finding them is the problem.", lambda f: f["s_c"] == CB)
LEVEL = "C not clearly better than A, and C* not clearly better than C, and C not clearly better than C*"
def level(f): return f["c_a"] != CB and f["s_c"] != CB and f["c_s"] != CB
C_LINE_2_BEFORE = (LEVEL + ": the same reading, weaker.", level)
C_LINE_2_MORE = (LEVEL + ", and C* against C has a net of 2 or more: finding the entries is probably the problem, but it is not shown: "
                 "write it down as a lead, and read C's log for look-ups that missed. Nothing is acted on; \"improve the look-up\" follows from the first line of (c) alone.",
                 lambda f: level(f) and f["net_s_c"] >= 2)
C_LINE_2_LESS = (LEVEL + ", and C* against C has a net of less than 2: step 3 changes nothing; write it down as a lead.",
                 lambda f: level(f) and f["net_s_c"] < 2)
C_LINE_3 = ("C clearly better than A, and neither C nor C* clearly better than the other", lambda f: f["c_a"] == CB and f["s_c"] != CB and f["c_s"] != CB)
C_LINE_4 = ("C clearly better than C*: step 3 changes nothing", lambda f: f["c_s"] == CB)
C_BEFORE = {"(c) line 1": C_LINE_1, "(c) line 2": C_LINE_2_BEFORE, "(c) line 3": C_LINE_3, "(c) line 4": C_LINE_4}
C_AFTER = {"(c) line 1": C_LINE_1, "(c) line 2, net 2 or more": C_LINE_2_MORE, "(c) line 2, net less than 2": C_LINE_2_LESS, "(c) line 3": C_LINE_3, "(c) line 4": C_LINE_4}


def step3(results, c_lines, ceiling, step1, mp):
    out = {"results": 0, "one": 0, "none": [], "many": [], "c read": 0, "lines": Counter(), "hold-back": 0, "(d) lead": 0}
    for counts, a, c, s, sa, ca, sc in results:
        if step1 and a >= A_SOLID: continue
        out["results"] += 1
        f = {"s_a": word(*sa, mp), "c_a": word(*ca, mp), "s_c": word(*sc, mp), "c_s": word(sc[1], sc[0], mp), "net_s_c": sc[0] - sc[1]}
        b = [k for k, (_, test) in B_LINES.items() if test(f)]
        read_c = f["s_a"] == CB and not (ceiling and c >= CEILING)
        cs = [k for k, (_, test) in c_lines.items() if test(f)] if read_c else []
        out["c read"] += read_c
        out["lines"].update(b + cs)
        out["hold-back"] += f["c_a"] == CB and f["s_a"] in (NG, AB)
        out["(d) lead"] += f["s_a"] != CB and f["s_c"] == CB and f["c_a"] == AB
        if len(b) > 1 or len(cs) > 1: out["many"].append((counts, b + cs))
        elif not b or (read_c and not cs): out["none"].append((counts, b + cs))
        else: out["one"] += 1
    return out


# ---- Step 2. Arms in the order A, B, C. ----
STEP1_QUOTE = "With A solid on 9 there are 5 ways for an arm to be clearly better, on 10 there are 3, on 11 one, on 12 none; the reading stops at 10."
STEP1_WAYS = {9: 5, 10: 3, 11: 1, 12: 0}
CONTROLS = 4
CONTROLS_QUOTE = "If A holds fewer than 2 of the 4 controls, H0 cannot be tested that round and reads inconclusive for every arm: the controls could not tell. (That is 5 of the 16 possible states of which controls A holds"
# Sentences that no count here applies. They are looked up so that a change to them is noticed.
OTHER_QUOTES = ["This harm, on the 16 tasks, counts at least as much as a \"no gain\" towards shrinking the work, but it does not shrink the work at once; harm on the controls never counts towards it (step 4).",
                "if both arms again show *A clearly better* or *no gain*, in any mix",
                "No arm is loaded on that round's result either, whatever any other line says",
                "Harm on the controls never counts towards shrinking the work, in any round"]
STEP2_QUOTES = ["An arm that A beats clearly (it reads *A clearly better*)", "B is clearly better than A, C is not", "C is clearly better than A, B is not",
                "Both are, and neither is clearly better than the other", "Both are, and B is clearly better than C",
                "Both are, and C is clearly better than B", "Both show no gain", "Anything else",
                "The other arm is read by the remaining rows as if alone; if it shows *no gain*, the round reads \"Both show no gain\".",
                "except step 2's harm row, which takes out the arm it names and leaves the other arm to the rows that follow"]


def step2_rows(own, other, b_a, c_a, b_c, c_b):
    """Every row that applies to one arm. own, other: the words of this arm and of the other one against A."""
    if own == AB: return ["harm"]            # the harm row takes this arm out of the rows that follow
    rows = []
    if b_a == CB and c_a != CB: rows.append("B only")
    if c_a == CB and b_a != CB: rows.append("C only")
    if b_a == CB and c_a == CB and b_c != CB and c_b != CB: rows.append("both, neither better")
    if b_a == CB and c_a == CB and b_c == CB: rows.append("both, B better")
    if b_a == CB and c_a == CB and c_b == CB: rows.append("both, C better")
    if own == NG and other in (NG, AB): rows.append("both no gain")
    return rows or ["anything else"]


def step2(results, step1, mp):
    out = {"results": 0, "one": 0, "none": [], "many": [], "combinations": Counter()}
    for counts, a, b, c, ba, ca, bc in results:
        if step1 and a >= A_SOLID: continue
        out["results"] += 1
        b_a, c_a, b_c, c_b = word(*ba, mp), word(*ca, mp), word(*bc, mp), word(bc[1], bc[0], mp)
        rb, rc = step2_rows(b_a, c_a, b_a, c_a, b_c, c_b), step2_rows(c_a, b_a, b_a, c_a, b_c, c_b)
        if len(rb) > 1 or len(rc) > 1: out["many"].append((counts, (rb, rc)))
        elif not rb or not rc: out["none"].append((counts, (rb, rc)))
        else: out["one"] += 1
        out["combinations"][(b_a, c_a, " / ".join(rb), " / ".join(rc))] += 1
    return out


def show(label, out, names):
    print(f"{label}: results {out['results']:,}; exactly one line {out['one']:,}; no line {len(out['none']):,}; two or more {len(out['many']):,}")
    for kind in ("none", "many"):
        for counts, lines in out[kind][:3]:
            print(f"    example, {kind}: {tell(counts, names)}. Lines: {lines}")


def main():
    if len(sys.argv) > 1:
        text = open(sys.argv[1], encoding="utf-8").read()
        quotes = [q for q, _ in list(B_LINES.values()) + list(C_AFTER.values())] + STEP2_QUOTES + [STEP1_QUOTE, CONTROLS_QUOTE]
        missing = [q for q in quotes if q not in text]
        print(f"Lines applied here that stand word for word in the file given: {len(quotes) - len(missing)} of {len(quotes)}")
        for q in missing: print("    not found:", q)
        absent = [q for q in OTHER_QUOTES if q not in text]
        print(f"Sentences on shrinking the work and on loading, not applied here, that stand there word for word: {len(OTHER_QUOTES) - len(absent)} of {len(OTHER_QUOTES)}")
        for q in absent: print("    not found:", q)
        print()

    names3, names2 = ("A", "C", "C*"), ("A", "B", "C")
    r3 = [(c, solid(c, 0), solid(c, 1), solid(c, 2), pair(c, 2, 0), pair(c, 1, 0), pair(c, 2, 1)) for c in splits(TASKS, 8)]
    r2 = [(c, solid(c, 0), solid(c, 1), solid(c, 2), pair(c, 1, 0), pair(c, 2, 0), pair(c, 1, 2)) for c in splits(TASKS, 8)]
    assert len(r3) == len(r2) == 245157
    print(f"Ways to split {TASKS} tasks among 8 patterns: {len(r3):,}. With A solid on {A_SOLID} or more: {sum(r[1] >= A_SOLID for r in r3):,}\n")

    scopes = [("all results, ceiling (a) left out", False, False), ("all results, ceiling (a) applied", True, False),
              ("ceiling (a) and step 1's first line applied", True, True)]
    for title, lines in (("STEP 3, BEFORE (c) line 2 was split", C_BEFORE), ("STEP 3, AFTER (c) line 2 was split", C_AFTER)):
        print(title)
        for label, ceiling, step1 in scopes:
            for mp in M_PRIMES:
                out = step3(r3, lines, ceiling, step1, mp)
                if mp == M_PRIMES[0]:
                    show(f"  M'={mp}, {label}", out, names3)
                    print(f"    (c) is read in {out['c read']:,}. Results per line: " + "; ".join(f"{k} {out['lines'][k]:,}" for k in [*B_LINES, *lines]))
                    first = (out["results"], out["one"], len(out["none"]), len(out["many"]), out["c read"])
                else:
                    same = first == (out["results"], out["one"], len(out["none"]), len(out["many"]), out["c read"])
                    print(f"    M'={mp}: " + ("the same counts of one, none and two or more" if same else "DIFFERENT")
                          + f"; (b) no gain {out['lines']['(b) no gain']:,}, (b) unclear {out['lines']['(b) unclear']:,}")
                    assert same
        print()

    print("WHERE THE RESULTS OF THE OLD LINE 2 WENT (M'=0; M' does not enter these lines)")
    for label, ceiling, step1 in scopes:
        old, more, less = [], [], []
        for r in r3:
            if (step1 and r[1] >= A_SOLID) or word(*r[4], 0) != CB or (ceiling and r[2] >= CEILING): continue
            f = {"c_a": word(*r[5], 0), "s_c": word(*r[6], 0), "c_s": word(r[6][1], r[6][0], 0), "net_s_c": r[6][0] - r[6][1]}
            for box, line in ((old, C_LINE_2_BEFORE), (more, C_LINE_2_MORE), (less, C_LINE_2_LESS)):
                if line[1](f): box.append(r)
        assert sorted(old) == sorted(more + less)      # exactly one of the two for every result that reached the old line
        nets = Counter((r[6][0] > r[6][1]) - (r[6][0] < r[6][1]) for r in less)
        print(f"  {label}: old line {len(old):,}; net 2 or more {len(more):,}; net less than 2 {len(less):,}"
              f" (of these C* ahead by 1: {nets[1]:,}, level: {nets[0]:,}, C ahead: {nets[-1]:,}); C ahead among net 2 or more: {sum(r[2] > r[3] for r in more)}")
    for name, box in (("net 2 or more", more), ("net less than 2", less)): print(f"    example, {name}: {tell(box[len(box) // 2][0], names3)}")
    print()

    print("PLANTED FAULTS, ceiling and step 1 applied, M'=0")
    print("  1. The line for a net of less than 2 taken out. The script must report results with no line.")
    planted = step3(r3, {k: v for k, v in C_AFTER.items() if v is not C_LINE_2_LESS}, True, True, 0)
    show("  planted", planted, names3)
    assert planted["none"] and not planted["many"]
    print("  2. The other line widened to a net of 1 or more. The script must report results with two lines.")
    wide = (C_LINE_2_MORE[0], lambda f: level(f) and f["net_s_c"] >= 1)
    planted = step3(r3, {**C_AFTER, "(c) line 2, net 2 or more": wide}, True, True, 0)
    show("  planted", planted, names3)
    assert planted["many"] and not planted["none"]
    print()

    print("STEP 2 (the words of its first row were edited, not when a row applies)")
    for label, step1 in (("all results", False), ("step 1's first line applied", True)):
        for mp in M_PRIMES:
            out = step2(r2, step1, mp)
            show(f"  M'={mp}, {label}", out, names2)
            if step1 and mp == 6: table = out["combinations"]
    print("\n  The combinations met, step 1's first line applied, M'=6 (word of B; word of C; row for B; row for C; results):")
    for k, n in sorted(table.items()): print(f"    {k[0]}; {k[1]}; {k[2]}; {k[3]}; {n:,}")
    print(f"  Different combinations: {len(table)}\n")

    print("STEP 1, first line: the ways an arm can still be clearly better than A, by the tasks A is solid on")
    for a in (9, 10, 11, 12):
        ways = [(w, l) for w in range(TASKS - a + 1) for l in range(a + 1) if word(w, l, 0) == CB]
        assert len(ways) == STEP1_WAYS[a]
        print(f"  A solid on {a}, {TASKS - a} not solid: {len(ways)} way(s): " + ("; ".join(f"won {w}, lost {l}" for w, l in ways) or "none"))
    ended = Counter((word(*r[4], 0) == AB) + (word(*r[5], 0) == AB) for r in r2 if r[1] >= A_SOLID)
    print(f"  A solid on 10 or more, arms B and C: no harm in {ended[0]:,}; harm by one arm in {ended[1]:,}; harm by both in {ended[2]:,}")
    low = [r for r in r2 if max(r[1:4]) <= 3]
    print(f"STEP 1, second line: A, B and C all solid on 3 or fewer: {len(low):,}; an arm that A beats clearly or that is clearly better than A among them: "
          f"{sum(word(*p, 0) in (CB, AB) for r in low for p in r[4:6])}\n")

    print("STEP 0, the ways A' can differ from A (tasks won, tasks lost), by its two sentences")
    ways = [(w, l) for w in range(TASKS + 1) for l in range(TASKS + 1 - w)]
    ends = {x for x in ways if abs(x[0] - x[1]) >= 3}
    goes = {x for x in ways if sum(x) >= 6}
    print(f"  ways {len(ways)}; the round ends (net of 3 or more either way) {len(ends)}; 6 or more tasks moved, 'the round then goes on' {len(goes)}; both sentences apply {len(ends & goes)}, for example "
          + "; ".join(f"won {w}, lost {l}" for w, l in sorted(ends & goes)[:3]) + f"; neither applies {len(set(ways) - ends - goes)}\n")

    print("THE SECOND READING OF C* (A and C* only: 4 patterns inside the marked tasks, 4 outside), for each possible number of marked tasks from 3 to 8")
    print("  marked | results | clearly better on both | on all 16 only | on the smaller set only, and its word on the 16 with M'=0 and M'=16 | on neither")
    pats = [(0, 0), (0, 1), (1, 0), (1, 1)]
    for k in range(3, 9):
        c, lead = Counter(), {0: Counter(), 16: Counter()}
        for m in splits(k, 4):
            for o in splits(TASKS - k, 4):
                small = word(o[1], o[2], 0) == CB
                w16 = word(o[1] + m[1], o[2] + m[2], 0)
                c[(w16 == CB, small)] += 1
                if small and w16 != CB:
                    for mp in lead: lead[mp][word(o[1] + m[1], o[2] + m[2], mp)] += 1
        print(f"  {k} | {sum(c.values()):,} | {c[(True, True)]:,} | {c[(True, False)]:,} | {c[(False, True)]:,} {'; '.join(f'{k2} {n}' for k2, n in lead[0].items())} // {'; '.join(f'{k2} {n}' for k2, n in lead[16].items())} | {c[(False, False)]:,}")

    states = list(product((0, 1), repeat=CONTROLS))    # which of the 4 controls A holds
    few = [s for s in states if sum(s) < 2]
    assert (len(few), len(states)) == (5, 16)          # the two numbers in the paper
    print(f"\nSTEP 4, the controls: possible states of which of the {CONTROLS} controls A holds: {len(states)}; A holds fewer than 2 in {len(few)}"
          f" (none in {sum(sum(s) == 0 for s in states)}, exactly 1 in {sum(sum(s) == 1 for s in states)})")


if __name__ == "__main__":
    main()
