from datetime import timedelta
from harness import Form, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]


def working(d, c):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def is_last_working_day(d, c):
    """Sheet rule 9: d is a working day and no later day of its month is one."""
    if not working(d, c):
        return False
    x = d + timedelta(1)
    while x.month == d.month:
        if working(x, c):
            return False
        x += timedelta(1)
    return True


def moved(inp, c):
    taken = set(inp["A"]) | set(inp["B"]) | set(inp["C"])
    used = []
    for d in sorted(inp["R4"]):
        x = d + timedelta(1)
        while not working(x, c) or x in taken or x in used:
            x += timedelta(1)
        used.append(x)
    return used


def build():
    f = Form("U15", "2027-06-01", "2027-10-31", holidays=HOLIDAYS)
    f.add_series("A", "the last working day of each month", lambda c: [d for d in c.days if is_last_working_day(d, c)])
    f.add_series("B", "the last working day of each month", lambda c: [d for d in c.days if is_last_working_day(d, c)])
    f.add_series("C", "the last working day of each month", lambda c: [d for d in c.days if is_last_working_day(d, c)])

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series A fall in September 2027?", ["R1"],
                 lambda inp, c: sum(1 for d in inp["R1"] if (d.year, d.month) == (2027, 9)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those on which B "
                 "falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series A both fall, the A event is moved to the first working day "
                 "after it that is not a date of any series in this task and not a day already used by an earlier move. "
                 "List the new dates of the moved A events.", ["R4", "A", "B", "C"], moved,
                 unsure="whether 2027-11-01, the new date of the event moved from 2027-10-29, should be listed, "
                        "since it is after the last day of the window")
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
