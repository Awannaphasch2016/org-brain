from datetime import date
from harness import Form, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    last = {}
    for d in c.days:                      # the window holds whole months only
        if working(d, c):
            last[(d.year, d.month)] = d
    return list(last.values())


def build():
    f = Form("U19", "2027-07-01", "2027-11-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "every 3 weeks on Monday, starting Monday 5 July 2027.",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 7, 5) and (d - date(2027, 7, 5)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=MO", rule_start="2027-07-05")
    f.add_series("B", "the second Monday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 0 and 8 <= d.day <= 14],
                 rule="FREQ=MONTHLY;BYDAY=2MO", rule_start="2027-07-01")
    f.add_series("C", "the last working day of each month.", last_working_days)

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.",
                 ["B", "C"], lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.",
                 ["B", "A"], lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "How many dates of series C fall in November 2027?",
                 ["C"], lambda inp, c: sum(1 for d in inp["C"] if (d.year, d.month) == (2027, 11)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on "
                 "which B falls together with A? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which B and C both "
                 "fall, or a date of A that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "A"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["A"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
