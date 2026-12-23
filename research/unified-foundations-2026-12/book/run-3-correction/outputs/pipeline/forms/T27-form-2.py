from datetime import date
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]


def every_n_days(c, start, n):
    """The start date and every n days after it, within the window."""
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def working(d, c):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def build():
    f = FormJ("T27", "2027-07-01", "2027-10-31", holidays=HOLIDAYS)
    f.add_series("A", "every 2 weeks on Thursday, starting Thursday 15 July 2027.",
                 lambda c: every_n_days(c, date(2027, 7, 15), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TH", rule_start="2027-07-15")
    f.add_series("B", "every 2 weeks on Wednesday, starting Wednesday 21 July 2027.",
                 lambda c: every_n_days(c, date(2027, 7, 21), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-07-21")
    f.add_series("C", "every 3 weeks on Thursday, starting Thursday 15 July 2027.",
                 lambda c: every_n_days(c, date(2027, 7, 15), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-07-15")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.", ["B"],
                 lambda inp, c: [d for d in inp["B"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with B, plus those on which "
                 "C falls together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which C and B both fall, "
                 "or a date of A that is not a working day? Answer \"none\" if there is none.", ["R4", "A"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["A"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every 2 weeks on Monday, starting Monday 19 July 2027.",
              lambda c: every_n_days(c, date(2027, 7, 19), 14),
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-07-19")
    f.end_turn(2)


run(build)
