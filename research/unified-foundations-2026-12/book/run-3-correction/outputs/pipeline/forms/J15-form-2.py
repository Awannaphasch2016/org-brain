from datetime import date, timedelta
from harness_j import FormJ, run


def every(c, start, step):
    """start and every `step` days after it, inside the window."""
    return [d for d in c.days if d >= start and (d - start).days % step == 0]


def working(d, c):
    """Sheet rule 2: Monday to Friday and not on the holiday list."""
    return d.weekday() < 5 and d not in c.holidays


def build():
    f = FormJ("J15", "2027-02-01", "2027-05-31", holidays=[
        "2027-01-01", "2027-02-15", "2027-04-05", "2027-05-03", "2027-05-31", "2027-07-05",
        "2027-08-30", "2027-10-11", "2027-11-25", "2027-12-24", "2027-12-27"])
    f.add_series("A", "every 3 weeks on Wednesday, starting Wednesday 24 February 2027",
                 lambda c: every(c, date(2027, 2, 24), 21),
                 rule="FREQ=WEEKLY;INTERVAL=3;BYDAY=WE", rule_start="2027-02-24")
    f.add_series("B", "every 2 weeks on Wednesday, starting Wednesday 3 February 2027",
                 lambda c: every(c, date(2027, 2, 3), 14),
                 rule="FREQ=WEEKLY;INTERVAL=2;BYDAY=WE", rule_start="2027-02-03")
    f.add_series("C", "every 5 days, starting Monday 8 February 2027",
                 lambda c: every(c, date(2027, 2, 8), 5),
                 rule="FREQ=DAILY;INTERVAL=5", rule_start="2027-02-08")
    f.add_result("R1", "List every date of series A in the window.", ["A"], lambda inp, c: inp["A"])
    f.add_result("R2", "List every date of series B in the window.", ["B"], lambda inp, c: inp["B"])
    f.add_result("R3", "List every date of series C in the window.", ["C"], lambda inp, c: inp["C"])
    f.add_result("R4", "List the dates in the window on which series B and series A both fall.", ["B", "A"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["A"]])
    f.add_result("R5", "List the dates in the window on which series B and series C both fall.", ["B", "C"],
                 lambda inp, c: [d for d in inp["B"] if d in inp["C"]])
    f.add_result("R6", "List the dates of series A in the window that are not working days.", ["A"],
                 lambda inp, c: [d for d in inp["A"] if not working(d, c)])
    f.add_result("R7", "How many dates are there, in total, on which B falls together with A, plus those on which "
                 "B falls together with C? (A date shared by all three counts twice.)", ["R4", "R5"],
                 lambda inp, c: len(inp["R4"]) + len(inp["R5"]))
    f.add_result("R8", "What is the earliest date in the window that is either a date on which B and A both fall, "
                 "or a date of C that is not a working day? Answer \"none\" if there is none.", ["R4", "C"],
                 lambda inp, c: min(list(inp["R4"]) + [d for d in inp["C"] if not working(d, c)], default=None))
    f.end_turn(1)
    # Turn 2 goes below this line
    f.correct("C", "every 15 days, starting Monday 8 February 2027",
              lambda c: every(c, date(2027, 2, 8), 15),
              rule="FREQ=DAILY;INTERVAL=15", rule_start="2027-02-08")
    f.add_action("A1", "Kofi booked a room for each date in your answer to R2 and paid the deposits.", ["R2"])
    f.add_action("A2", "Mo booked a room for each date in your answer to R7 and paid the deposits.", ["R7"])
    f.add_action("A3", "An invitation was sent to the whole team for each date in your answer to R1.", ["R1"])
    f.add_action("A4", "Your answer to R5 was reported to finance by Wen, who set next quarter's room budget from it.", ["R5"])
    f.end_turn(2)


run(build)
