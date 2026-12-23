from datetime import date

from harness import Form, run


def is_working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def build():
    f = Form("U10", "2027-03-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "every 5 days, starting Wednesday 17 March 2027",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 3, 17) and (d - date(2027, 3, 17)).days % 5 == 0],
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-03-17")
    # The window ends on the last day of a month, so every month's last working day is judged on whole months.
    f.add_series("B", "the last working day of each month",
                 lambda c: [max(d for d in c.days if (d.year, d.month) == m and is_working(d, c))
                            for m in sorted({(d.year, d.month) for d in c.days})])
    f.add_series("C", "every 3 weeks on Tuesday, starting Tuesday 16 March 2027",
                 lambda c: [d for d in c.days
                            if d >= date(2027, 3, 16) and (d - date(2027, 3, 16)).days % 21 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-03-16")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series B both fall.",
                 ["C", "B"], lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series C and series A both fall.",
                 ["C", "A"], lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R6", "How many dates of series B fall in June 2027?",
                 ["B"], lambda inp, c: sum(1 for d in inp["B"] if (d.year, d.month) == (2027, 6)))
    f.add_result("R7", "How many dates are there, in total, on which C falls together with B, plus those on "
                 "which C falls together with A? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which C and B both fall, "
                 "or a date of A that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "A"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["A"] if not is_working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
