from datetime import timedelta
from harness_j import FormJ, run


def working(d, c):
    """Sheet rule 2: Monday to Friday, not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    """Sheet rule 9: the last working day of each month."""
    out = []
    for d in c.days:
        if not working(d, c):
            continue
        e = d + timedelta(1)
        while e.month == d.month and not working(e, c):
            e += timedelta(1)
        if e.month != d.month:
            out.append(d)
    return out


def last_weekday(c, wd):
    """Sheet rule 7: the last such weekday in each month."""
    return [d for d in c.days if d.weekday() == wd and (d + timedelta(7)).month != d.month]


def build():
    f = FormJ("T24", "2027-05-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last working day of each month", lambda c: last_working_days(c))
    f.add_series("B", "the last working day of each month", lambda c: last_working_days(c))
    f.add_series("C", "the last Tuesday of each month", lambda c: last_weekday(c, 1),
                 rule="FREQ=MONTHLY;BYDAY=-1TU", rule_start="2027-05-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which A falls together with C, plus those on which "
                       "A falls together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and C both fall, "
                       "or a date of B that is not a working day? Answer \"none\" if there is none.", ["R4", "B"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["B"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "the last Friday of each month", lambda c: last_weekday(c, 4),
              rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-05-01")
    f.end_turn(2)


run(build)
