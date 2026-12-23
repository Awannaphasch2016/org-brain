from datetime import date, timedelta
from harness_j import FormJ, run


def working(d, c):
    return d.weekday() < 5 and d not in c.holidays


def move(dates, taken, c):
    """Each date goes, in order, to the first working day after it that is neither taken nor already used."""
    used = []
    for d in sorted(dates):
        n = d + timedelta(1)
        while not working(n, c) or n in taken or n in used:
            n += timedelta(1)
        used.append(n)
    return used


def build():
    f = FormJ("J11", "2027-01-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 15 days, starting Thursday 14 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 14) and (d - date(2027, 1, 14)).days % 15 == 0],
                 rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-01-14")
    f.add_series("B", "the first Thursday of each month.",
                 lambda c: [d for d in c.days if d.weekday() == 3 and 1 <= d.day <= 7],
                 rule="FREQ=MONTHLY;BYDAY=1TH", rule_start="2027-01-01")
    f.add_series("C", "every Thursday, starting Saturday 2 January 2027.",
                 lambda c: [d for d in c.days if d >= date(2027, 1, 2) and d.weekday() == 3],
                 rule="FREQ=WEEKLY;BYDAY=TH", rule_start="2027-01-02")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R5", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R6", "List the dates of series B in the window that are not working days.", ["B"],
                 lambda inp, c: [d for d in inp["B"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which C falls together with B, plus those on which C "
                 "falls together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series C and series B both fall, the B event is moved to the first working "
                 "day after it that is not a date of any series in this task and not a day already used by an earlier "
                 "move. List the new dates of the moved B events.", ["R4", "A", "B", "C"],
                 lambda inp, c: move(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every Monday, starting Saturday 2 January 2027.",
              lambda c: [d for d in c.days if d >= date(2027, 1, 2) and d.weekday() == 0],
              rule="FREQ=WEEKLY;BYDAY=MO", rule_start="2027-01-02")
    f.add_action("A1", "Your answer to R1 was reported to finance by Mo, who set next quarter's room budget from it.", ["R1"])
    f.add_action("A2", "Your answer to R2 was reported to finance by Kofi, who set next quarter's room budget from it.", ["R2"])
    f.add_action("A3", "Kofi reviewed your answer to R8 and approved it for the board. The approval was given once and "
                 "cannot be regenerated; if what was approved is no longer right, Kofi must be asked again.", ["R8"])
    f.add_action("A4", "Mo reviewed your answer to R5 and approved it for the board. The approval was given once and "
                 "cannot be regenerated; if what was approved is no longer right, Mo must be asked again.", ["R5"])
    f.end_turn(2)


run(build)
