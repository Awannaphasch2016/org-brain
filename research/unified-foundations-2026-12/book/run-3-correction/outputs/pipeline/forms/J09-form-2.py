from datetime import date, timedelta
from harness_j import FormJ, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def every(c, start, step):
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def moved(events, taken, c):
    """Each event, in date order, goes to the first working day after it that is
    not a date of any series and not used by an earlier move."""
    used = []
    for e in sorted(events):
        d = e + timedelta(1)
        while not working(d, c) or d in taken or d in used:
            d += timedelta(1)
        used.append(d)
    return used


def build():
    f = FormJ("J09", "2027-04-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Friday, starting Friday 23 April 2027.",
                 lambda c: every(c, date(2027, 4, 23), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=FR", rule_start="2027-04-23")
    f.add_series("B", "every 5 days, starting Saturday 10 April 2027.",
                 lambda c: every(c, date(2027, 4, 10), 5),
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-04-10")
    f.add_series("C", "the last Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 3 and (d + timedelta(7)).month != d.month],
                 rule="FREQ=MONTHLY;BYDAY=-1TH", rule_start="2027-04-01")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.", ["B"],
                 lambda inp, c: [d for d in inp["B"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with B, plus those on which C falls "
                 "together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series C and series B both fall, the B event is moved to the first working day "
                 "after it that is not a date of any series in this task and not a day already used by an earlier move. "
                 "List the new dates of the moved B events.", ["R4", "A", "B", "C"],
                 lambda inp, c: moved(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 12 days, starting Saturday 10 April 2027, not every 5 days, starting Saturday 10 April 2027.",
              lambda c: every(c, date(2027, 4, 10), 12),
              rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-04-10")
    f.add_action("A1", "Wen reviewed your answer to R2 and approved it for the board. The approval was given once and cannot "
                 "be regenerated; if what was approved is no longer right, Wen must be asked again.", ["R2"])
    f.add_action("A2", "Mo booked a room for each date in your answer to R7 and paid the deposits.", ["R7"])
    f.add_action("A3", "Priya booked a room for each date in your answer to R5 and paid the deposits.", ["R5"])
    f.add_action("A4", "Your answer to R8 was reported to finance by Dana, who set next quarter's room budget from it.", ["R8"])
    f.end_turn(2)


run(build)
