from datetime import date
from harness import Form, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]


def every(c, start, step):
    """The start date and every `step` days after it, within the window (sheet rules 5 and 6)."""
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def working(d, c):
    """Monday to Friday and not a listed holiday (sheet rule 2)."""
    return d.weekday() < 5 and d not in c.holidays


def build():
    f = Form("U11", "2027-01-01", "2027-05-31", holidays=HOLIDAYS)
    f.add_series("A", "every 5 days, starting Friday 8 January 2027.",
                 lambda c: every(c, date(2027, 1, 8), 5),
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-01-08")
    f.add_series("B", "every 2 weeks on Wednesday, starting Wednesday 6 January 2027.",
                 lambda c: every(c, date(2027, 1, 6), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-01-06")
    f.add_series("C", "every 12 days, starting Wednesday 13 January 2027.",
                 lambda c: every(c, date(2027, 1, 13), 12),
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-01-13")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.",
                 ["A", "C"], lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.",
                 ["A", "B"], lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series C fall in April 2027?",
                 ["C"], lambda inp, c: sum(1 for d in inp["C"] if (d.year, d.month) == (2027, 4)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on which "
                       "A falls together with B? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and C both fall, or a "
                       "date of B that is not a working day? Answer \"none\" if there is none.",
                 ["R4", "B"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["B"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
