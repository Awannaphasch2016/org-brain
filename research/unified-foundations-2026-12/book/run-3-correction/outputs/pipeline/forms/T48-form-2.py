from datetime import date, timedelta
from harness_j import FormJ, run


def working(d, c):
    """Sheet rule 2: Monday to Friday, not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def every(start, step):
    """Sheet rules 5 and 6: the start date and every `step` days after it."""
    s = date.fromisoformat(start)
    return lambda c: [d for d in c.days if d >= s and (d - s).days % step == 0]


def nth_weekday(n, wd):
    """Sheet rule 7: the n-th weekday falls on days 7(n-1)+1 to 7n."""
    return lambda c: [d for d in c.days if d.weekday() == wd and (d.day - 1) // 7 + 1 == n]


def last_working_day(c):
    """Sheet rule 9. The window is made of whole months."""
    last = {}
    for d in c.days:
        if working(d, c):
            last[(d.year, d.month)] = d
    return list(last.values())


def moved(events, taken, c):
    """Each event, in order, goes to the first working day after it that is in no series and not used by an earlier move."""
    used = []
    for e in sorted(events):
        d = e + timedelta(1)
        while not working(d, c) or d in taken or d in used:
            d += timedelta(1)
        used.append(d)
    return used


def build():
    f = FormJ("T48", "2027-04-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 2 weeks on Friday, starting Friday 16 April 2027", every("2027-04-16", 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=FR", rule_start="2027-04-16")
    f.add_series("B", "the second Monday of each month", nth_weekday(2, 0),
                 rule="FREQ=MONTHLY;BYDAY=2MO", rule_start="2027-04-01")
    f.add_series("C", "the last working day of each month", last_working_day)

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with A, plus those on which C falls "
                 "together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series C and series A both fall, the A event is moved to the first working day "
                 "after it that is not a date of any series in this task and not a day already used by an earlier move. "
                 "List the new dates of the moved A events.", ["R4", "A", "B", "C"],
                 lambda inp, c: moved(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("A", "every 2 weeks on Monday, starting Monday 19 April 2027", every("2027-04-19", 14),
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=MO", rule_start="2027-04-19")
    f.end_turn(2)


run(build)
