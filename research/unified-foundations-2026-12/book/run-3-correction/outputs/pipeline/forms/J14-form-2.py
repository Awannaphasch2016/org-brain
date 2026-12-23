from datetime import date, timedelta
from harness_j import FormJ, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def last_of_each_month(days):
    """The latest of the given days in each month they fall in."""
    best = {}
    for d in days:
        k = (d.year, d.month)
        best[k] = max(best.get(k, d), d)
    return sorted(best.values())


def build():
    f = FormJ("J14", "2027-07-01", "2027-10-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    # The window is made of whole months, so the last such day in the window's part of a month is the last in the month.
    f.add_series("A", "the last Wednesday of each month",
                 lambda c: last_of_each_month(d for d in c.days if d.weekday() == 2),
                 rule="FREQ=MONTHLY;BYDAY=-1WE", rule_start="2027-07-01")
    f.add_series("B", "the last working day of each month",
                 lambda c: last_of_each_month(d for d in c.days if working(d, c)))
    f.add_series("C", "every 10 days, starting Thursday 8 July 2027",
                 lambda c: [d for d in c.days if d >= date(2027, 7, 8) and (d - date(2027, 7, 8)).days % 10 == 0],
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-07-08")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series A and series B both fall.", ["A", "B"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series A and series C both fall.", ["A", "C"],
                 lambda inp, c: [d for d in inp["A"] if d in inp["C"]])
    f.add_result("R6", "How many dates of series B fall in October 2027?", ["R2"],
                 lambda inp, c: sum(1 for d in inp["R2"] if (d.year, d.month) == (2027, 10)))
    f.add_result("R7", "How many dates are there, in total, on which A falls together with B, plus those on which "
                 "A falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which A and B both fall, "
                 "or a date of C that is not a working day? Answer \"none\" if there is none.", ["R4", "R3"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["R3"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 15 days, starting Thursday 8 July 2027",
              lambda c: [d for d in c.days if d >= date(2027, 7, 8) and (d - date(2027, 7, 8)).days % 15 == 0],
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-07-08")
    f.add_action("A1", "Kofi reviewed your answer to R7 and approved it for the board. The approval was given once and "
                 "cannot be regenerated; if what was approved is no longer right, Kofi must be asked again.", ["R7"])
    f.add_action("A2", "Your answer to R6 was reported to finance by Wen, who set next quarter's room budget from it.", ["R6"])
    f.add_action("A3", "Tomas booked a room for each date in your answer to R5 and paid the deposits.", ["R5"])
    f.add_action("A4", "Your answer to R3 was reported to finance by Mo, who set next quarter's room budget from it.", ["R3"])
    f.end_turn(2)


run(build)
