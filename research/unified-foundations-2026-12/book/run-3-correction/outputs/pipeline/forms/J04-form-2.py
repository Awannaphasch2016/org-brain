from datetime import date, timedelta
from harness_j import FormJ, run


def every(c, start, step):
    """start and every `step` days after it, inside the window"""
    s = date.fromisoformat(start)
    return [d for d in c.days if d >= s and (d - s).days % step == 0]


def weekly(c, weekday, start):
    """every such weekday (Monday = 0) on or after start, inside the window"""
    s = date.fromisoformat(start)
    return [d for d in c.days if d >= s and d.weekday() == weekday]


def moved(both, series, c):
    """each date in turn -> first working day after it that is on no series and not used by an earlier move"""
    taken = set().union(*series)
    out = []
    for d in sorted(both):
        n = d + timedelta(1)
        while n.weekday() >= 5 or n in c.holidays or n in taken or n in out:
            n += timedelta(1)
        out.append(n)
    return out


def build():
    f = FormJ("J04", "2027-04-01", "2027-08-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 10 days, starting Thursday 1 April 2027.",
                 lambda c: every(c, "2027-04-01", 10),
                 rule="FREQ=DAILY;INTERVAL=10", rule_start="2027-04-01")
    f.add_series("B", "every Wednesday, starting Sunday 11 April 2027.",
                 lambda c: weekly(c, 2, "2027-04-11"),
                 rule="FREQ=WEEKLY;BYDAY=WE", rule_start="2027-04-11")
    f.add_series("C", "every 2 weeks on Wednesday, starting Wednesday 7 April 2027.",
                 lambda c: every(c, "2027-04-07", 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-04-07")

    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series C and series A both fall.", ["C", "A"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series C and series B both fall.", ["C", "B"],
                 lambda inp, c: [d for d in inp["C"] if d in inp["B"]])
    f.add_result("R6", "How many dates of series A fall in August 2027?", ["R1"],
                 lambda inp, c: sum(1 for d in inp["R1"] if (d.year, d.month) == (2027, 8)))
    f.add_result("R7", "How many dates are there, in total, on which C falls together with A, plus those on which "
                 "C falls together with B? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "On each date where series C and series A both fall, the A event is moved to the first working "
                 "day after it that is not a date of any series in this task and not a day already used by an earlier "
                 "move. List the new dates of the moved A events.", ["R4", "A", "B", "C"],
                 lambda inp, c: moved(inp["R4"], [inp["A"], inp["B"], inp["C"]], c))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 2 weeks on Thursday, starting Thursday 8 April 2027",
              lambda c: every(c, "2027-04-08", 14),
              rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=TH", rule_start="2027-04-08")
    f.add_action("A1", "Your answer to R5 was reported to finance by Tomas, who set next quarter's room budget from it.", ["R5"])
    f.add_action("A2", "Kofi booked a room for each date in your answer to R6 and paid the deposits.", ["R6"])
    f.add_action("A3", "Mo booked a room for each date in your answer to R2 and paid the deposits.", ["R2"])
    f.add_action("A4", "Tomas booked a room for each date in your answer to R4 and paid the deposits.", ["R4"])
    f.end_turn(2)


run(build)
