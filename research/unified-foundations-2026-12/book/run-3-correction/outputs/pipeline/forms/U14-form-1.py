from datetime import date, timedelta
from harness import Form, run


def working(d, c):
    """Sheet rule 2: Monday to Friday, not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def move(events, taken_dates, c):
    """Each event, in date order, goes to the first working day after it that is
    not in taken_dates and not already used by an earlier move."""
    used = []
    for e in sorted(events):
        d = e + timedelta(1)
        while not working(d, c) or d in taken_dates or d in used:
            d += timedelta(1)
        if d > c.last:
            # the series are only known inside the window
            raise ValueError(f"the move of {e} leaves the window")
        used.append(d)
    return used


def build():
    f = Form("U14", "2027-03-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])

    f.add_series("A", "every Wednesday, starting Wednesday 10 March 2027",
                 lambda c: [d for d in c.days if d.weekday() == 2 and d >= date(2027, 3, 10)],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-03-10")
    f.add_series("B", "every 15 days, starting Monday 1 March 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 3, 1) and (d - date(2027, 3, 1)).days % 15 == 0],
                 rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-03-01")
    f.add_series("C", "every 2 weeks on Friday, starting Friday 12 March 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 3, 12) and (d - date(2027, 3, 12)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-03-12")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series C in the window that are not working days.", ["C"],
                 lambda inp, c: [d for d in inp["C"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on which "
                       "B falls together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series C both fall, the C event is moved to the first working "
                       "day after it that is not a date of any series in this task and not a day already used by an "
                       "earlier move. List the new dates of the moved C events.", ["R4", "A", "B", "C"],
                 lambda inp, c: move(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
