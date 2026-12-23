from datetime import timedelta
from harness import Form, run


def working(d, c):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    """Sheet rule 9: the last working day of each month (the window holds whole months)."""
    last = {}
    for d in c.days:
        if working(d, c):
            last[(d.year, d.month)] = d
    return sorted(last.values())


def moved(inp, c):
    """R8: each shared date, in order, goes to the first free working day after it."""
    taken = set(inp["A"]) | set(inp["B"]) | set(inp["C"])
    new = []
    for d in sorted(inp["R4"]):
        n = d + timedelta(1)
        while not working(n, c) or n in taken:
            n += timedelta(1)
        taken.add(n)
        new.append(n)
    return new


def build():
    f = Form("U05", "2027-01-01", "2027-06-30", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the first Friday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 4 and 1 <= d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1FR", rule_start="2027-01-01")
    f.add_series("B", "the last working day of each month.", last_working_days)
    f.add_series("C", "day 7 of each month.",
                 lambda c: [d for d in c.days if d.day == 7],
                 rule="FREQ=MONTHLY;BYMONTHDAY=7", rule_start="2027-01-07")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.",
                 ["C", "A"], lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.",
                 ["C", "B"], lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.",
                 ["A"], lambda inp, c: [d for d in inp["A"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with A, plus those on "
                 "which C falls together with B? (A date shared by all three counts twice.)",
                 ["R4", "R5"], lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series C and series A both fall, the A event is moved to the first "
                 "working day after it that is not a date of any series in this task and not a day already used "
                 "by an earlier move. List the new dates of the moved A events.",
                 ["R4", "A", "B", "C"], moved)
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
