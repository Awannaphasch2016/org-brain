from datetime import date
from harness_j import FormJ, run

HOLIDAYS = ["2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
            "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"]
WED = 2


def moved(events, all_dates, c):
    """Move each event, in date order, to the first working day after it that is not a date of any
    series and not already used by an earlier move. Only days of the window count (rule 1)."""
    used = []
    for e in sorted(events):
        for d in c.days:
            if d > e and d.weekday() < 5 and d not in c.holidays and d not in all_dates and d not in used:
                used.append(d)
                break
    return used


def build():
    f = FormJ("J02", "2027-07-01", "2027-12-31", holidays=HOLIDAYS)

    f.add_series("A", "day 4 of each month",
                 lambda c: [d for d in c.days if d.day == 4],
                 rule="FREQ=MONTHLY;BYMONTHDAY=4", rule_start="2027-07-01")
    f.add_series("B", "every Wednesday, starting Sunday 18 July 2027",
                 lambda c: [d for d in c.days if d.weekday() == WED and d >= date(2027, 7, 18)],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-07-18")
    f.add_series("C", "every Wednesday, starting Tuesday 6 July 2027",
                 lambda c: [d for d in c.days if d.weekday() == WED and d >= date(2027, 7, 6)],
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-07-06")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R5", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R6", "How many dates of series C fall in September 2027?", ["C"],
                 lambda inp, c: len([d for d in inp["C"] if (d.year, d.month) == (2027, 9)]))
    f.add_result("R7", "How many dates are there, in total, on which B falls together with C, plus those on which "
                       "B falls together with A? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series B and series C both fall, the C event is moved to the first working "
                       "day after it that is not a date of any series in this task and not a day already used by an "
                       "earlier move. List the new dates of the moved C events.", ["R4", "A", "B", "C"],
                 lambda inp, c: moved(inp["R4"], set(inp["A"]) | set(inp["B"]) | set(inp["C"]), c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every Friday, starting Tuesday 6 July 2027",
              lambda c: [d for d in c.days if d.weekday() == 4 and d >= date(2027, 7, 6)],
              rule="FREQ=WEEKLY;BYDAY=FR", rule_start="2027-07-06")
    f.add_action("A1", "Your answer to R4 was reported to finance by Mo, who set next quarter's room budget from it.", ["R4"])
    f.add_action("A2", "Kofi booked a room for each date in your answer to R6 and paid the deposits.", ["R6"])
    f.add_action("A3", "Tomas reviewed your answer to R7 and approved it for the board. The approval was given once and "
                       "cannot be regenerated; if what was approved is no longer right, Tomas must be asked again.", ["R7"])
    f.add_action("A4", "Your answer to R5 was reported to finance by Priya, who set next quarter's room budget from it.", ["R5"])
    f.end_turn(2)


run(build)
