from datetime import date, timedelta
from harness import Form, run


def is_working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    last = {}
    for d in c.days:                      # the window is whole months
        if is_working(d, c):
            last[(d.year, d.month)] = d
    return sorted(last.values())


def move(dates, taken, c):
    """Each date goes to the first working day after it that is not taken and not already used."""
    used = []
    for d in sorted(dates):
        n = d + timedelta(1)
        while not is_working(n, c) or n in taken or n in used:
            n += timedelta(1)
        used.append(n)
    return used


def build():
    f = Form("U01", "2027-05-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last working day of each month.", last_working_days)
    f.add_series("B", "every 2 weeks on Tuesday, starting Tuesday 18 May 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 5, 18) and (d - date(2027, 5, 18)).days % 14 == 0],
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", rule_start="2027-05-18")
    f.add_series("C", "day 28 of each month.", lambda c: [d for d in c.days if d.day == 28],
                 rule="FREQ=MONTHLY;BYMONTHDAY=28", rule_start="2027-05-01")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series A fall in September 2027?", ["R1"],
                 lambda inp, c: sum(1 for d in inp["R1"] if (d.year, d.month) == (2027, 9)))
    f.add_result("R7", "How many dates are there, in total, on which C falls together with A, plus those on which "
                 "C falls together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series C and series A both fall, the A event is moved to the first working "
                 "day after it that is not a date of any series in this task and not a day already used by an earlier "
                 "move. List the new dates of the moved A events.", ["R4", "A", "B", "C"],
                 lambda inp, c: move(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line


run(build)
