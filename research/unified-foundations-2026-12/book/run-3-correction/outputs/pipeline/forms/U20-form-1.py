from datetime import date, timedelta
from calendar import monthrange
from harness import Form, run


def is_working(d, holidays):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in holidays


def every_n_days(start, step, c):
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def last_working_days(c):
    out = []
    for y, m in sorted({(d.year, d.month) for d in c.days}):
        d = date(y, m, monthrange(y, m)[1])
        while not is_working(d, c.holidays):
            d -= timedelta(1)
        out.append(d)
    return out


def move(dates, taken, holidays):
    """Each date, in order, to the first later working day not in taken nor used by an earlier move."""
    used = []
    for d in sorted(dates):
        n = d + timedelta(1)
        while not is_working(n, holidays) or n in taken or n in used:
            n += timedelta(1)
        used.append(n)
    return used


def build():
    f = Form("U20", "2027-06-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Friday, starting Friday 11 June 2027.",
                 lambda c: every_n_days(date(2027, 6, 11), 21, c),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-06-11")
    f.add_series("B", "the last working day of each month.", last_working_days)
    f.add_series("C", "every 2 weeks on Friday, starting Friday 4 June 2027.",
                 lambda c: every_n_days(date(2027, 6, 4), 14, c),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-06-04")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.",
                 ["B", "C"], lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.",
                 ["B", "A"], lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "How many dates of series C fall in August 2027?",
                 ["C"], lambda inp, c: sum(1 for d in inp["C"] if (d.year, d.month) == (2027, 8)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on "
                 "which B falls together with A? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series C both fall, the C event is moved to the first "
                 "working day after it that is not a date of any series in this task and not a day already used "
                 "by an earlier move. List the new dates of the moved C events.",
                 ["R4", "A", "B", "C"],
                 lambda inp, c: move(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c.holidays))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
