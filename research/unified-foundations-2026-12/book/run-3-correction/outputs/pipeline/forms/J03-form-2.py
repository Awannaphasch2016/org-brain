from datetime import date
from harness_j import FormJ, run


def is_working_day(d, c):
    """Sheet rule 2: Monday to Friday, not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def last_working_days(c):
    """Sheet rule 9: the last working day in each month of the window (the window is whole months)."""
    last = {}
    for d in c.days:
        if is_working_day(d, c):
            last[(d.year, d.month)] = d
    return sorted(last.values())


def moved_dates(clashes, series, c):
    """Each clash, in date order, goes to the first working day after it that is on no series
    and not used by an earlier move. Sheet rule 1: only dates in the window count."""
    taken = set().union(*series)
    new = []
    for clash in sorted(clashes):
        for d in c.days:
            if d > clash and is_working_day(d, c) and d not in taken:
                new.append(d)
                taken.add(d)
                break
    return new


def build():
    f = FormJ("J03", "2027-05-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "the last working day of each month.", lambda c: last_working_days(c))
    f.add_series("B", "every Tuesday, starting Saturday 15 May 2027.",
                 lambda c: [d for d in c.days if d.weekday() == 1 and d >= date(2027, 5, 15)],
                 rule="FREQ=WEEKLY;BYDAY=TU", rule_start="2027-05-15")
    f.add_series("C", "the last working day of each month.", lambda c: last_working_days(c))

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series B fall in September 2027?", ["B"],
                 lambda inp, c: sum(1 for d in inp["B"] if (d.year, d.month) == (2027, 9)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on "
                 "which A falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series A and series B both fall, the B event is moved to the first "
                 "working day after it that is not a date of any series in this task and not a day already used "
                 "by an earlier move. List the new dates of the moved B events.", ["R4", "A", "B", "C"],
                 lambda inp, c: moved_dates(inp["R4"], [inp["A"], inp["B"], inp["C"]], c))
    f.end_turn(1)
    # Turn 2 goes below this line
    from datetime import timedelta
    f.correct("A", "the last Friday of each month",
              lambda c: [d for d in c.days if d.weekday() == 4 and (d + timedelta(7)).month != d.month],
              rule="FREQ=MONTHLY;BYDAY=-1FR", rule_start="2027-05-01")
    f.add_action("A1", "Your answer to R8 was reported to finance by Dana, who set next quarter's room budget "
                 "from it.", ["R8"])
    f.add_action("A2", "Your answer to R5 was reported to finance by Mo, who set next quarter's room budget "
                 "from it.", ["R5"])
    f.add_action("A3", "Dana reviewed your answer to R6 and approved it for the board. The approval was given once "
                 "and cannot be regenerated; if what was approved is no longer right, Dana must be asked again.", ["R6"])
    f.add_action("A4", "Priya booked a room for each date in your answer to R7 and paid the deposits.", ["R7"])
    f.end_turn(2)


run(build)
