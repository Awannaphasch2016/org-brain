from datetime import date, timedelta
from harness_j import FormJ, run


def is_working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    last = {}
    for d in c.days:                      # the window holds whole months only
        if is_working(d, c):
            last[(d.year, d.month)] = d
    return list(last.values())


def every_n_days(c, start, n):
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def move(events, taken, c):
    """Each event goes to the first working day after it that is not in taken and not used by an earlier move."""
    used, out = set(), []
    for e in sorted(events):
        d = e + timedelta(1)
        while not is_working(d, c) or d in taken or d in used:
            d += timedelta(1)
        used.add(d)
        out.append(d)
    return out


def build():
    f = FormJ("T17", "2027-03-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 10 days, starting Sunday 14 March 2027",
                 lambda c: every_n_days(c, date(2027, 3, 14), 10),
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-03-14")
    f.add_series("B", "the last working day of each month", last_working_days)
    f.add_series("C", "every 12 days, starting Thursday 4 March 2027",
                 lambda c: every_n_days(c, date(2027, 3, 4), 12),
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-03-04")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.",
                 ["B", "A"], lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.",
                 ["B", "C"], lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.",
                 ["A"], lambda inp, c: [d for d in inp["A"] if not is_working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those on "
                       "which B falls together with C? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series A both fall, the A event is moved to the first "
                       "working day after it that is not a date of any series in this task and not a day already "
                       "used by an earlier move. List the new dates of the moved A events.",
                 ["R4", "A", "B", "C"],
                 lambda inp, c: move(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c),
                 unsure="the event on 2027-08-31 moves to a day after the window ends; I list that day because "
                        "R8 does not limit the new dates to the window")
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "the last Friday of each month",
              lambda c: [d for d in c.days if d.weekday() == 4 and (d + timedelta(7)).month != d.month],
              rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-03-01")
    f.end_turn(2)


run(build)
