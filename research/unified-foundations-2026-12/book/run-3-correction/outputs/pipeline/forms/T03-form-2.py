from datetime import date
from harness_j import FormJ, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def every_n_days(c, start, n):
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def move(dates, taken, c):
    """Each date, in order, goes to the first later working day that is free."""
    used = []
    for x in sorted(dates):
        for d in c.days:
            if d > x and working(d, c) and d not in taken and d not in used:
                used.append(d)
                break
    return used


def build():
    f = FormJ("T03", "2027-05-01", "2027-10-31",
              holidays=["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
                        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every Monday, starting Sunday 2 May 2027",
                 lambda c: [d for d in c.days if d.weekday() == 0 and d >= date(2027, 5, 2)],
                 rule="FREQ=WEEKLY;BYDAY=MO", rule_start="2027-05-02")
    f.add_series("B", "every 12 days, starting Saturday 1 May 2027",
                 lambda c: every_n_days(c, date(2027, 5, 1), 12),
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-05-01")
    f.add_series("C", "every 3 weeks on Thursday, starting Thursday 6 May 2027",
                 lambda c: every_n_days(c, date(2027, 5, 6), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-05-06")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.", ["B"],
                 lambda inp, c: [d for d in inp["B"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on which "
                 "A falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series A and series B both fall, the B event is moved to the first working "
                 "day after it that is not a date of any series in this task and not a day already used by an earlier "
                 "move. List the new dates of the moved B events.", ["R4", "A", "B", "C"],
                 lambda inp, c: move(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 5 days, starting Saturday 1 May 2027",
              lambda c: every_n_days(c, date(2027, 5, 1), 5),
              rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-05-01")
    f.end_turn(2)


run(build)
