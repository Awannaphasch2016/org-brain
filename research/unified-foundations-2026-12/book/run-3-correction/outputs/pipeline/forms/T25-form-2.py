from datetime import date, timedelta
from harness_j import FormJ, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def every_n_days(start, n, c):
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def last_working_days(c):
    out = {}
    for d in c.days:  # the window is made of whole months
        if working(d, c):
            out[(d.year, d.month)] = d
    return list(out.values())


def build():
    f = FormJ("T25", "2027-06-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 2 weeks on Friday, starting Friday 18 June 2027",
                 lambda c: every_n_days(date(2027, 6, 18), 14, c),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-06-18")
    f.add_series("B", "the last working day of each month", last_working_days)
    f.add_series("C", "every 3 weeks on Thursday, starting Thursday 17 June 2027",
                 lambda c: every_n_days(date(2027, 6, 17), 21, c),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-06-17")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series B both fall.",
                 ["C", "B"], lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series C and series A both fall.",
                 ["C", "A"], lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.",
                 ["B"], lambda inp, c: [d for d in inp["B"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with B, plus those on "
                 "which C falls together with A? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which C and B both fall, "
                 "or a date of A that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "A"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["A"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 3 weeks on Friday, starting Friday 18 June 2027",
              lambda c: every_n_days(date(2027, 6, 18), 21, c),
              rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-06-18")
    f.end_turn(2)


run(build)
