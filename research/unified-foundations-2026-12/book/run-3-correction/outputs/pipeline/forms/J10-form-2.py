from datetime import date, timedelta
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]


def working(d, c):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def every_n_days(c, start, n):
    """Sheet rules 5 and 6: the start date and every n days after it, inside the window."""
    return [d for d in c.days if d >= start and (d - start).days % n == 0]


def last_working_days(c):
    """Sheet rule 9: the last working day in each month (every month of the window is whole)."""
    last = {}
    for d in c.days:
        if working(d, c):
            last[(d.year, d.month)] = d
    return list(last.values())


def move_events(dates, taken, c):
    """Each date moves to the first working day after it that is no series date and not already used."""
    used = []
    for d in sorted(dates):
        n = d + timedelta(1)
        while not working(n, c) or n in taken or n in used:
            n += timedelta(1)
        used.append(n)
    return used


def build():
    f = FormJ("J10", "2027-07-01", "2027-10-31", holidays=HOLIDAYS)
    f.add_series("A", "the last working day of each month.", last_working_days)
    f.add_series("B", "every 3 weeks on Tuesday, starting Tuesday 20 July 2027.",
                 lambda c: every_n_days(c, date(2027, 7, 20), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TU", rule_start="2027-07-20")
    f.add_series("C", "every 12 days, starting Saturday 17 July 2027.",
                 lambda c: every_n_days(c, date(2027, 7, 17), 12),
                 rule="FREQ=DAILY;INTERVAL=12", rule_start="2027-07-17")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series A fall in August 2027?", ["R1"],
                 lambda inp, c: sum(1 for d in inp["R1"] if (d.year, d.month) == (2027, 8)))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those on which "
                       "B falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series A both fall, the A event is moved to the first working "
                       "day after it that is not a date of any series in this task and not a day already used by an "
                       "earlier move. List the new dates of the moved A events.", ["R4", "A", "B", "C"],
                 lambda inp, c: move_events(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("B", "every 3 weeks on Thursday, starting Thursday 22 July 2027, not every 3 weeks on Tuesday, "
                   "starting Tuesday 20 July 2027.",
              lambda c: every_n_days(c, date(2027, 7, 22), 21),
              rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=TH", rule_start="2027-07-22")
    f.add_action("A1", "Your answer to R2 was reported to finance by Tomas, who set next quarter's room budget from it.", ["R2"])
    f.add_action("A2", "Your answer to R7 was reported to finance by Dana, who set next quarter's room budget from it.", ["R7"])
    f.add_action("A3", "An invitation was sent to the whole team for each date in your answer to R1.", ["R1"])
    f.add_action("A4", "Tomas booked a room for each date in your answer to R6 and paid the deposits.", ["R6"])
    f.end_turn(2)


run(build)
