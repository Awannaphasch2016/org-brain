from datetime import date, timedelta
from harness import Form, run


def is_working(d, c):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def every_n_days(start, n, c):
    """Sheet rules 5 and 6: the start date itself, and every n days after it, within the window."""
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def move_each(events, taken, c):
    """Move each event, in date order, to the first working day after it that is neither
    a date in `taken` nor a day used by an earlier move."""
    used = []
    for e in sorted(events):
        d = e + timedelta(1)
        while not is_working(d, c) or d in taken or d in used:
            d += timedelta(1)
        used.append(d)
    return used


def build():
    f = Form("U04", "2027-03-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "every 15 days, starting Wednesday 17 March 2027.",
                 lambda c: every_n_days(date(2027, 3, 17), 15, c),
                 rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-03-17")
    f.add_series("B", "the third Friday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and 15 <= d.day <= 21],
                 rule="FREQ=MONTHLY;BYDAY=3FR", rule_start="2027-03-01")
    f.add_series("C", "every 2 weeks on Friday, starting Friday 5 March 2027.",
                 lambda c: every_n_days(date(2027, 3, 5), 14, c),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-03-05")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if not is_working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on which "
                       "B falls together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series C both fall, the C event is moved to the first working "
                       "day after it that is not a date of any series in this task and not a day already used by an "
                       "earlier move. List the new dates of the moved C events.", ["R4", "A", "B", "C"],
                 lambda inp, c: move_each(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
