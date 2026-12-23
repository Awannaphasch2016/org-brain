from datetime import date, timedelta
from harness_j import FormJ, run

HOL = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
       "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]


def every(start, n):
    """Rule 5 and rule 6: the start date and every n days after it."""
    return lambda c: [d for d in c.days if d >= start and (d - start).days % n == 0]


def weekly(start, wd):
    """Rule 4: every such weekday on or after the start date (Monday is 0)."""
    return lambda c: [d for d in c.days if d >= start and d.weekday() == wd]


def both(x, y):
    return lambda inp, c: [d for d in inp[x] if d in inp[y]]


def moved(inp, c):
    """First working day after each shared date that is no series date and not used by an earlier move."""
    taken = set(inp["A"]) | set(inp["B"]) | set(inp["C"])
    out = []
    for d in inp["R4"]:
        n = d + timedelta(1)
        while n.weekday() > 4 or n in c.holidays or n in taken:
            n += timedelta(1)
        taken.add(n)
        out.append(n)
    return [n for n in out if c.first <= n <= c.last]  # rule 1


def build():
    f = FormJ("J12", "2027-07-01", "2027-10-31", holidays=HOL)
    f.add_series("A", "every 3 weeks on Friday, starting Friday 16 July 2027", every(date(2027, 7, 16), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-07-16")
    f.add_series("B", "every 5 days, starting Wednesday 21 July 2027", every(date(2027, 7, 21), 5),
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-07-21")
    f.add_series("C", "every Monday, starting Friday 9 July 2027", weekly(date(2027, 7, 9), 0),
                 rule="FREQ=WEEKLY;BYDAY=MO", rule_start="2027-07-09")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.", ["B", "C"], both("B", "C"))
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.", ["B", "A"], both("B", "A"))
    f.add_result("R6", "How many dates of series C fall in August 2027?", ["R3"],
                 lambda inp, c: sum(1 for d in inp["R3"] if (d.year, d.month) == (2027, 8)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on which B falls "
                 "together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series C both fall, the C event is moved to the first working day "
                 "after it that is not a date of any series in this task and not a day already used by an earlier move. "
                 "List the new dates of the moved C events.", ["R4", "A", "B", "C"], moved)
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 15 days, starting Wednesday 21 July 2027", every(date(2027, 7, 21), 15),
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-07-21")
    f.add_action("A1", "Your answer to R5 was reported to finance by Priya, who set next quarter's room budget from it.", ["R5"])
    f.add_action("A2", "Your answer to R4 was reported to finance by Tomas, who set next quarter's room budget from it.", ["R4"])
    f.add_action("A3", "Priya booked a room for each date in your answer to R3 and paid the deposits.", ["R3"])
    f.add_action("A4", "An invitation was sent to the whole team for each date in your answer to R7.", ["R7"])
    f.end_turn(2)


run(build)
